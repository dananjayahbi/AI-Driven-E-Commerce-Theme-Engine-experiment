'use client';

import GlobalStyleInjector from './GlobalStyleInjector';
import ComponentMap from './ComponentMap';
import type { Theme, SectionDefinition } from '@/lib/api/themes';

interface ThemeRendererProps {
  theme: Theme;
}

function UnknownComponent({ typeKey }: { typeKey: string }) {
  return (
    <div style={{
      padding: '2rem',
      margin: '1rem',
      border: '2px dashed #ef4444',
      background: '#fef2f2',
      textAlign: 'center',
      color: '#dc2626',
    }}>
      <strong>Unknown Component Type:</strong> <code>{typeKey}</code>
      <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
        This component type is not registered in the ComponentMap.
        Add it to /components/sections/ and ComponentMap.ts.
      </p>
    </div>
  );
}

function SectionRenderer({ section }: { section: SectionDefinition }) {
  const Component = ComponentMap[section.type];

  if (!Component) {
    console.warn(`ThemeRenderer: Unknown component type "${section.type}"`);
    return <UnknownComponent typeKey={section.type} />;
  }

  return (
    <section id={section.id} className="section">
      <Component {...(section.props as Record<string, unknown>)} />
    </section>
  );
}

export default function ThemeRenderer({ theme }: ThemeRendererProps) {
  const { theme_metadata, layout } = theme.json_config;
  const sections = layout?.home_page || [];

  return (
    <div className="preview-content-offset">
      <GlobalStyleInjector globalStyles={theme_metadata.global_styles} />
      {sections.map((section, index) => (
        <SectionRenderer
          key={section.id || `${section.type}-${index}`}
          section={section}
        />
      ))}
    </div>
  );
}
