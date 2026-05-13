"""
Management command to seed initial SchemaVersion and Component records.

Usage:
    python manage.py seed_data
    python manage.py seed_data --force   # re-seed even if data exists
"""

from django.core.management.base import BaseCommand
from themes.models import SchemaVersion, Component


THEME_JSON_SCHEMA = {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "title": "ThemeConfiguration",
    "description": "Schema for AI-Driven E-Commerce Theme Engine configurations",
    "type": "object",
    "required": ["theme_metadata", "layout"],
    "additionalProperties": False,
    "properties": {
        "theme_metadata": {
            "type": "object",
            "required": ["name", "industry", "mood", "global_styles"],
            "additionalProperties": False,
            "properties": {
                "name": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 200,
                    "description": "Human-readable theme name"
                },
                "industry": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 100,
                    "description": "Target industry (e.g. fashion, electronics)"
                },
                "mood": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 100,
                    "description": "Visual mood / aesthetic (e.g. minimal, bold)"
                },
                "global_styles": {
                    "type": "object",
                    "required": ["primary_color", "font_family"],
                    "additionalProperties": False,
                    "properties": {
                        "primary_color": {
                            "type": "string",
                            "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$",
                            "description": "Primary brand colour as hex"
                        },
                        "secondary_color": {
                            "type": "string",
                            "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$",
                            "description": "Secondary colour as hex"
                        },
                        "accent_color": {
                            "type": "string",
                            "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$",
                            "description": "Accent colour as hex"
                        },
                        "background_color": {
                            "type": "string",
                            "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$",
                            "description": "Page background colour as hex"
                        },
                        "text_color": {
                            "type": "string",
                            "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$",
                            "description": "Body text colour as hex"
                        },
                        "font_family": {
                            "type": "string",
                            "minLength": 1,
                            "description": "Primary font family name"
                        },
                        "heading_font_family": {
                            "type": "string",
                            "description": "Optional separate font family for headings"
                        },
                        "border_radius": {
                            "type": "string",
                            "description": "Default border-radius value (e.g. '8px', '0.5rem')"
                        }
                    }
                }
            }
        },
        "layout": {
            "type": "object",
            "required": ["home_page"],
            "additionalProperties": False,
            "properties": {
                "home_page": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 20,
                    "items": {
                        "type": "object",
                        "required": ["type", "props"],
                        "additionalProperties": False,
                        "properties": {
                            "type": {
                                "type": "string",
                                "minLength": 1,
                                "description": "Component type_key from the component registry"
                            },
                            "props": {
                                "type": "object",
                                "description": "Component-specific properties"
                            },
                            "id": {
                                "type": "string",
                                "description": "Optional unique identifier for this section instance"
                            },
                            "visible": {
                                "type": "boolean",
                                "description": "Whether the section is visible",
                                "default": True
                            }
                        }
                    }
                }
            }
        }
    }
}


