"""Tests for the business rules in the assignment brief. Run: python manage.py test"""
from decimal import Decimal

from rest_framework.test import APITestCase

from accounts.models import User
from menu.models import Category, FoodItem
from orders.models import Order


class BusinessRuleTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser("admin", "a@x.com", "admin123")
        self.c1 = User.objects.create_user("c1", password="pass1234", role="customer")
        self.c2 = User.objects.create_user("c2", password="pass1234", role="customer")
        self.cat = Category.objects.create(name="Main")
        self.food = FoodItem.objects.create(category=self.cat, name="Biryani", price=Decimal("350.00"))

    def login(self, user, password):
        r = self.client.post("/api/login/", {"username": user, "password": password}, format="json")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")

    def place_order(self, qty=2, **extra):
        self.client.post("/api/cart/", {"food_id": self.food.id, "quantity": qty}, format="json")
        return self.client.post("/api/orders/", {"payment_method": "cash", **extra}, format="json")

    def test_1_login_required_to_order(self):
        r = self.client.post("/api/orders/", {"payment_method": "cash"}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_2_only_admin_manages_menu(self):
        self.login("c1", "pass1234")
        self.assertEqual(self.client.post("/api/categories/", {"name": "X"}).status_code, 403)
        self.assertEqual(self.client.delete(f"/api/foods/{self.food.id}/").status_code, 403)

    def test_3_unavailable_food_cannot_be_ordered(self):
        self.login("c1", "pass1234")
        self.client.post("/api/cart/", {"food_id": self.food.id, "quantity": 1}, format="json")
        self.food.is_available = False
        self.food.save()
        r = self.client.post("/api/orders/", {"payment_method": "cash"}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.post("/api/cart/", {"food_id": self.food.id, "quantity": 1}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_4_customers_see_only_own_orders(self):
        self.login("c1", "pass1234")
        order_id = self.place_order().data["id"]
        self.login("c2", "pass1234")
        self.assertEqual(self.client.get(f"/api/orders/{order_id}/").status_code, 404)
        self.assertEqual(len(self.client.get("/api/orders/").data), 0)

    def test_5_admin_sees_all_orders(self):
        self.login("c1", "pass1234")
        self.place_order()
        self.login("c2", "pass1234")
        self.place_order()
        self.login("admin", "admin123")
        self.assertEqual(len(self.client.get("/api/orders/").data), 2)

    def test_6_total_calculated_on_backend(self):
        self.login("c1", "pass1234")
        r = self.place_order(qty=2, total_amount="1.00")
        self.assertEqual(Decimal(r.data["total_amount"]), Decimal("700.00"))

    def test_7_price_saved_at_order_time(self):
        self.login("c1", "pass1234")
        order_id = self.place_order(qty=1).data["id"]
        self.food.price = Decimal("999.00")
        self.food.save()
        item = Order.objects.get(pk=order_id).items.first()
        self.assertEqual(item.unit_price, Decimal("350.00"))

    def test_8_quantity_must_be_positive(self):
        self.login("c1", "pass1234")
        r = self.client.post("/api/cart/", {"food_id": self.food.id, "quantity": 0}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.post("/api/cart/", {"food_id": self.food.id, "quantity": 1}, format="json")
        item_id = r.data["items"][0]["id"]
        r = self.client.patch(f"/api/cart/items/{item_id}/", {"quantity": 0}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_9_customer_cannot_change_status(self):
        self.login("c1", "pass1234")
        order_id = self.place_order().data["id"]
        r = self.client.patch(f"/api/orders/{order_id}/status/", {"status": "completed"}, format="json")
        self.assertEqual(r.status_code, 403)

    def test_10_cancelled_orders_not_counted_as_sales(self):
        self.login("c1", "pass1234")
        o1 = self.place_order(qty=1).data["id"]
        o2 = self.place_order(qty=1).data["id"]
        self.login("admin", "admin123")
        for s in ["confirmed", "preparing", "ready", "completed"]:
            self.client.patch(f"/api/orders/{o1}/status/", {"status": s}, format="json")
        self.client.patch(f"/api/orders/{o2}/status/", {"status": "cancelled"}, format="json")
        r = self.client.get("/api/dashboard/")
        self.assertEqual(Decimal(r.data["total_sales"]), Decimal("350.00"))

    def test_invalid_status_transition_rejected(self):
        self.login("c1", "pass1234")
        order_id = self.place_order().data["id"]
        self.login("admin", "admin123")
        r = self.client.patch(f"/api/orders/{order_id}/status/", {"status": "completed"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_register_always_creates_customer(self):
        r = self.client.post("/api/register/", {"username": "hacker", "password": "secret12",
                                                 "role": "admin"}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(User.objects.get(username="hacker").role, "customer")

    def test_payment_flow(self):
        self.login("c1", "pass1234")
        order_id = self.place_order().data["id"]
        r = self.client.patch(f"/api/orders/{order_id}/pay/", {"method": "card"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["status"], "paid")
        r = self.client.patch(f"/api/orders/{order_id}/pay/", {"method": "card"}, format="json")
        self.assertEqual(r.status_code, 400)
