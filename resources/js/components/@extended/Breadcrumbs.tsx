import { ReactElement, useEffect, useState, type CSSProperties } from 'react';

// material-ui
import { Link as InertiaLink } from '@inertiajs/react';
import MuiBreadcrumbs, { BreadcrumbsProps } from '@mui/material/Breadcrumbs';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import MuiLink from '@mui/material/Link';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

// third-party
// import { FormattedMessage } from 'react-intl';

// project imports
import MainCard from 'components/MainCard';
import { ThemeDirection } from 'config';
import navigation from 'menu-items';

// assets
import ApartmentOutlined from '@ant-design/icons/ApartmentOutlined';
import HomeFilled from '@ant-design/icons/HomeFilled';
import HomeOutlined from '@ant-design/icons/HomeOutlined';

// types
import { NavItemType } from '@/_types/menu';
import { OverrideIcon } from '@/_types/root';

interface BreadcrumbLinkProps {
    title: string;
    to?: string;
    icon?: string | OverrideIcon;
}

// ==============================|| BREADCRUMBS ||============================== //

interface Props {
    card?: boolean;
    custom?: boolean;
    divider?: boolean;
    heading?: string;
    icon?: boolean;
    icons?: boolean;
    links?: BreadcrumbLinkProps[];
    maxItems?: number;
    rightAlign?: boolean;
    separator?: OverrideIcon;
    title?: boolean;
    titleBottom?: boolean;
    sx?: BreadcrumbsProps['sx'];
}

function getSubPageTitle(pathname: string, baseUrl: string): string {
    if (!baseUrl || pathname === baseUrl) {
        return '';
    }

    const remainder = pathname.slice(baseUrl.length);
    if (remainder === '/create') {
        return 'Create';
    }
    if (/\/edit$/.test(remainder)) {
        return 'Edit';
    }

    return '';
}

/** First breadcrumb segment — always links to the admin dashboard (`/`). */
function DashboardHomeCrumb({ variant, icon, icons, iconSX }: { variant: 'body2' | 'h6'; icon?: boolean; icons?: boolean; iconSX: CSSProperties }) {
    return (
        <MuiLink
            component={InertiaLink}
            href="/"
            underline="hover"
            variant={variant}
            color="text.secondary"
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                textDecoration: 'none',
            }}
        >
            {icons && <HomeOutlined style={iconSX} />}
            {icon && !icons && <HomeFilled style={{ ...iconSX, marginRight: 0 }} />}
            {(!icon || icons) && 'Home'}
        </MuiLink>
    );
}

