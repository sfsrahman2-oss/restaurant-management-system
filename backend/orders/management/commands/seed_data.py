from decimal import Decimal

from django.core.management.base import BaseCommand

from accounts.models import User
from menu.models import Category, FoodItem
from tables.models import RestaurantTable


class Command(BaseCommand):
    help = "Create demo users, categories, food items and tables."

    def handle(self, *args, **options):
        users = [
            ("admin", "admin123", User.Role.ADMIN, True),
            ("staff1", "staff123", User.Role.STAFF, False),
            ("customer1", "customer123", User.Role.CUSTOMER, False),
            ("customer2", "customer123", User.Role.CUSTOMER, False),
        ]
        for username, pwd, role, superuser in users:
            if not User.objects.filter(username=username).exists():
                if superuser:
                    User.objects.create_superuser(username=username, password=pwd,
                                                  email=f"{username}@example.com")
                else:
                    User.objects.create_user(username=username, password=pwd, role=role,
                                             email=f"{username}@example.com")

        menu = {
            "Starters": [("Vegetable Spring Roll", "Crispy rolls with mixed vegetables", "180"),
                         ("Chicken Soup", "Thai-style clear soup", "250")],
            "Main Course": [("Chicken Biryani", "Fragrant basmati rice with spiced chicken", "350"),
                            ("Beef Tehari", "Old Dhaka style beef tehari", "320"),
                            ("Grilled Fish", "Served with sauteed vegetables", "480")],
            "Fast Food": [("Beef Burger", "Double patty with cheese", "290"),
                          ("Chicken Pizza (10\")", "Mozzarella and BBQ chicken", "650"),
                          ("French Fries", "Salted and crispy", "120")],
            "Drinks": [("Mango Lassi", "Fresh mango and yogurt", "150"),
                       ("Lemon Mint", "Freshly squeezed", "100")],
            "Desserts": [("Chocolate Brownie", "With vanilla ice cream", "220"),
                         ("Firni", "Traditional rice pudding", "120")],
        }
        for cat_name, foods in menu.items():
            cat, _ = Category.objects.get_or_create(name=cat_name,
                                                    defaults={"description": f"Our {cat_name.lower()}"})
            for name, desc, price in foods:
                FoodItem.objects.get_or_create(name=name, category=cat,
                                               defaults={"description": desc, "price": Decimal(price)})

        for n, cap in [(1, 2), (2, 2), (3, 4), (4, 4), (5, 6), (6, 8)]:
            RestaurantTable.objects.get_or_create(table_number=n, defaults={"capacity": cap})

        self.stdout.write(self.style.SUCCESS(
            "Demo data ready. Logins: admin/admin123, staff1/staff123, customer1/customer123"))
