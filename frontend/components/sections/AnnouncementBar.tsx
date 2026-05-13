interface AnnouncementBarProps {
  message: string;
  link_text?: string;
  link_url?: string;
  background_color?: string;
  text_color?: string;
  dismissible?: boolean;
  [key: string]: unknown;
}

export default function AnnouncementBar({
  message,
  link_text,
  link_url,
  background_color,
  text_color,
  dismissible = false,
}: AnnouncementBarProps) {
  void dismissible;

  const style = {
    backgroundColor: background_color || 'var(--theme-primary-color)',
    color: text_color || '#ffffff',
    padding: '0.625rem 1rem',
    textAlign: 'center' as const,
    fontSize: '0.875rem',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  };

  return (
    <div style={style}>
      <span>{message}</span>
      {link_text && link_url && (
        <a
          href={link_url.startsWith('http') || link_url.startsWith('/') ? link_url : '#'}
          style={{ color: 'inherit', textDecoration: 'underline', fontWeight: '700' }}
        >
          {link_text}
        </a>
      )}
    </div>
  );
}
