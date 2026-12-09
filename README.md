# Restaurant Management System

A full-stack restaurant management web application built with **Django REST Framework** (backend) and **React** (frontend).
Customers browse the menu, add food to a cart, place orders and pay their bill. Administrators manage categories, food items,
tables, orders, customers and payments, and see sales on a dashboard.

## Features

**Customer**
- Register, log in, log out, view and edit profile
- Browse the menu, search food, filter by category, view food details
- Add to cart, change quantity, remove items, view cart total
- Choose a table and payment method, add a note, and place an order
- Track order status (Pending → Confirmed → Preparing → Ready → Completed)
- View order history, view and print the bill, pay (simulated), cancel a pending order

**Admin**
- Dashboard: total sales, today's orders, pending orders, food/category/customer/table counts, 7-day sales chart, recent orders
- Category management (add, edit, delete; categories that still contain food cannot be deleted)
- Food management (add, edit, delete, upload image, toggle availability)
- Table management (add, edit, delete, change status: available / reserved / occupied)
- Order management (filter by status, move orders through the allowed status flow, cancel)
- Customer management (search, activate / deactivate accounts)
- Payment management (view payments, mark as paid)
- Sales report (daily breakdown, top-selling foods, printable)

**Staff** can view and update order status only.

## Business rules enforced by the backend

| # | Rule | Where |
|---|------|-------|
| 1 | Only logged-in customers can place orders | `OrderViewSet.create` |
| 2 | Only admins can manage categories and food items | `IsAdminOrReadOnly` permission |
| 3 | Unavailable food cannot be added to the cart or ordered | `AddToCartSerializer`, `OrderViewSet.create` |
| 4 | Customers can only see their own orders | `OrderViewSet.get_queryset` |
| 5 | Admins can see all orders | `OrderViewSet.get_queryset` |
| 6 | The order total is calculated on the backend | `OrderViewSet.create` (client totals are ignored) |
| 7 | Food price is saved at the time of the order | `OrderItem.unit_price` |
| 8 | Quantity must be greater than zero | `AddToCartSerializer`, `CartItemView.patch` |
| 9 | Customers cannot change order status | `IsAdminOrStaff` on `/orders/:id/status/` |
| 10 | Cancelled orders are not counted as sales | `DashboardView` counts completed orders only |

All 10 rules are covered by automated tests in `backend/orders/tests.py`.

## Tech stack

- **Backend:** Python 3.11+, Django 5, Django REST Framework, SimpleJWT, django-cors-headers, Pillow, SQLite
- **Frontend:** React 18 (Vite), React Router DOM, Axios, Bootstrap 5, Bootstrap Icons, Recharts

## Project structure

```
restaurant-management-system/
├── backend/
│   ├── config/        # settings, urls
│   ├── accounts/      # custom User (admin/staff/customer), auth, profile, customers, permissions
│   ├── menu/          # Category, FoodItem
│   ├── tables/        # RestaurantTable
│   ├── orders/        # Cart, CartItem, Order, OrderItem, Payment, dashboard, tests, seed_data command
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/         # axios instance with JWT + auto token refresh
│   │   ├── context/     # AuthContext, CartContext
│   │   ├── components/  # Navbar, ProtectedRoute, AdminLayout, FoodCard, Loader, messages, StatusBadge
│   │   └── pages/       # Home, Login, Register, Profile, customer/*, admin/*
│   ├── package.json
│   └── .env.example
└── screenshots/
```

## Setup

You need **Python 3.11+** and **Node.js 18+**.

### 1. Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Create the `.env` file from the example and set your own secret key:

```bash
# Windows
copy .env.example .env
# macOS / Linux
cp .env.example .env
```

Generate a key and paste it as `SECRET_KEY` in `.env`:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Create the database, load demo data and start the server:

```bash
python manage.py migrate
python manage.py seed_data        # demo users, 5 categories, 12 foods, 6 tables
python manage.py runserver
```

The API runs at http://127.0.0.1:8000/api/ and the Django admin at http://127.0.0.1:8000/admin/.

Run the tests:

```bash
python manage.py test
```

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
# Windows
copy .env.example .env
# macOS / Linux
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## Demo accounts (created by `seed_data`)

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Staff | staff1 | staff123 |
| Customer | customer1 | customer123 |
| Customer | customer2 | customer123 |

Change these passwords for any real deployment.

## API endpoints

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/api/register/` | Anyone | Register (always as customer) |
| POST | `/api/login/` | Anyone | Get JWT tokens + user info |
| POST | `/api/token/refresh/` | Anyone | Refresh access token |
| POST | `/api/logout/` | Logged in | Log out |
| GET, PUT, PATCH | `/api/profile/` | Logged in | View / update own profile |
| GET / POST | `/api/categories/` | Anyone / Admin | List / create categories |
| GET, PUT, PATCH, DELETE | `/api/categories/:id/` | Anyone / Admin | Category details / update / delete |
| GET / POST | `/api/foods/` | Anyone / Admin | List (`?category=`, `?search=`) / create |
| GET, PUT, PATCH, DELETE | `/api/foods/:id/` | Anyone / Admin | Food details / update / delete |
| PATCH | `/api/foods/:id/availability/` | Admin | Set or toggle availability |
| GET / POST | `/api/tables/` | Logged in / Admin | List / create tables |
| PUT, PATCH, DELETE | `/api/tables/:id/` | Admin | Update / delete table |
| PATCH | `/api/tables/:id/status/` | Admin | Change table status |
| GET, POST, DELETE | `/api/cart/` | Customer | View cart / add item / clear cart |
| PATCH, DELETE | `/api/cart/items/:id/` | Customer | Change quantity / remove item |
| GET / POST | `/api/orders/` | Owner, Staff, Admin / Customer | List permitted orders (`?status=`) / place order |
| GET | `/api/orders/:id/` | Owner, Staff, Admin | Order details |
| PATCH | `/api/orders/:id/status/` | Staff, Admin | Update order status |
| PATCH | `/api/orders/:id/cancel/` | Owner | Cancel a pending, unpaid order |
| GET | `/api/orders/:id/bill/` | Owner, Staff, Admin | Generate bill |
| PATCH | `/api/orders/:id/pay/` | Owner, Staff, Admin | Simulated payment |
| GET | `/api/payments/` | Admin | All payments (`?status=`) |
| GET, PATCH | `/api/customers/` , `/api/customers/:id/` | Admin | List / activate or deactivate customers |
| GET | `/api/dashboard/` | Admin | Dashboard statistics |

### Example: place an order

```http
POST /api/orders/
Authorization: Bearer <access token>
Content-Type: application/json

{ "table_id": 3, "payment_method": "card", "note": "Less spicy please" }
```

The items come from the customer's cart and the total is calculated on the server.

## Screenshots

| | |
|---|---|
| ![Home](screenshots/01-home.png) | ![Menu](screenshots/04-menu.png) |
| ![Cart](screenshots/06-cart.png) | ![Checkout](screenshots/07-checkout.png) |
| ![Bill](screenshots/11-bill-paid.png) | ![My orders](screenshots/09-my-orders.png) |
| ![Admin dashboard](screenshots/12-admin-dashboard.png) | ![Order management](screenshots/10-order-management.png) |
| ![Food management](screenshots/14-food-management.png) | ![Sales report](screenshots/18-sales-report.png) |

## Demo video

 video link : https://drive.google.com/file/d/16XMrdiBMfhuH4FfGJHM8EsVDiPnCde0q/view?usp=sharing

## Author

sanjana rahman shoshee
