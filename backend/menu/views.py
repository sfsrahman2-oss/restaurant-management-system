from django.db.models import ProtectedError
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from accounts.permissions import IsAdminOrReadOnly, IsAdminRole

from .models import Category, FoodItem
from .serializers import CategorySerializer, FoodItemSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "This category still has food items. Move or delete them first."},
                status=status.HTTP_400_BAD_REQUEST,
            )


class FoodItemViewSet(viewsets.ModelViewSet):
    serializer_class = FoodItemSerializer
    permission_classes = [IsAdminOrReadOnly]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = FoodItem.objects.select_related("category")
        user = self.request.user
        if not (user.is_authenticated and user.is_admin_role):
            qs = qs.filter(is_available=True)  # customers & visitors see available food only
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        if category:
            qs = qs.filter(category_id=category)
        if search:
            qs = qs.filter(name__icontains=search)
        return qs

    @action(detail=True, methods=["patch"], permission_classes=[IsAdminRole])
    def availability(self, request, pk=None):
        food = self.get_object()
        if "is_available" in request.data:
            value = request.data.get("is_available")
            food.is_available = value in (True, "true", "True", "1", 1)
        else:
            food.is_available = not food.is_available
        food.save(update_fields=["is_available", "updated_at"])
        return Response(self.get_serializer(food).data)
