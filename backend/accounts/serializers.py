from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "first_name", "last_name", "phone", "address"]

    def create(self, validated_data):
        # The role is never taken from the request: every sign-up is a customer.
        return User.objects.create_user(**validated_data, role=User.Role.CUSTOMER)


class UserSerializer(serializers.ModelSerializer):
    order_count = serializers.IntegerField(source="orders.count", read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "phone", "address",
                  "role", "is_active", "date_joined", "order_count"]
        read_only_fields = ["username", "role", "is_active", "date_joined"]


class AdminCustomerSerializer(UserSerializer):
    """Admins may also activate/deactivate customer accounts."""

    class Meta(UserSerializer.Meta):
        read_only_fields = ["username", "role", "date_joined"]


class LoginSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data  # React needs the role
        return data
