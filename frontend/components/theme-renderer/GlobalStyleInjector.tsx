'use client';

import { useEffect } from 'react';
import type { GlobalStyles } from '@/lib/api/themes';

interface GlobalStyleInjectorProps {
  globalStyles: GlobalStyles;
}

export default function GlobalStyleInjector({ globalStyles }: GlobalStyleInjectorProps) {
  useEffect(() => {
    const root = document.documentElement;

    const styleMap: Record<string, string | undefined> = {
      '--theme-primary-color': globalStyles.primary_color,
      '--theme-secondary-color': globalStyles.secondary_color,
      '--theme-accent-color': globalStyles.accent_color,
      '--theme-background-color': globalStyles.background_color,
      '--theme-text-color': globalStyles.text_color,
      '--theme-font-family': globalStyles.font_family,
      '--theme-heading-font-family': globalStyles.heading_font_family || globalStyles.font_family,
      '--theme-border-radius': globalStyles.border_radius,
    };

    for (const [property, value] of Object.entries(styleMap)) {
      if (value) {
        root.style.setProperty(property, value);
      }
    }

    // Apply background to body
    if (globalStyles.background_color) {
      document.body.style.backgroundColor = globalStyles.background_color;
    }
    if (globalStyles.text_color) {
      document.body.style.color = globalStyles.text_color;
    }

    return () => {
      // Cleanup on unmount
      for (const property of Object.keys(styleMap)) {
        root.style.removeProperty(property);
      }
    };
  }, [globalStyles]);

  return null;
}
