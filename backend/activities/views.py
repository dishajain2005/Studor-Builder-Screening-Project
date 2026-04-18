from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Activity
from .serializers import ActivitySerializer
 
 
class ActivityListCreateView(APIView):
    """
    GET  /api/activities/ — list all activities, with optional filters:
        ?search=<name>
        ?category=<Academic|Technical|Cultural|Sports>
        ?date_from=YYYY-MM-DD
        ?date_to=YYYY-MM-DD
 
    POST /api/activities/ — create a new activity
    """
 
    def get(self, request):
        qs = Activity.objects.all()
 
        search = request.query_params.get('search', '').strip()
        if search:
            qs = qs.filter(name__icontains=search)
 
        category = request.query_params.get('category', '').strip()
        if category:
            qs = qs.filter(category=category)
 
        date_from = request.query_params.get('date_from', '').strip()
        if date_from:
            qs = qs.filter(date__gte=date_from)
 
        date_to = request.query_params.get('date_to', '').strip()
        if date_to:
            qs = qs.filter(date__lte=date_to)
 
        serializer = ActivitySerializer(qs, many=True)
        return Response(serializer.data)
 
    def post(self, request):
        serializer = ActivitySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
 
 
class ActivityDetailView(APIView):
    """
    DELETE /api/activities/<pk>/ — delete an activity
    """
 
    def get_object(self, pk):
        try:
            return Activity.objects.get(pk=pk)
        except Activity.DoesNotExist:
            return None
 
    def delete(self, request, pk):
        activity = self.get_object(pk)
        if activity is None:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        activity.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)