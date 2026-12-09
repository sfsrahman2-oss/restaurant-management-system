from rest_framework import serializers

from .models import Category, FoodItem


class CategorySerializer(serializers.ModelSerializer):
    food_count = serializers.IntegerField(source="foods.count", read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "description", "food_count", "created_at"]


class FoodItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = FoodItem
        fields = ["id", "name", "description", "image", "price", "is_available",
                  "category", "category_name", "created_at", "updated_at"]

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return value
