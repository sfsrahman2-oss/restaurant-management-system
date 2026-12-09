from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from accounts.views import CustomerViewSet, LoginView, LogoutView, ProfileView, RegisterView
from menu.views import CategoryViewSet, FoodItemViewSet
from orders.views import CartItemView, CartView, DashboardView, OrderViewSet, PaymentListView
from tables.views import TableViewSet

router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("foods", FoodItemViewSet, basename="food")
router.register("tables", TableViewSet, basename="table")
router.register("orders", OrderViewSet, basename="order")
router.register("customers", CustomerViewSet, basename="customer")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/register/", RegisterView.as_view(), name="register"),
    path("api/login/", LoginView.as_view(), name="login"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("api/logout/", LogoutView.as_view(), name="logout"),
    path("api/profile/", ProfileView.as_view(), name="profile"),
    path("api/cart/", CartView.as_view(), name="cart"),
    path("api/cart/items/<int:pk>/", CartItemView.as_view(), name="cart-item"),
    path("api/payments/", PaymentListView.as_view(), name="payments"),
    path("api/dashboard/", DashboardView.as_view(), name="dashboard"),
    path("api/", include(router.urls)),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
