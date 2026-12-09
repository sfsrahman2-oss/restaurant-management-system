from rest_framework import serializers

from menu.models import FoodItem

from .models import Cart, CartItem, Order, OrderItem, Payment


class CartItemSerializer(serializers.ModelSerializer):
    food_name = serializers.CharField(source="food.name", read_only=True)
    food_image = serializers.ImageField(source="food.image", read_only=True)
    is_available = serializers.BooleanField(source="food.is_available", read_only=True)
    unit_price = serializers.DecimalField(source="food.price", max_digits=8, decimal_places=2, read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "food", "food_name", "food_image", "is_available", "unit_price", "quantity", "subtotal"]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["id", "items", "item_count", "total"]

    def get_item_count(self, obj):
        return sum(i.quantity for i in obj.items.all())


class AddToCartSerializer(serializers.Serializer):
    food_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, default=1)

    def validate_food_id(self, value):
        try:
            food = FoodItem.objects.get(pk=value)
        except FoodItem.DoesNotExist:
            raise serializers.ValidationError("Food item not found.")
        if not food.is_available:
            raise serializers.ValidationError("This food item is currently unavailable.")
        return value


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "food", "food_name", "unit_price", "quantity", "subtotal"]


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source="order.order_number", read_only=True)
    customer_name = serializers.CharField(source="order.customer.username", read_only=True)

    class Meta:
        model = Payment
        fields = ["id", "order", "order_number", "customer_name", "method", "status",
                  "amount", "transaction_id", "paid_at"]
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    customer_name = serializers.CharField(source="customer.username", read_only=True)
    table_number = serializers.IntegerField(source="table.table_number", read_only=True, default=None)

    class Meta:
        model = Order
        fields = ["id", "order_number", "customer", "customer_name", "table", "table_number",
                  "status", "total_amount", "note", "items", "payment", "created_at", "updated_at"]
        read_only_fields = fields


class PlaceOrderSerializer(serializers.Serializer):
    table_id = serializers.IntegerField(required=False, allow_null=True)
    payment_method = serializers.ChoiceField(choices=Payment.Method.choices, default=Payment.Method.CASH)
    note = serializers.CharField(required=False, allow_blank=True, max_length=500)
