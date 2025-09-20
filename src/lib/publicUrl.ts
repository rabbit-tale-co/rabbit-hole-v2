// Simple public URL builder
export function buildPublicUrl(path: string): string {
  if (!path) return '';

  // If it's already a full URL, return as is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // If it starts with /, it's already a public path
  if (path.startsWith('/')) {
    return path;
  }

  // Otherwise, prepend with /
  return `/${path}`;
}
