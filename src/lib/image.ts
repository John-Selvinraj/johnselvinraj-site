const CDN = import.meta.env.PUBLIC_IMAGE_CDN || '';

export function imageUrl(filename: string): string {
  if (!filename) return '';
  if (filename.startsWith('http://') || filename.startsWith('https://')) {
    return filename;
  }
  const cleaned = filename.replace(/^\/+/, '');
  if (CDN) {
    return `${CDN.replace(/\/$/, '')}/${cleaned}`;
  }
  return `/images/${cleaned}`;
}
