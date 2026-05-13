interface PreviewBannerProps {
  themeName: string;
  themeId: string;
}

export default function PreviewBanner({ themeName, themeId }: PreviewBannerProps) {
  return (
    <div className="preview-banner">
      PREVIEW MODE — {themeName} (ID: {themeId})
    </div>
  );
}