COMPONENTS = [
    {
        "type_key": "HeroBanner",
        "display_name": "Hero Banner",
        "description": "Full-width hero section with headline, subheadline, CTA button and background image or colour.",
        "props_schema": {
            "type": "object",
            "required": ["headline"],
            "properties": {
                "headline": {"type": "string", "description": "Main hero headline text"},
                "subheadline": {"type": "string", "description": "Supporting subheadline text"},
                "cta_text": {"type": "string", "description": "Call-to-action button label"},
                "cta_url": {"type": "string", "format": "uri", "description": "Call-to-action button URL"},
                "background_image_url": {"type": "string", "format": "uri", "description": "Hero background image URL"},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "text_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "overlay_opacity": {"type": "number", "minimum": 0, "maximum": 1}
            }
        },
    },
    {
        "type_key": "FeaturedProducts",
        "display_name": "Featured Products",
        "description": "Grid or carousel of hand-picked or algorithmically selected featured products.",
        "props_schema": {
            "type": "object",
            "required": ["title"],
            "properties": {
                "title": {"type": "string", "description": "Section heading"},
                "subtitle": {"type": "string"},
                "product_ids": {"type": "array", "items": {"type": "string"}, "maxItems": 12},
                "collection_handle": {"type": "string"},
                "display_mode": {"type": "string", "enum": ["grid", "carousel"], "default": "grid"},
                "columns": {"type": "integer", "minimum": 1, "maximum": 6, "default": 4},
                "show_price": {"type": "boolean", "default": True},
                "show_rating": {"type": "boolean", "default": False}
            }
        },
    },
    {
        "type_key": "AnnouncementBar",
        "display_name": "Announcement Bar",
        "description": "Slim top-of-page bar for promotions, shipping notices or important announcements.",
        "props_schema": {
            "type": "object",
            "required": ["message"],
            "properties": {
                "message": {"type": "string"},
                "link_text": {"type": "string"},
                "link_url": {"type": "string", "format": "uri"},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "text_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "dismissible": {"type": "boolean", "default": True}
            }
        },
    },
    {
        "type_key": "NavigationHeader",
        "display_name": "Navigation Header",
        "description": "Site-wide navigation header with logo, menu links and optional search/cart icons.",
        "props_schema": {
            "type": "object",
            "properties": {
                "logo_url": {"type": "string", "format": "uri"},
                "logo_alt": {"type": "string"},
                "menu_items": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "required": ["label", "url"],
                        "properties": {
                            "label": {"type": "string"},
                            "url": {"type": "string"},
                            "children": {"type": "array", "items": {"type": "object"}}
                        }
                    }
                },
                "show_search": {"type": "boolean", "default": True},
                "show_cart": {"type": "boolean", "default": True},
                "sticky": {"type": "boolean", "default": True},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"}
            }
        },
    },
    {
        "type_key": "CategoryGrid",
        "display_name": "Category Grid",
        "description": "Visual grid of product categories with images and labels for quick navigation.",
        "props_schema": {
            "type": "object",
            "required": ["title", "categories"],
            "properties": {
                "title": {"type": "string"},
                "categories": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 12,
                    "items": {
                        "type": "object",
                        "required": ["label", "url"],
                        "properties": {
                            "label": {"type": "string"},
                            "url": {"type": "string"},
                            "image_url": {"type": "string", "format": "uri"},
                            "description": {"type": "string"}
                        }
                    }
                },
                "columns": {"type": "integer", "minimum": 2, "maximum": 6, "default": 3}
            }
        },
    },
    {
        "type_key": "Testimonials",
        "display_name": "Testimonials",
        "description": "Customer reviews and testimonials displayed in a carousel or grid layout.",
        "props_schema": {
            "type": "object",
            "required": ["title", "testimonials"],
            "properties": {
                "title": {"type": "string"},
                "subtitle": {"type": "string"},
                "testimonials": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 20,
                    "items": {
                        "type": "object",
                        "required": ["quote", "author"],
                        "properties": {
                            "quote": {"type": "string"},
                            "author": {"type": "string"},
                            "title": {"type": "string"},
                            "avatar_url": {"type": "string", "format": "uri"},
                            "rating": {"type": "integer", "minimum": 1, "maximum": 5}
                        }
                    }
                },
                "display_mode": {"type": "string", "enum": ["carousel", "grid"], "default": "carousel"}
            }
        },
    },
    {
        "type_key": "NewsletterSignup",
        "display_name": "Newsletter Signup",
        "description": "Email capture section with headline, body copy and an inline or modal subscription form.",
        "props_schema": {
            "type": "object",
            "required": ["title"],
            "properties": {
                "title": {"type": "string"},
                "subtitle": {"type": "string"},
                "placeholder_text": {"type": "string", "default": "Enter your email"},
                "button_text": {"type": "string", "default": "Subscribe"},
                "success_message": {"type": "string"},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "show_privacy_note": {"type": "boolean", "default": True}
            }
        },
    },
    {
        "type_key": "ContentBlock",
        "display_name": "Content Block",
        "description": "Flexible rich-text and image content block for editorial or about-us style sections.",
        "props_schema": {
            "type": "object",
            "required": ["content"],
            "properties": {
                "title": {"type": "string"},
                "content": {"type": "string", "description": "HTML or markdown body content"},
                "image_url": {"type": "string", "format": "uri"},
                "image_alt": {"type": "string"},
                "image_position": {"type": "string", "enum": ["left", "right", "top", "bottom"], "default": "right"},
                "cta_text": {"type": "string"},
                "cta_url": {"type": "string", "format": "uri"},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"}
            }
        },
    },
    {
        "type_key": "ContactForm",
        "display_name": "Contact Form",
        "description": "Customer contact form with configurable fields and submission handling.",
        "props_schema": {
            "type": "object",
            "properties": {
                "title": {"type": "string", "default": "Contact Us"},
                "subtitle": {"type": "string"},
                "fields": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "required": ["name", "type"],
                        "properties": {
                            "name": {"type": "string"},
                            "label": {"type": "string"},
                            "type": {"type": "string", "enum": ["text", "email", "tel", "textarea", "select"]},
                            "required": {"type": "boolean", "default": False},
                            "placeholder": {"type": "string"}
                        }
                    },
                    "default": [
                        {"name": "name", "label": "Name", "type": "text", "required": True},
                        {"name": "email", "label": "Email", "type": "email", "required": True},
                        {"name": "message", "label": "Message", "type": "textarea", "required": True}
                    ]
                },
                "submit_button_text": {"type": "string", "default": "Send Message"},
                "success_message": {"type": "string"}
            }
        },
    },
    {
        "type_key": "Footer",
        "display_name": "Footer",
        "description": "Site footer with navigation links, social icons, legal text and optional newsletter widget.",
        "props_schema": {
            "type": "object",
            "properties": {
                "logo_url": {"type": "string", "format": "uri"},
                "tagline": {"type": "string"},
                "columns": {
                    "type": "array",
                    "maxItems": 5,
                    "items": {
                        "type": "object",
                        "required": ["title", "links"],
                        "properties": {
                            "title": {"type": "string"},
                            "links": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "required": ["label", "url"],
                                    "properties": {
                                        "label": {"type": "string"},
                                        "url": {"type": "string"}
                                    }
                                }
                            }
                        }
                    }
                },
                "social_links": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "required": ["platform", "url"],
                        "properties": {
                            "platform": {"type": "string", "enum": ["facebook", "instagram", "twitter", "tiktok", "youtube", "pinterest", "linkedin"]},
                            "url": {"type": "string", "format": "uri"}
                        }
                    }
                },
                "copyright_text": {"type": "string"},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "text_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"}
            }
        },
    },
    {
        "type_key": "ProductCarousel",
        "display_name": "Product Carousel",
        "description": "Horizontally scrollable carousel of products, ideal for 'You may also like' or new arrivals.",
        "props_schema": {
            "type": "object",
            "required": ["title"],
            "properties": {
                "title": {"type": "string"},
                "subtitle": {"type": "string"},
                "product_ids": {"type": "array", "items": {"type": "string"}, "maxItems": 20},
                "collection_handle": {"type": "string"},
                "items_visible": {"type": "integer", "minimum": 1, "maximum": 6, "default": 4},
                "autoplay": {"type": "boolean", "default": False},
                "autoplay_interval_ms": {"type": "integer", "minimum": 1000, "maximum": 10000, "default": 3000},
                "show_arrows": {"type": "boolean", "default": True},
                "show_dots": {"type": "boolean", "default": False}
            }
        },
    },
    {
        "type_key": "PromoBanner",
        "display_name": "Promo Banner",
        "description": "High-impact promotional banner with countdown timer, offer details and CTA.",
        "props_schema": {
            "type": "object",
            "required": ["headline", "cta_text", "cta_url"],
            "properties": {
                "headline": {"type": "string"},
                "subheadline": {"type": "string"},
                "cta_text": {"type": "string"},
                "cta_url": {"type": "string", "format": "uri"},
                "end_datetime": {"type": "string", "format": "date-time", "description": "ISO 8601 datetime when the promo expires"},
                "show_countdown": {"type": "boolean", "default": False},
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "text_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "badge_text": {"type": "string", "description": "Optional badge label (e.g. 'SALE', '50% OFF')"}
            }
        },
    },
    {
        "type_key": "VideoEmbed",
        "display_name": "Video Embed",
        "description": "Embedded video section supporting YouTube, Vimeo or self-hosted MP4 sources.",
        "props_schema": {
            "type": "object",
            "required": ["video_url"],
            "properties": {
                "video_url": {"type": "string", "format": "uri", "description": "YouTube, Vimeo or direct video URL"},
                "title": {"type": "string"},
                "description": {"type": "string"},
                "autoplay": {"type": "boolean", "default": False},
                "loop": {"type": "boolean", "default": False},
                "muted": {"type": "boolean", "default": False},
                "thumbnail_url": {"type": "string", "format": "uri"},
                "aspect_ratio": {"type": "string", "enum": ["16:9", "4:3", "1:1", "9:16"], "default": "16:9"}
            }
        },
    },
    {
        "type_key": "BrandStory",
        "display_name": "Brand Story",
        "description": "Narrative section to communicate brand values, origin story or mission statement.",
        "props_schema": {
            "type": "object",
            "required": ["headline", "body"],
            "properties": {
                "headline": {"type": "string"},
                "body": {"type": "string", "description": "Rich text / HTML brand narrative"},
                "image_url": {"type": "string", "format": "uri"},
                "image_alt": {"type": "string"},
                "founding_year": {"type": "integer"},
                "values": {
                    "type": "array",
                    "maxItems": 6,
                    "items": {
                        "type": "object",
                        "required": ["label"],
                        "properties": {
                            "label": {"type": "string"},
                            "description": {"type": "string"},
                            "icon": {"type": "string"}
                        }
                    }
                },
                "cta_text": {"type": "string"},
                "cta_url": {"type": "string", "format": "uri"}
            }
        },
    },
    {
        "type_key": "TrustBadges",
        "display_name": "Trust Badges",
        "description": "Row of trust signals such as secure checkout, free returns, guarantees and certifications.",
        "props_schema": {
            "type": "object",
            "required": ["badges"],
            "properties": {
                "title": {"type": "string"},
                "badges": {
                    "type": "array",
                    "minItems": 1,
                    "maxItems": 8,
                    "items": {
                        "type": "object",
                        "required": ["label"],
                        "properties": {
                            "label": {"type": "string"},
                            "description": {"type": "string"},
                            "icon": {"type": "string", "description": "Icon name or URL"},
                            "image_url": {"type": "string", "format": "uri"}
                        }
                    }
                },
                "background_color": {"type": "string", "pattern": "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"},
                "layout": {"type": "string", "enum": ["row", "grid"], "default": "row"}
            }
        },
    },
]


