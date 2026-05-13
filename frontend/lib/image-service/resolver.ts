const IMAGE_SERVICE = process.env.IMAGE_SERVICE || 'pollinations';

export function resolveImageUrl(imageQuery: string, width = 800, height = 600): string {
  if (!imageQuery || imageQuery.trim() === '') {
    return `https://picsum.photos/${width}/${height}`;
  }

  const encoded = encodeURIComponent(imageQuery.trim());

  if (IMAGE_SERVICE === 'pollinations') {
    return `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&nologo=true`;
  }

  // Fallback to picsum for development
  return `https://picsum.photos/${width}/${height}?random=${Math.abs(imageQuery.split('').reduce((a, c) => a + c.charCodeAt(0), 0))}`;
}
