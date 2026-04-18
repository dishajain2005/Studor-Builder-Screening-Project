from django.db import models
 
class Activity(models.Model):
    CATEGORY_CHOICES = [
        ('Academic', 'Academic'),
        ('Technical', 'Technical'),
        ('Cultural', 'Cultural'),
        ('Sports', 'Sports'),
    ]
 
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
 
    class Meta:
        ordering = ['-date', '-created_at']
 
    def __str__(self):
        return f"{self.name} ({self.category}) — {self.date}"