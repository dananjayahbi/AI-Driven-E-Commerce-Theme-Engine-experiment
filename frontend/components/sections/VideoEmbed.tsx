interface VideoEmbedProps {
  title?: string;
  platform: 'youtube' | 'vimeo';
  video_id: string;
  caption?: string;
  autoplay?: boolean;
  show_controls?: boolean;
  aspect_ratio?: '16:9' | '4:3' | '1:1';
  [key: string]: unknown;
}

export default function VideoEmbed({
  title,
  platform = 'youtube',
  video_id,
  caption,
  autoplay = false,
  show_controls = true,
  aspect_ratio = '16:9',
}: VideoEmbedProps) {
  const ratioMap: Record<string, string> = {
    '16:9': '56.25%',
    '4:3': '75%',
    '1:1': '100%',
  };
  const paddingTop = ratioMap[aspect_ratio] || '56.25%';

  let embedUrl = '';
  if (platform === 'youtube' && video_id) {
    const params = new URLSearchParams();
    if (autoplay) params.set('autoplay', '1');
    if (!show_controls) params.set('controls', '0');
    params.set('rel', '0');
    embedUrl = `https://www.youtube.com/embed/${video_id}?${params}`;
  } else if (platform === 'vimeo' && video_id) {
    embedUrl = `https://player.vimeo.com/video/${video_id}`;
  }

  return (
    <div
      style={{
        padding: '4rem 2rem',
        backgroundColor: 'var(--theme-background-color)',
      }}
    >
      <div className="container" style={{ maxWidth: '900px' }}>
        {title && (
          <h2
            style={{
              textAlign: 'center',
              marginBottom: '1.5rem',
              fontSize: '2rem',
              fontFamily: 'var(--theme-heading-font-family)',
            }}
          >
            {title}
          </h2>
        )}
        {embedUrl ? (
          <div
            style={{
              position: 'relative',
              paddingTop,
              borderRadius: 'var(--theme-border-radius)',
              overflow: 'hidden',
            }}
          >
            <iframe
              src={embedUrl}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                border: 'none',
              }}
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              title={title || 'Embedded video'}
            />
          </div>
        ) : (
          <div
            style={{
              padding: '3rem',
              textAlign: 'center',
              background: '#f1f5f9',
              borderRadius: 'var(--theme-border-radius)',
            }}
          >
            <p>
              Video player (platform: {platform}, id: {video_id || 'not provided'})
            </p>
          </div>
        )}
        {caption && (
          <p
            style={{
              textAlign: 'center',
              marginTop: '1rem',
              fontSize: '0.9rem',
              opacity: 0.7,
            }}
          >
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
