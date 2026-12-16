export const getAssetPath = (path) => {
    if (!path) return '/images/members/placeholder.webp';

    if (typeof path === 'string' && (path.includes('127.0.0.1') || path.includes('localhost'))) {
        const lower = path.toLowerCase();
        if (lower.includes('latte')) return '/images/members/latte.webp';
        if (lower.includes('macchiato')) return '/images/members/macchiato.webp';
        if (lower.includes('affogato')) return '/images/members/affogato.webp';
        if (lower.includes('group') || lower.includes('banner')) return '/images/members/group.webp';
        return '/images/members/placeholder.webp';
    }

    if (path.startsWith('https://') || path.startsWith('data:') || path.startsWith('blob:')) {
        return path;
    }

    const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;

    return `${baseUrl}${cleanPath}`;
};