class Command(BaseCommand):
    help = "Seed initial SchemaVersion (v1.0.0) and all 15 Component records."

    def add_arguments(self, parser):
        parser.add_argument(
            '--force',
            action='store_true',
            help='Re-seed even if data already exists.',
        )

    def handle(self, *args, **options):
        force = options['force']

        # --- SchemaVersion ---
        if SchemaVersion.objects.filter(version='1.0.0').exists() and not force:
            self.stdout.write(self.style.WARNING('SchemaVersion 1.0.0 already exists. Use --force to re-seed.'))
        else:
            SchemaVersion.objects.filter(version='1.0.0').delete()
            schema = SchemaVersion(
                version='1.0.0',
                schema_json=THEME_JSON_SCHEMA,
                is_current=True,
                release_notes='Initial schema version. Validates theme_metadata, global_styles and layout sections.',
            )
            schema.save()
            self.stdout.write(self.style.SUCCESS('Created SchemaVersion 1.0.0 (current).'))

        # --- Components ---
        created_count = 0
        updated_count = 0
        for comp_data in COMPONENTS:
            obj, created = Component.objects.update_or_create(
                type_key=comp_data['type_key'],
                defaults={
                    'display_name': comp_data['display_name'],
                    'description': comp_data['description'],
                    'props_schema': comp_data['props_schema'],
                    'is_active': True,
                },
            )
            if created:
                created_count += 1
            else:
                if not force:
                    continue
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Components: {created_count} created, {updated_count} updated. '
                f'Total registered: {Component.objects.count()}.'
            )
        )
        self.stdout.write(self.style.SUCCESS('Seed completed successfully.'))
