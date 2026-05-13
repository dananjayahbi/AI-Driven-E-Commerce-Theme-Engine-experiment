from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'themes', views.ThemeViewSet, basename='theme')
router.register(r'components-library', views.ComponentViewSet, basename='component')
router.register(r'component-categories', views.ComponentCategoryViewSet, basename='component-category')

urlpatterns = [
    path('schema/current/', views.SchemaCurrentView.as_view(), name='schema-current'),
    path('components/', views.ComponentListView.as_view(), name='component-list'),
    path('themes/validate/', views.ThemeValidateView.as_view(), name='theme-validate'),
    path('', include(router.urls)),
]
