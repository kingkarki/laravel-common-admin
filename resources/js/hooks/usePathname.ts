import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/**
 * Returns the current pathname reactively — updates on every Inertia navigation.
 * Uses window.location.pathname (just the path, no origin, no query string).
 */
export default function usePathname(): string {
    const [pathname, setPathname] = useState<string>(window.location.pathname);

    useEffect(() => {
        // Listen to Inertia navigation events and update pathname
        const removeFinish = router.on('finish', () => {
            setPathname(window.location.pathname);
        });

        return () => {
            removeFinish();
        };
    }, []);

    return pathname;
}
