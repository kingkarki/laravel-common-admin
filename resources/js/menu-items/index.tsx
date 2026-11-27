// assets
import SettingOutlined from '@ant-design/icons/SettingOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import { Dashboard } from '@mui/icons-material';

// types
import { NavItemType } from '@/_types/menu';

// ==============================|| MENU ITEMS ||============================== //

// Add your project's pages here; each group renders as a titled section in the sidebar.
const menuItems: { items: NavItemType[] } = {
    items: [
        {
            id: 'group-management',
            title: 'MANAGEMENT',
            type: 'group',
            children: [{ id: 'admin-home', title: 'Dashboard', type: 'item', icon: Dashboard, url: '/' }],
        },
        {
            id: 'group-system',
            title: 'SYSTEM SETTINGS',
            type: 'group',
            children: [
                { id: 'admin-users', title: 'Admin Users', type: 'item', icon: UserOutlined, url: '/admin-users' },
                { id: 'general-settings', title: 'General Settings', type: 'item', icon: SettingOutlined, url: '/settings' },
            ],
        },
    ],
};

export default menuItems;
