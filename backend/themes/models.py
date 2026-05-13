import uuid
from django.db import models, transaction


class Tag(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            from django.utils.text import slugify
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class ComponentCategory(models.Model):
    """User-managed categories for components (e.g. Hero, Navigation, Product, Footer…)"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True)
    description = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            from django.utils.text import slugify
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    class Meta:
        ordering = ['name']
        verbose_name_plural = 'Component Categories'


class SchemaVersion(models.Model):
    version = models.CharField(max_length=20, unique=True)
    schema_json = models.JSONField()
    is_current = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    release_notes = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Schema v{self.version}"

    def save(self, *args, **kwargs):
        if self.is_current:
            with transaction.atomic():
                SchemaVersion.objects.exclude(pk=self.pk).update(is_current=False)
                super().save(*args, **kwargs)
        else:
            super().save(*args, **kwargs)

    class Meta:
        ordering = ['-created_at']


class Component(models.Model):
    class Status(models.TextChoices):
        STAGING = 'staging', 'Staging'
        APPROVED = 'approved', 'Approved'
        EXPOSED = 'exposed', 'Exposed'   # available for AI theme generation
        ARCHIVED = 'archived', 'Archived'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    type_key = models.CharField(max_length=100, unique=True)
    display_name = models.CharField(max_length=200)
    description = models.TextField()
    props_schema = models.JSONField()
    # Lifecycle
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.STAGING
    )
    # Legacy field — kept for backward compat; exposed = is_active=True
    is_active = models.BooleanField(default=False)
    # Categorisation
    category = models.ForeignKey(
        ComponentCategory,
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name='components',
    )
    # Preview: optional screenshot/URL that shows what the component looks like
    preview_image_url = models.URLField(max_length=500, null=True, blank=True)
    # AI generation prompt that was used to build this component (if any)
    generation_prompt = models.TextField(null=True, blank=True)
    ai_model_used = models.CharField(max_length=100, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.display_name

    def save(self, *args, **kwargs):
        # Keep is_active in sync with exposed status
        self.is_active = (self.status == self.Status.EXPOSED)
        super().save(*args, **kwargs)

    class Meta:
        ordering = ['display_name']



class Theme(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draft'
        UNDER_REVIEW = 'under_review', 'Under Review'
        PUBLISHED = 'published', 'Published'
        ARCHIVED = 'archived', 'Archived'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    industry = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    json_config = models.JSONField()
    generation_prompt = models.TextField(null=True, blank=True)
    ai_model_used = models.CharField(max_length=100, null=True, blank=True)
    schema_version = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)
    published_by = models.ForeignKey(
        'auth.User', null=True, blank=True,
        on_delete=models.SET_NULL, related_name='published_themes'
    )
    preview_thumbnail_url = models.URLField(max_length=500, null=True, blank=True)
    tags = models.ManyToManyField(Tag, blank=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['-created_at']


class ThemeValidationLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    theme = models.ForeignKey(Theme, on_delete=models.CASCADE, related_name='validation_logs')
    validation_passed = models.BooleanField()
    errors = models.JSONField(null=True, blank=True)
    validated_at = models.DateTimeField(auto_now_add=True)
    schema_version_used = models.CharField(max_length=20)

    def __str__(self):
        status = "PASSED" if self.validation_passed else "FAILED"
        return f"Validation {status} for {self.theme.name} at {self.validated_at}"

    class Meta:
        ordering = ['-validated_at']
