from rest_framework import serializers
from .models import Theme, Component, ComponentCategory, SchemaVersion, ThemeValidationLog, Tag


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug']


class ComponentCategorySerializer(serializers.ModelSerializer):
    component_count = serializers.SerializerMethodField()

    class Meta:
        model = ComponentCategory
        fields = ['id', 'name', 'slug', 'description', 'component_count', 'created_at']
        read_only_fields = ['id', 'slug', 'created_at']

    def get_component_count(self, obj):
        return obj.components.count()


class ComponentSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, default=None)

    class Meta:
        model = Component
        fields = [
            'id', 'type_key', 'display_name', 'description', 'props_schema',
            'status', 'is_active', 'category', 'category_name',
            'preview_image_url', 'generation_prompt', 'ai_model_used',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'is_active', 'created_at', 'updated_at']


class ComponentCreateSerializer(serializers.ModelSerializer):
    """Used by MCP server to push a new component to staging."""
    category_slug = serializers.SlugField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Component
        fields = [
            'type_key', 'display_name', 'description', 'props_schema',
            'category_slug', 'preview_image_url', 'generation_prompt', 'ai_model_used',
        ]

    def validate_type_key(self, value):
        # Allow re-submission only if the existing component is archived
        existing = Component.objects.filter(type_key=value).first()
        if existing and existing.status != Component.Status.ARCHIVED:
            raise serializers.ValidationError(
                f"A component with type_key '{value}' already exists (status: {existing.status})."
            )
        return value

    def create(self, validated_data):
        category_slug = validated_data.pop('category_slug', None)
        category = None
        if category_slug:
            category = ComponentCategory.objects.filter(slug=category_slug).first()
        validated_data['category'] = category
        validated_data['status'] = Component.Status.STAGING
        return super().create(validated_data)


class SchemaVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SchemaVersion
        fields = ['id', 'version', 'schema_json', 'is_current', 'created_at', 'release_notes']


class ThemeValidationLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ThemeValidationLog
        fields = ['id', 'theme', 'validation_passed', 'errors', 'validated_at', 'schema_version_used']


class ThemeSerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True, read_only=True)
    validation_logs = ThemeValidationLogSerializer(many=True, read_only=True)
    preview_url = serializers.SerializerMethodField()

    class Meta:
        model = Theme
        fields = [
            'id', 'name', 'industry', 'status', 'json_config',
            'generation_prompt', 'ai_model_used', 'schema_version',
            'created_at', 'updated_at', 'published_at', 'published_by',
            'preview_thumbnail_url', 'tags', 'validation_logs', 'preview_url'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'published_at', 'published_by']

    def get_preview_url(self, obj):
        from django.conf import settings
        base_url = getattr(settings, 'NEXTJS_PREVIEW_BASE_URL', 'http://localhost:3000')
        return f"{base_url}/preview/{obj.id}"


class ThemeCreateSerializer(serializers.ModelSerializer):
    # name, industry, schema_version are auto-populated from json_config in validate()
    name = serializers.CharField(required=False, default='', allow_blank=True)
    industry = serializers.CharField(required=False, default='', allow_blank=True)
    schema_version = serializers.CharField(required=False, default='', allow_blank=True)

    class Meta:
        model = Theme
        fields = ['name', 'industry', 'json_config', 'generation_prompt', 'ai_model_used', 'schema_version']

    def validate(self, data):
        # Extract name and industry from json_config if not provided
        json_config = data.get('json_config', {})
        if not data.get('name') and json_config:
            metadata = json_config.get('theme_metadata', {})
            data['name'] = metadata.get('name', 'Unnamed Theme')
        if not data.get('industry') and json_config:
            metadata = json_config.get('theme_metadata', {})
            data['industry'] = metadata.get('industry', 'General')
        # Get current schema version
        from .models import SchemaVersion
        try:
            current_schema = SchemaVersion.objects.get(is_current=True)
            data['schema_version'] = current_schema.version
        except SchemaVersion.DoesNotExist:
            data['schema_version'] = '1.0.0'
        return data

    def create(self, validated_data):
        validated_data['status'] = Theme.Status.DRAFT
        return super().create(validated_data)
