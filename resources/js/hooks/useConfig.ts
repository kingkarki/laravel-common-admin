import { ConfigContext } from 'contexts/ConfigContext';
import { useContext } from 'react';

// ==============================|| CONFIG - HOOKS ||============================== //

export default function useConfig() {
    const context = useContext(ConfigContext);

    if (!context) throw new Error('useConfig must be use inside ConfigProvider');

    return context;
}