export default function Breadcrumbs({
    card = false,
    custom = false,
    divider = false,
    heading,
    icon,
    icons,
    links,
    maxItems,
    rightAlign,
    separator,
    title = false,
    titleBottom = true,
    sx,
    ...others
}: Props) {
    const theme = useTheme();
    // const location = useLocation();

    const [main, setMain] = useState<NavItemType | undefined>();
    const [item, setItem] = useState<NavItemType>();

    const iconSX = {
        marginRight: theme.direction === ThemeDirection.RTL ? 0 : theme.spacing(0.75),
        marginLeft: theme.direction === ThemeDirection.RTL ? theme.spacing(0.75) : 0,
        width: '1rem',
        height: '1rem',
        color: theme.vars.palette.secondary.main,
    };

    let customLocation = window.location.pathname;
    // Longer menu URLs win, so a nested page matches its closest menu entry.
    let bestMatchLength = 0;

    const applyMatch = (mainMenu: NavItemType, matchedItem: NavItemType, url: string) => {
        const path = url.split('?')[0];
        if (path.length < bestMatchLength) {
            return;
        }
        bestMatchLength = path.length;
        setMain(mainMenu);
        setItem(matchedItem);
    };

    // only used for component demo breadcrumbs
    if (customLocation.includes('/components-overview/breadcrumbs')) {
        customLocation = '/apps/customer/customer-card';
    }

    useEffect(() => {
        navigation?.items?.map((menu: NavItemType) => {
            if (menu.type && menu.type === 'group') {
                if (menu?.url && menu.url === customLocation) {
                    applyMatch(menu, menu, menu.url);
                } else {
                    getCollapse(menu as { children: NavItemType[]; type?: string });
                }
            }
            return false;
        });
    });

    // set active item state
    const getCollapse = (menu: NavItemType) => {
        if (!custom && menu.children) {
            menu.children.filter((collapse: NavItemType) => {
                if (collapse.type && collapse.type === 'collapse') {
                    getCollapse(collapse as { children: NavItemType[]; type?: string });
                    if (collapse.url === customLocation) {
                        applyMatch(collapse, collapse, collapse.url);
                    }
                } else if (collapse.type && collapse.type === 'item' && collapse.url) {
                    const itemUrl = collapse.url;

                    // Get the full URL including query params for comparison
                    const fullLocation = window.location.pathname + window.location.search;

                    // Check for exact match with query params
                    const isExactMatch = fullLocation === itemUrl || customLocation === itemUrl;

                    // For nested routes (without query params)
                    const isNestedMatch = itemUrl !== '/' && !itemUrl.includes('?') && customLocation.startsWith(`${itemUrl}/`);

                    if (isExactMatch || isNestedMatch) {
                        applyMatch(menu, collapse, itemUrl);
                    }
                }
                return false;
            });
        }
    };

    // item separator
    const SeparatorIcon = separator!;
    const separatorIcon = separator ? <SeparatorIcon style={{ fontSize: '0.75rem', marginTop: 2 }} /> : '/';

    let mainContent;
    let itemContent;
    let breadcrumbContent: ReactElement = <Typography />;
    let itemTitle: NavItemType['title'] = '';
    let CollapseIcon;
    let ItemIcon;

    // collapse item
    if (main && main.type === 'collapse' && !main.breadcrumbs) {
        CollapseIcon = main.icon ? main.icon : ApartmentOutlined;
        mainContent = (
            <Typography variant="body2" sx={{ textDecoration: 'none' }} color="text.secondary">
                {icons && <CollapseIcon style={iconSX} />}
                {main?.title as string}
            </Typography>
        );

        if (!!custom) {
            breadcrumbContent = (
                <MainCard
                    border={card}
                    sx={card === false ? { mb: 3, bgcolor: 'inherit', backgroundImage: 'none', ...sx } : { mb: 3, ...sx }}
                    {...others}
                    content={card}
                    shadow="none"
                >
                    <Grid
                        container
                        direction={rightAlign ? 'row' : 'column'}
                        spacing={1}
                        sx={{ justifyContent: rightAlign ? 'space-between' : 'flex-start', alignItems: rightAlign ? 'center' : 'flex-start' }}
                    >
                        <Grid>
                            <MuiBreadcrumbs aria-label="breadcrumb" maxItems={maxItems || 8} separator={separatorIcon}>
                                <DashboardHomeCrumb variant="h6" icon={icon} icons={icons} iconSX={iconSX} />
                                {mainContent}
                            </MuiBreadcrumbs>
                        </Grid>
                        {title && titleBottom && (
                            <Grid sx={{ mt: card === false ? 0.25 : 1 }}>
                                <Typography variant="h5">{main?.title as string}</Typography>
                            </Grid>
                        )}
                    </Grid>
                    {card === false && divider !== false && <Divider sx={{ mt: 2 }} />}
                </MainCard>
            );
        }
    }

    // items
    if ((item && item.type === 'item') || (item?.type === 'group' && item?.url) || custom) {
        itemTitle = item?.title;

        ItemIcon = item?.icon ? item.icon : ApartmentOutlined;

        const itemUrl = item?.url ?? '';
        const isSubPage = !!itemUrl && customLocation !== itemUrl && customLocation.startsWith(`${itemUrl}/`);
        const subPageTitle = isSubPage ? getSubPageTitle(customLocation, itemUrl) : '';

        if (isSubPage && itemUrl) {
            itemContent = (
                <MuiLink
                    component={InertiaLink}
                    href={itemUrl}
                    underline="hover"
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        textDecoration: 'none',
                    }}
                >
                    {icons && <ItemIcon style={iconSX} />}
                    {itemTitle as string}
                </MuiLink>
            );
        } else {
            itemContent = (
                <Typography variant="body2" color="text.primary">
                    {icons && <ItemIcon style={iconSX} />}
                    {itemTitle as string}
                </Typography>
            );
        }

        const subPageContent = subPageTitle ? (
            <Typography variant="body2" color="text.primary">
                {subPageTitle}
            </Typography>
        ) : null;

        let tempContent = (
            <MuiBreadcrumbs aria-label="breadcrumb" maxItems={maxItems || 8} separator={separatorIcon}>
                <DashboardHomeCrumb variant="body2" icon={icon} icons={icons} iconSX={iconSX} />
                {mainContent}
                {itemContent}
                {subPageContent}
            </MuiBreadcrumbs>
        );

        if (custom && links && links?.length > 0) {
            tempContent = (
                <MuiBreadcrumbs aria-label="breadcrumb" maxItems={maxItems || 8} separator={separatorIcon}>
                    {links?.map((link: BreadcrumbLinkProps, index: number) => {
                        CollapseIcon = link.icon ? link.icon : ApartmentOutlined;
                        const isHomeTitle = String(link.title).toLowerCase() === 'home';
                        const href = isHomeTitle ? '/' : link.to;

                        if (href) {
                            return (
                                <MuiLink
                                    key={index}
                                    component={InertiaLink}
                                    href={href}
                                    underline="hover"
                                    variant="h6"
                                    color="text.secondary"
                                    sx={{
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                    }}
                                >
                                    {link.icon && <CollapseIcon style={iconSX} />}
                                    {link.title as string}
                                </MuiLink>
                            );
                        }

                        return (
                            <Typography key={index} variant="subtitle1" sx={{ textDecoration: 'none' }} color="text.primary">
                                {link.icon && <CollapseIcon style={iconSX} />}
                                {link.title as string}
                            </Typography>
                        );
                    })}
                </MuiBreadcrumbs>
            );
        }

        // main
        if (item?.breadcrumbs !== false || custom) {
            breadcrumbContent = (
                <MainCard
                    border={card}
                    sx={card === false ? { mb: 3, bgcolor: 'inherit', backgroundImage: 'none', ...sx } : { mb: 3, ...sx }}
                    {...others}
                    content={card}
                    shadow="none"
                >
                    <Grid
                        container
                        direction={rightAlign ? 'row' : 'column'}
                        spacing={1}
                        sx={{ justifyContent: rightAlign ? 'space-between' : 'flex-start', alignItems: rightAlign ? 'center' : 'flex-start' }}
                    >
                        {title && !titleBottom && (
                            <Grid>
                                <Typography
                                    variant="h5"
                                    sx={(theme) => ({
                                        ...theme.applyStyles('dark', { color: 'white' }),
                                    })}
                                >
                                    {custom ? heading : (itemTitle as string)}
                                </Typography>
                            </Grid>
                        )}
                        <Grid>{tempContent}</Grid>
                        {title && titleBottom && (
                            <Grid sx={{ mt: card === false ? 0.25 : 1 }}>
                                <Typography
                                    variant="h5"
                                    sx={(theme) => ({
                                        ...theme.applyStyles('dark', { color: 'white' }),
                                    })}
                                >
                                    {custom
                                        ? heading
                                        : subPageTitle && itemTitle
                                          ? itemTitle === 'Content Management'
                                              ? `${subPageTitle} Content`
                                              : `${subPageTitle} ${itemTitle}`
                                          : subPageTitle || (itemTitle as string)}
                                </Typography>
                            </Grid>
                        )}
                    </Grid>
                    {card === false && divider !== false && <Divider sx={{ mt: 2 }} />}
                </MainCard>
            );
        }
    }

    return breadcrumbContent;
}
