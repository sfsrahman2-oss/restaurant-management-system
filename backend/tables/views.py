from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAdminRole

from .models import RestaurantTable
from .serializers import TableSerializer


class TableViewSet(viewsets.ModelViewSet):
    queryset = RestaurantTable.objects.all()
    serializer_class = TableSerializer

    def get_permissions(self):
        # Logged-in users can list tables (to pick one at checkout); only admins change them.
        if self.action in ["list", "retrieve"]:
            return [IsAuthenticated()]
        return [IsAdminRole()]

    @action(detail=True, methods=["patch"], url_path="status")
    def change_status(self, request, pk=None):
        table = self.get_object()
        new_status = request.data.get("status")
        if new_status not in RestaurantTable.Status.values:
            return Response({"status": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
        table.status = new_status
        table.save(update_fields=["status"])
        return Response(TableSerializer(table).data)
