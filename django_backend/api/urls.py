"""
API URL configuration
"""
from django.urls import path
from . import views

urlpatterns = [
    # Connectivity check
    path('connectivity/', views.connectivity_check, name='connectivity'),
    
    # OCR endpoint
    path('ocr/', views.ocr_endpoint, name='ocr'),
    
    # AI model endpoints
    path('openai/', views.openai_endpoint, name='openai'),
    path('groq/', views.groq_endpoint, name='groq'),
    path('together/', views.together_endpoint, name='together'),
    path('huggingface/', views.huggingface_endpoint, name='huggingface'),
    
    # Answer evaluation
    path('evaluate-answer/', views.evaluate_answer, name='evaluate_answer'),
    
    # Model endpoint (compatibility)
    path('model/', views.model_endpoint, name='model'),
]
