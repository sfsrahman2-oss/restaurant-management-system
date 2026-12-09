from datetime import timedelta
from decimal import Decimal

from django.db import transaction
from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsAdminOrStaff, IsAdminRole, IsCustomer
from menu.models import Category, FoodItem
from tables.models import RestaurantTable

from .models import Cart, CartItem, Order, OrderItem, Payment
from .serializers import (AddToCartSerializer, CartSerializer, OrderSerializer, PaymentSerializer,
                          PlaceOrderSerializer)

ALLOWED_TRANSITIONS = {
    Order.Status.PENDING: [Order.Status.CONFIRMED, Order.Status.CANCELLED],
    Order.Status.CONFIRMED: [Order.Status.PREPARING, Order.Status.CANCELLED],
    Order.Status.PREPARING: [Order.Status.READY, Order.Status.CANCELLED],
    Order.Status.READY: [Order.Status.COMPLETED],
    Order.Status.COMPLETED: [],
    Order.Status.CANCELLED: [],
}


def get_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartView(APIView):
    permission_classes = [IsCustomer]

    def get(self, request):
        return Response(CartSerializer(get_cart(request.user)).data)

    def post(self, request):
        """Add an item (or increase its quantity)."""
        s = AddToCartSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        cart = get_cart(request.user)
        item, created = CartItem.objects.get_or_create(
            cart=cart, food_id=s.validated_data["food_id"],
            defaults={"quantity": s.validated_data["quantity"]},
        )
        if not created:
            item.quantity += s.validated_data["quantity"]
            item.save()
        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)

    def delete(self, request):
        """Clear the cart."""
        get_cart(request.user).items.all().delete()
        return Response(CartSerializer(get_cart(request.user)).data)


class CartItemView(APIView):
    permission_classes = [IsCustomer]

    def patch(self, request, pk):
        item = get_object_or_404(CartItem, pk=pk, cart__user=request.user)
        try:
            qty = int(request.data.get("quantity", 0))
        except (TypeError, ValueError):
            return Response({"quantity": "Quantity must be a whole number."}, status=400)
        if qty < 1:
            return Response({"quantity": "Quantity must be greater than zero."}, status=400)
        item.quantity = qty
        item.save()
        return Response(CartSerializer(item.cart).data)

    def delete(self, request, pk):
        item = get_object_or_404(CartItem, pk=pk, cart__user=request.user)
        cart = item.cart
        item.delete()
        return Response(CartSerializer(cart).data)


