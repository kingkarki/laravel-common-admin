import { useMemo } from 'react';
import useSWR, { mutate } from 'swr';

// types
import { MenuProps } from '@/_types/menu';

const initialState: MenuProps = {
    isDashboardDrawerOpened: false,
    isComponentDrawerOpened: true,
};

// ==============================|| DRAWER STATE PERSISTENCE ||============================== //

export const DRAWER_STATE_KEY = 'drawer_state';
export const DRAWER_STATE_EXPANDED = 'expanded';
export const DRAWER_STATE_COLLAPSED = 'collapsed';
export const OPEN_COLLAPSED_MENUS_KEY = 'opened_collapsed_menus';

/**
 * Read the persisted collapse menus state from localStorage.
 * @returns An object mapping menuId to boolean open state.
 */
export function getPersistedOpenCollapseMenus(): Record<string, boolean> {
    if (typeof window === 'undefined') {
        return {};
    }

    try {
        const value = window.localStorage.getItem(OPEN_COLLAPSED_MENUS_KEY);
        return value ? JSON.parse(value) : {};
    } catch {
        return {};
    }
}

/**
 * Persist an individual collapse menu's open state to localStorage. Safe to call during SSR.
 */
export function persistCollapseMenuOpen(menuId: string, isOpen: boolean): void {
    if (typeof window === 'undefined' || !menuId) {
        return;
    }

    try {
        const current = getPersistedOpenCollapseMenus();
        current[menuId] = isOpen;
        window.localStorage.setItem(OPEN_COLLAPSED_MENUS_KEY, JSON.stringify(current));
    } catch {
        // Storage may be unavailable (private mode, quota, etc.).
    }
}

/**
 * Read the persisted drawer state from localStorage.
 * @returns true (expanded), false (collapsed), or null when missing/invalid/unavailable.
 */
export function getPersistedDrawerOpen(): boolean | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const value = window.localStorage.getItem(DRAWER_STATE_KEY);
        if (value === DRAWER_STATE_EXPANDED) {
            return true;
        }
        if (value === DRAWER_STATE_COLLAPSED) {
            return false;
        }
        return null;
    } catch {
        return null;
    }
}

/**
 * Persist the drawer state to localStorage. Safe to call during SSR.
 */
export function persistDrawerState(isDashboardDrawerOpened: boolean): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(DRAWER_STATE_KEY, isDashboardDrawerOpened ? DRAWER_STATE_EXPANDED : DRAWER_STATE_COLLAPSED);
    } catch {
        // Storage may be unavailable (private mode, quota, etc.). Drawer still works in-memory.
    }
}

/**
 * Build the initial menu-master state. Reads localStorage synchronously so the
 * first render already reflects the saved preference (no flash of wrong state).
 * Falls back to the app's existing default (collapsed) when nothing valid is stored.
 */
function getInitialMenuMasterState(): MenuProps {
    const persisted = getPersistedDrawerOpen();

    return {
        isDashboardDrawerOpened: persisted ?? initialState.isDashboardDrawerOpened,
        isComponentDrawerOpened: initialState.isComponentDrawerOpened,
    };
}

const endpoints = {
    key: 'api/menu',
    master: 'master',
};

export function useGetMenuMaster() {
    const { data, isLoading } = useSWR(endpoints.key + endpoints.master, () => getInitialMenuMasterState(), {
        revalidateIfStale: false,
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
    });

    const memoizedValue = useMemo(
        () => ({
            menuMaster: data as MenuProps,
            menuMasterLoading: isLoading,
        }),
        [data, isLoading],
    );

    return memoizedValue;
}

export function handlerComponentDrawer(isComponentDrawerOpened: boolean) {
    // to update local state based on key

    mutate(
        endpoints.key + endpoints.master,
        (currentMenuMaster: any) => {
            return { ...currentMenuMaster, isComponentDrawerOpened };
        },
        false,
    );
}

export function handlerDrawerOpen(isDashboardDrawerOpened: boolean) {
    // to update local state based on key
    // Persist every state change so refreshes and route transitions restore the last UI state.
    persistDrawerState(isDashboardDrawerOpened);

    mutate(
        endpoints.key + endpoints.master,
        (currentMenuMaster: any) => {
            return { ...currentMenuMaster, isDashboardDrawerOpened };
        },
        false,
    );
}
