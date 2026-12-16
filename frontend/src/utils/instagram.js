export function normalizeInstagramUsername(input) {
  if (input === null || input === undefined) return '';

  let value = String(input).trim();
  if (!value) return '';

  value = value.replace(/^@+/, '').trim();
  if (!value) return '';

  const nested = value.match(/(?:https?:\/\/)?(?:www\.)?(?:m\.)?instagram\.com\/(https?:\/\/.+)$/i);
  if (nested?.[1]) {
    value = nested[1].trim();
  }

  const hasProtocol = /^https?:\/\//i.test(value);
  const looksLikeInstagramUrl = /(?:^|\/\/)(?:www\.)?(?:m\.)?instagram\.com\b/i.test(value)
    || /^(?:www\.)?(?:m\.)?instagram\.com\b/i.test(value);

  if (hasProtocol || looksLikeInstagramUrl) {
    try {
      const url = new URL(hasProtocol ? value : `https://${value}`);
      const host = url.hostname.toLowerCase();
      if (host === 'instagram.com' || host === 'www.instagram.com' || host === 'm.instagram.com') {
        const segments = url.pathname.split('/').filter(Boolean);
        const reserved = new Set([
          'p', 'reel', 'reels', 'stories', 'explore', 'accounts',
          'about', 'developer', 'directory', 'legal', 'privacy', 'terms',
          'direct', 'tv'
        ]);
        const first = segments[0] || '';
        value = first && !reserved.has(first.toLowerCase()) ? first : '';
      } else {
        return '';
      }
    } catch {
      value = value
        .replace(/^https?:\/\/(?:www\.)?(?:m\.)?instagram\.com\/?/i, '')
        .replace(/^(?:www\.)?(?:m\.)?instagram\.com\/?/i, '')
        .split(/[?#/]/)[0];
    }
  }

  value = value.split(/[?#/]/)[0].trim().replace(/^@+/, '');

  value = value.replace(/^https?:\/\/(?:www\.)?(?:m\.)?instagram\.com\/?/i, '');

  value = value.replace(/[^A-Za-z0-9._]/g, '');

  if (/^https?$/i.test(value)) return '';

  return value;
}

export function getInstagramDisplay(input) {
  const username = normalizeInstagramUsername(input);
  return username ? `@${username}` : '';
}

export function getInstagramUrl(input) {
  const username = normalizeInstagramUsername(input);
  return username ? `https://www.instagram.com/${username}` : '';
}