class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin,
                   mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        qs = (Order.objects.select_related("customer", "table", "payment")
              .prefetch_related("items"))
        u = self.request.user
        if not (u.is_admin_role or u.is_staff_role):
            qs = qs.filter(customer=u)  # customers only ever see their own orders
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        if request.user.role != User.Role.CUSTOMER:
            return Response({"detail": "Only customers can place orders."}, status=403)
        s = PlaceOrderSerializer(data=request.data)
        s.is_valid(raise_exception=True)

        cart = get_cart(request.user)
        items = list(cart.items.select_related("food"))
        if not items:
            return Response({"detail": "Your cart is empty."}, status=400)

        unavailable = [i.food.name for i in items if not i.food.is_available]
        if unavailable:
            return Response(
                {"detail": f"Unavailable: {', '.join(unavailable)}. Please remove them from your cart."},
                status=400,
            )

        table = None
        table_id = s.validated_data.get("table_id")
        if table_id:
            table = get_object_or_404(RestaurantTable, pk=table_id)

        order = Order.objects.create(customer=request.user, table=table,
                                     note=s.validated_data.get("note", ""))
        total = Decimal("0.00")
        for i in items:
            OrderItem.objects.create(order=order, food=i.food, food_name=i.food.name,
                                     unit_price=i.food.price, quantity=i.quantity)
            total += i.food.price * i.quantity  # backend price, never the client's
        order.total_amount = total
        order.save(update_fields=["total_amount"])
        Payment.objects.create(order=order, amount=total, method=s.validated_data["payment_method"])
        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["patch"], url_path="status", permission_classes=[IsAdminOrStaff])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")
        if new_status not in ALLOWED_TRANSITIONS.get(order.status, []):
            return Response(
                {"status": f"Cannot change status from '{order.status}' to '{new_status}'."},
                status=400,
            )
        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["patch"])
    def cancel(self, request, pk=None):
        """A customer may cancel their own order while it is still pending."""
        order = self.get_object()
        if order.status != Order.Status.PENDING:
            return Response({"detail": "Only pending orders can be cancelled."}, status=400)
        if hasattr(order, "payment") and order.payment.status == Payment.Status.PAID:
            return Response({"detail": "Paid orders cannot be cancelled."}, status=400)
        order.status = Order.Status.CANCELLED
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["get"])
    def bill(self, request, pk=None):
        order = self.get_object()
        data = OrderSerializer(order).data
        data["subtotal"] = str(sum((i.subtotal for i in order.items.all()), Decimal("0.00")))
        data["total"] = str(order.total_amount)
        data["restaurant"] = "Restaurant Management System"
        data["generated_at"] = timezone.now()
        return Response(data)

    @action(detail=True, methods=["patch"])
    def pay(self, request, pk=None):
        """Simulated payment: a customer pays their own order, or an admin marks it paid."""
        order = self.get_object()
        payment = order.payment
        if order.status == Order.Status.CANCELLED:
            return Response({"detail": "Cancelled orders cannot be paid."}, status=400)
        if payment.status == Payment.Status.PAID:
            return Response({"detail": "This order is already paid."}, status=400)
        method = request.data.get("method", payment.method)
        if method not in Payment.Method.values:
            return Response({"method": "Invalid payment method."}, status=400)
        payment.method = method
        payment.status = Payment.Status.PAID
        payment.paid_at = timezone.now()
        payment.transaction_id = f"TXN-{order.order_number}"
        payment.save()
        return Response(PaymentSerializer(payment).data)


class PaymentListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        qs = Payment.objects.select_related("order", "order__customer").order_by("-order__created_at")
        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(PaymentSerializer(qs, many=True).data)


class DashboardView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        today = timezone.localdate()
        # Business rule: cancelled orders never count as sales.
        sales_orders = Order.objects.filter(status=Order.Status.COMPLETED)
        week_start = today - timedelta(days=6)
        daily_rows = (sales_orders.filter(created_at__date__gte=week_start)
                      .annotate(day=TruncDate("created_at")).values("day")
                      .annotate(total=Sum("total_amount"), count=Count("id")))
        by_day = {r["day"]: r for r in daily_rows}
        daily_sales = []
        for n in range(7):
            d = week_start + timedelta(days=n)
            r = by_day.get(d)
            daily_sales.append({"day": d.isoformat(), "total": str(r["total"]) if r else "0.00",
                                "count": r["count"] if r else 0})

        top_foods = (OrderItem.objects.filter(order__status=Order.Status.COMPLETED)
                     .values("food_name").annotate(qty=Sum("quantity")).order_by("-qty")[:5])

        return Response({
            "total_food_items": FoodItem.objects.count(),
            "total_categories": Category.objects.count(),
            "total_customers": User.objects.filter(role=User.Role.CUSTOMER).count(),
            "total_tables": RestaurantTable.objects.count(),
            "total_orders": Order.objects.count(),
            "todays_orders": Order.objects.filter(created_at__date=today).count(),
            "pending_orders": Order.objects.filter(status=Order.Status.PENDING).count(),
            "total_sales": str(sales_orders.aggregate(s=Sum("total_amount"))["s"] or Decimal("0.00")),
            "todays_sales": str(sales_orders.filter(created_at__date=today)
                                .aggregate(s=Sum("total_amount"))["s"] or Decimal("0.00")),
            "orders_by_status": {s: Order.objects.filter(status=s).count() for s in Order.Status.values},
            "daily_sales": daily_sales,
            "top_foods": list(top_foods),
            "recent_orders": OrderSerializer(
                Order.objects.select_related("customer", "table", "payment").prefetch_related("items")[:5],
                many=True).data,
        })
