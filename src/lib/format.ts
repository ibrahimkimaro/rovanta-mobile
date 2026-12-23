import { Env } from '@/config/env';

export function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

export function getUserInitials(fullName?: string | null): string {
  if (!fullName || !fullName.trim()) return 'R';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();

  // Auto-heal private Cloudflare R2 S3 API URLs through MyRydeLink's cached public media proxy
  const r2Marker = '.r2.cloudflarestorage.com/';
  const r2Idx = trimmed.indexOf(r2Marker);
  if (r2Idx !== -1) {
    const afterHost = trimmed.slice(r2Idx + r2Marker.length).replace(/^\/+/, '');
    const uploadsIdx = afterHost.indexOf('uploads/');
    const key = uploadsIdx !== -1 ? afterHost.slice(uploadsIdx) : afterHost;
    if (key.startsWith('uploads/')) {
      return `${Env.apiBaseUrl}/api/uploads/public/${key}`;
    }
  }

  // Rewrite localhost/127.0.0.1 URLs saved during local dev to the configured backend URL
  const localMatch = trimmed.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/.*)$/);
  if (localMatch && localMatch[1]) {
    return `${Env.apiBaseUrl}${localMatch[1]}`;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${Env.apiBaseUrl}${normalizedPath}`;
}

export function formatTzs(amount: number): string {
  return `TZS ${amount.toLocaleString('en-US')}`;
}
