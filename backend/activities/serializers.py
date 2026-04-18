from rest_framework import serializers
from .models import Activity
 
class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = ['id', 'name', 'category', 'date', 'created_at']
        read_only_fields = ['id', 'created_at']
 
    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Activity name cannot be blank.")
        return value.strip()
 