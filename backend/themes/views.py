from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
import jsonschema

from .models import Theme, Component, ComponentCategory, SchemaVersion, ThemeValidationLog
from .serializers import (
    ThemeSerializer, ThemeCreateSerializer,
    ComponentSerializer, ComponentCreateSerializer,
    ComponentCategorySerializer, SchemaVersionSerializer,
)
from core.authentication import APIKeyAuthentication


class SchemaCurrentView(APIView):
    """GET /api/v1/schema/current/ - Returns current schema"""
    authentication_classes = [APIKeyAuthentication]

    def get(self, request):
        try:
            current = SchemaVersion.objects.get(is_current=True)
            return Response({
                'version': current.version,
                'schema': current.schema_json,
            })
        except SchemaVersion.DoesNotExist:
            return Response({'error': 'No current schema version found'}, status=404)


class ComponentListView(APIView):
    """GET /api/v1/components/ - Returns all exposed (active) components for theme generation"""
    authentication_classes = [APIKeyAuthentication]

    def get(self, request):
        components = Component.objects.filter(status=Component.Status.EXPOSED)
        serializer = ComponentSerializer(components, many=True)
        return Response(serializer.data)


class ComponentViewSet(viewsets.ModelViewSet):
    """Full CRUD for components + lifecycle actions: approve, expose, archive"""
    authentication_classes = [APIKeyAuthentication]

    def get_queryset(self):
        qs = Component.objects.select_related('category').all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category__slug=category)
        return qs

    def get_serializer_class(self):
        if self.action == 'create':
            return ComponentCreateSerializer
        return ComponentSerializer

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        component = self.get_object()
        if component.status != Component.Status.STAGING:
            return Response({'error': 'Only staging components can be approved'}, status=400)
        component.status = Component.Status.APPROVED
        component.save()
        return Response(ComponentSerializer(component).data)

    @action(detail=True, methods=['post'])
    def expose(self, request, pk=None):
        """Make component available for AI theme generation"""
        component = self.get_object()
        if component.status not in [Component.Status.APPROVED, Component.Status.ARCHIVED]:
            return Response({'error': 'Only approved components can be exposed'}, status=400)
        component.status = Component.Status.EXPOSED
        component.save()
        return Response(ComponentSerializer(component).data)

    @action(detail=True, methods=['post'])
    def unexpose(self, request, pk=None):
        """Pull back from AI availability without archiving"""
        component = self.get_object()
        if component.status != Component.Status.EXPOSED:
            return Response({'error': 'Component is not currently exposed'}, status=400)
        component.status = Component.Status.APPROVED
        component.save()
        return Response(ComponentSerializer(component).data)

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        component = self.get_object()
        if component.status == Component.Status.ARCHIVED:
            return Response({'error': 'Component is already archived'}, status=400)
        component.status = Component.Status.ARCHIVED
        component.save()
        return Response(ComponentSerializer(component).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        component = self.get_object()
        component.status = Component.Status.ARCHIVED
        component.save()
        return Response(ComponentSerializer(component).data)


class ComponentCategoryViewSet(viewsets.ModelViewSet):
    """CRUD for component categories"""
    authentication_classes = [APIKeyAuthentication]
    serializer_class = ComponentCategorySerializer
    queryset = ComponentCategory.objects.all()
    lookup_field = 'slug'


class ThemeValidateView(APIView):
    """POST /api/v1/themes/validate/ - Validate a theme JSON"""
    authentication_classes = [APIKeyAuthentication]

    def post(self, request):
        json_config = request.data.get('json_config')
        if not json_config:
            return Response({
                'valid': False,
                'errors': [{'path': 'root', 'message': 'json_config is required', 'received_value': None}],
            })

        try:
            current_schema = SchemaVersion.objects.get(is_current=True)
        except SchemaVersion.DoesNotExist:
            return Response({
                'valid': False,
                'errors': [{'path': 'root', 'message': 'No schema version configured', 'received_value': None}],
            })

        errors = []
        try:
            validator = jsonschema.Draft7Validator(current_schema.schema_json)
            for error in validator.iter_errors(json_config):
                path = '.'.join(str(p) for p in error.absolute_path) or 'root'
                errors.append({
                    'path': path,
                    'message': error.message,
                    'received_value': error.instance,
                })
        except Exception as e:
            errors.append({'path': 'root', 'message': str(e), 'received_value': None})

        return Response({
            'valid': len(errors) == 0,
            'errors': errors if errors else None,
            'schema_version': current_schema.version,
        })


class ThemeViewSet(viewsets.ModelViewSet):
    authentication_classes = [APIKeyAuthentication]

    def get_queryset(self):
        qs = Theme.objects.all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        industry = self.request.query_params.get('industry')
        if industry:
            qs = qs.filter(industry__icontains=industry)
        return qs

    def get_serializer_class(self):
        if self.action == 'create':
            return ThemeCreateSerializer
        return ThemeSerializer

    def create(self, request, *args, **kwargs):
        # Validate json_config against current schema before creating
        json_config = request.data.get('json_config')
        if json_config:
            try:
                current_schema = SchemaVersion.objects.get(is_current=True)
                validator = jsonschema.Draft7Validator(current_schema.schema_json)
                schema_errors = list(validator.iter_errors(json_config))
                if schema_errors:
                    return Response({
                        'error': 'JSON configuration failed schema validation',
                        'validation_errors': [
                            {
                                'path': '.'.join(str(p) for p in e.absolute_path) or 'root',
                                'message': e.message,
                            }
                            for e in schema_errors
                        ],
                    }, status=400)
            except SchemaVersion.DoesNotExist:
                pass

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        theme = serializer.save()

        # Return full theme data with preview URL
        output_serializer = ThemeSerializer(theme, context={'request': request})
        from django.conf import settings
        preview_url = f"{getattr(settings, 'NEXTJS_PREVIEW_BASE_URL', 'http://localhost:3000')}/preview/{theme.id}"

        response_data = output_serializer.data
        response_data['preview_url'] = preview_url

        return Response(response_data, status=201)

    @action(detail=True, methods=['post'])
    def publish(self, request, pk=None):
        theme = self.get_object()
        if theme.status == Theme.Status.PUBLISHED:
            return Response({'error': 'Theme is already published'}, status=400)
        if theme.status == Theme.Status.ARCHIVED:
            return Response(
                {'error': 'Cannot publish an archived theme through the API. Reset to draft first.'},
                status=400,
            )

        from django.utils import timezone
        theme.status = Theme.Status.PUBLISHED
        theme.published_at = timezone.now()
        if request.user and request.user.is_authenticated:
            theme.published_by = request.user
        theme.save()

        return Response(ThemeSerializer(theme).data)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        theme = self.get_object()
        if theme.status != Theme.Status.DRAFT:
            return Response({'error': 'Only draft themes can be approved'}, status=400)
        theme.status = Theme.Status.UNDER_REVIEW
        theme.save()
        return Response(ThemeSerializer(theme).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        theme = self.get_object()
        if theme.status not in [Theme.Status.UNDER_REVIEW, Theme.Status.DRAFT]:
            return Response({'error': 'Only draft or under-review themes can be rejected'}, status=400)
        theme.status = Theme.Status.ARCHIVED
        theme.save()
        return Response(ThemeSerializer(theme).data)

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        theme = self.get_object()
        if theme.status == Theme.Status.ARCHIVED:
            return Response({'error': 'Theme is already archived'}, status=400)
        theme.status = Theme.Status.ARCHIVED
        theme.save()
        return Response(ThemeSerializer(theme).data)
