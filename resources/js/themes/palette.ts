import { COLORS } from 'themes/tokens';
// material-ui
import { PaletteMode } from '@mui/material/styles';

// third-party
import { PalettesProps, presetDarkPalettes, presetPalettes } from '@ant-design/colors';

// project imports
import { ThemeMode } from 'config';
import { extendPaletteWithChannels, withAlpha } from 'utils/colorUtils';
import ThemeOption from './theme';

// types
import { PaletteThemeProps } from '@/_types/theme';

const greyAscent = ['#fafafa', '#bfbfbf', '#434343', '#1f1f1f'];

/** Light theme canvas; use for inset panels that must stay visually light in dark mode. */
export const LIGHT_BACKGROUND_DEFAULT = COLORS.background;

// ==============================|| GREY COLORS BUILDER ||============================== //

function buildGrey(mode: ThemeMode) {
    let greyPrimary = ['#ffffff', '#fafafa', '#f5f5f5', '#f0f0f0', '#d9d9d9', '#bfbfbf', '#8c8c8c', '#595959', '#262626', '#141414', '#000000'];
    let greyConstant = ['#fafafb', '#e6ebf1'];

    if (mode === ThemeMode.DARK) {
        greyPrimary = ['#000000', '#141414', '#1e1e1e', '#595959', '#8c8c8c', '#bfbfbf', '#d9d9d9', '#f0f0f0', '#f5f5f5', '#fafafa', '#ffffff'];
        greyConstant = ['#121212', '#d3d8db'];
    }

    return [...greyPrimary, ...greyAscent, ...greyConstant];
}

// ==============================|| DEFAULT THEME - PALETTE ||============================== //

export function buildPalette() {
    // light colors
    const lightColors: PalettesProps = { ...presetPalettes, grey: buildGrey(ThemeMode.LIGHT) };
    const lightPaletteColor: PaletteThemeProps = ThemeOption(lightColors, ThemeMode.LIGHT);

    // dark colors
    const darkColors: PalettesProps = { ...presetDarkPalettes, grey: buildGrey(ThemeMode.DARK) };
    const darkPaletteColor: PaletteThemeProps = ThemeOption(darkColors, ThemeMode.DARK);

    const commonColor = { common: { black: '#000', white: '#fff' } };

    const extendedLight = extendPaletteWithChannels(lightPaletteColor);
    const extendedDark = extendPaletteWithChannels(darkPaletteColor);
    const extendedCommon = extendPaletteWithChannels(commonColor);

    return {
        light: {
            mode: 'light' as PaletteMode,
            ...extendedCommon,
            ...extendedLight,
            text: {
                primary: COLORS.textPrimary,
                secondary: COLORS.textSecondary,
                disabled: COLORS.textMuted,
            },
            action: { disabled: extendedLight.grey[300] },
            divider: COLORS.border,
            background: {
                paper: COLORS.card,
                default: LIGHT_BACKGROUND_DEFAULT,
                sidebar: COLORS.sidebar,
                inset: COLORS.inset,
            },
        },
        dark: {
            mode: 'dark' as PaletteMode,
            ...extendedCommon,
            ...extendedDark,
            text: {
                primary: withAlpha(extendedDark.grey[900]!, 0.87),
                secondary: withAlpha(extendedDark.grey[900]!, 0.45),
                disabled: withAlpha(extendedDark.grey[900]!, 0.1),
            },
            action: { disabled: extendedDark.grey[300] },
            divider: withAlpha(extendedDark.grey[900]!, 0.05),
            /** Pure black canvas; drawer/header use `paper`; main column uses lighter `workspace` */
            background: {
                paper: '#252525',
                default: '#ffffff',
                workspace: '#383838',
            },
        },
    };
}
