import { notFound } from 'next/navigation';
import { fetchTheme } from '@/lib/api/themes';
import ThemeRenderer from '@/components/theme-renderer/ThemeRenderer';
import PreviewBanner from '@/components/theme-renderer/PreviewBanner';

interface PreviewPageProps {
  params: { themeId: string };
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const theme = await fetchTheme(params.themeId);

  if (!theme) {
    notFound();
  }

  return (
    <>
      <PreviewBanner themeName={theme.name} themeId={params.themeId} />
      <ThemeRenderer theme={theme} />
    </>
  );
}
