/**
 * Utility to match menu item URLs against the current location.
 * Pathname must match the item path. Selected state also considers query
 * params on the menu link (`category`, `type`, `status`) so several menu links to
 * the same page with different filters do not all highlight at once.
 */

/**
 * Strip query string and hash from a URL string.
 */
export function cleanUrl(url: string | undefined): string {
    if (!url) return '';
    return url.split('?')[0].split('#')[0];
}

/**
 * Extract a specific query param value from a URL string.
 */
function getQueryParam(url: string, param: string): string | null {
    const search = url.includes('?') ? url.split('?')[1] : '';
    const params = new URLSearchParams(search);
    return params.get(param);
}

/** Treat absent and empty query values the same (e.g. `type=` vs no `type`). */
function normalizeQueryValue(val: string | null): string | null {
    if (val === null || val === '') return null;
    return val;
}

/**
 * Check if a menu item URL matches the current pathname (and key query params).
 * If the menu URL contains `category`, `type`, or `status`, match those against the current URL too.
 */
export function isUrlActive(itemUrl: string | undefined, pathname: string): boolean {
    if (!itemUrl) return false;
    const cleanedItem = cleanUrl(itemUrl);
    if (cleanedItem !== pathname) return false;

    const currentParams = new URLSearchParams(window.location.search);
    const currentCategory = normalizeQueryValue(currentParams.get('category'));
    const itemCategory = normalizeQueryValue(getQueryParam(itemUrl, 'category'));

    const currentType = normalizeQueryValue(currentParams.get('type'));
    const itemType = normalizeQueryValue(getQueryParam(itemUrl, 'type'));

    const currentStatus = normalizeQueryValue(currentParams.get('status'));
    const itemStatus = normalizeQueryValue(getQueryParam(itemUrl, 'status'));

    if (itemStatus !== null && currentStatus !== itemStatus) return false;

    return currentCategory === itemCategory && currentType === itemType;
}

/**
 * Check if a menu item URL is an ancestor/prefix of the current pathname.
 * Useful for collapse parents to know if any child is active.
 */
export function isUrlPrefixActive(itemUrl: string | undefined, pathname: string): boolean {
    if (!itemUrl) return false;
    const clean = cleanUrl(itemUrl);
    if (clean === pathname) return true;
    // Only match as prefix if the URL is more than just "/"
    if (clean !== '/' && pathname.startsWith(clean + '/')) return true;
    return false;
}

/**
 * Recursively check if any child of a menu item is active.
 */
export function hasActiveChild(menu: { children?: Array<{ url?: string; children?: any[] }> }, pathname: string): boolean {
    if (!menu.children) return false;
    for (const child of menu.children) {
        if (isUrlActive(child.url, pathname)) return true;
        // Also check if the current pathname is a sub-route of the child URL
        if (isUrlPrefixActive(child.url, pathname)) return true;
        if (child.children && hasActiveChild(child, pathname)) return true;
    }
    return false;
}
