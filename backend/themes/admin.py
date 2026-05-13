from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import Theme, Component, ComponentCategory, SchemaVersion, ThemeValidationLog, Tag


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(ComponentCategory)
class ComponentCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'description', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']


class ThemeValidationLogInline(admin.TabularInline):
    model = ThemeValidationLog
    extra = 0
    readonly_fields = ['validation_passed', 'errors', 'validated_at', 'schema_version_used']
    can_delete = False


@admin.register(Theme)
class ThemeAdmin(admin.ModelAdmin):
    list_display = ['name', 'industry', 'status', 'created_at', 'preview_link']
    list_filter = ['status', 'industry', 'created_at']
    search_fields = ['name', 'industry', 'generation_prompt']
    readonly_fields = [
        'id', 'created_at', 'updated_at', 'published_at',
        'published_by', 'schema_version', 'preview_link',
    ]
    inlines = [ThemeValidationLogInline]
    actions = ['publish_themes', 'archive_themes', 'mark_under_review']

    fieldsets = (
        ('Theme Identity', {
            'fields': ('id', 'name', 'industry', 'status', 'tags'),
        }),
        ('Configuration', {
            'fields': ('json_config', 'schema_version'),
        }),
        ('Generation Metadata', {
            'fields': ('generation_prompt', 'ai_model_used'),
        }),
        ('Publication', {
            'fields': ('published_at', 'published_by', 'preview_thumbnail_url'),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
        }),
        ('Preview', {
            'fields': ('preview_link',),
        }),
    )

    def preview_link(self, obj):
        from django.conf import settings
        base = getattr(settings, 'NEXTJS_PREVIEW_BASE_URL', 'http://localhost:3000')
        url = f"{base}/preview/{obj.id}"
        return format_html('<a href="{}" target="_blank">Open Preview</a>', url)
    preview_link.short_description = 'Preview'

    def publish_themes(self, request, queryset):
        for theme in queryset:
            if theme.status in [Theme.Status.DRAFT, Theme.Status.UNDER_REVIEW]:
                theme.status = Theme.Status.PUBLISHED
                theme.published_at = timezone.now()
                theme.published_by = request.user
                theme.save()
        self.message_user(request, f"Published {queryset.count()} theme(s).")
    publish_themes.short_description = "Publish selected themes"

    def archive_themes(self, request, queryset):
        queryset.update(status=Theme.Status.ARCHIVED)
        self.message_user(request, f"Archived {queryset.count()} theme(s).")
    archive_themes.short_description = "Archive selected themes"

    def mark_under_review(self, request, queryset):
        queryset.filter(status=Theme.Status.DRAFT).update(status=Theme.Status.UNDER_REVIEW)
        self.message_user(request, "Marked selected draft themes as under review.")
    mark_under_review.short_description = "Mark as under review"


@admin.register(Component)
class ComponentAdmin(admin.ModelAdmin):
    list_display = ['display_name', 'type_key', 'status', 'category', 'created_at']
    list_filter = ['status', 'category']
    search_fields = ['display_name', 'type_key', 'description']
    readonly_fields = ['id', 'is_active', 'created_at', 'updated_at']
    actions = ['approve_components', 'expose_components', 'archive_components']

    def approve_components(self, request, queryset):
        queryset.filter(status=Component.Status.STAGING).update(status=Component.Status.APPROVED)
        self.message_user(request, "Approved selected staging components.")
    approve_components.short_description = "Approve selected components"

    def expose_components(self, request, queryset):
        queryset.filter(status=Component.Status.APPROVED).update(status=Component.Status.EXPOSED)
        self.message_user(request, "Exposed selected approved components.")
    expose_components.short_description = "Expose selected components (make available for AI)"

    def archive_components(self, request, queryset):
        queryset.update(status=Component.Status.ARCHIVED)
        self.message_user(request, "Archived selected components.")
    archive_components.short_description = "Archive selected components"


@admin.register(SchemaVersion)
class SchemaVersionAdmin(admin.ModelAdmin):
    list_display = ['version', 'is_current', 'created_at']
    readonly_fields = ['created_at']

    def save_model(self, request, obj, form, change):
        # The model's save() handles the is_current constraint
        super().save_model(request, obj, form, change)


@admin.register(ThemeValidationLog)
class ThemeValidationLogAdmin(admin.ModelAdmin):
    list_display = ['theme', 'validation_passed', 'validated_at', 'schema_version_used']
    list_filter = ['validation_passed']
    readonly_fields = ['id', 'theme', 'validation_passed', 'errors', 'validated_at', 'schema_version_used']
