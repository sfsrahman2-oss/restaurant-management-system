from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsAdminRole(BasePermission):
    message = "Only administrators can do this."

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.is_admin_role)


class IsAdminOrStaff(BasePermission):
    message = "Only staff or administrators can do this."

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and (u.is_admin_role or u.is_staff_role))


class IsCustomer(BasePermission):
    message = "Only customers can do this."

    def has_permission(self, request, view):
        u = request.user
        return bool(u and u.is_authenticated and u.role == "customer")


class IsAdminOrReadOnly(BasePermission):
    """Anyone (even logged-out visitors) can read; only admins can write."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        u = request.user
        return bool(u and u.is_authenticated and u.is_admin_role)
