import { COLORS, PRIMARY_RGB } from 'themes/tokens';
// material-ui
import { CheckboxProps } from '@mui/material/Checkbox';
import { Theme } from '@mui/material/styles';

// project imports
import getColors from 'utils/getColors';

// assets
import BorderOutlined from '@ant-design/icons/BorderOutlined';
import CheckSquareFilled from '@ant-design/icons/CheckSquareFilled';
import MinusSquareFilled from '@ant-design/icons/MinusSquareFilled';

// types
import { ExtendedStyleProps } from '@/_types/extended';

// ==============================|| RADIO - COLORS ||============================== //

function getColorStyle({ color, theme }: ExtendedStyleProps) {
    const colors = getColors(theme, color);
    const { main, dark } = colors;

    return {
        '&:hover': {
            backgroundColor: color === 'primary' ? `rgba(${PRIMARY_RGB}, 0.08)` : 'rgba(0, 0, 0, 0.04)',
            borderRadius: '4px',
            '& .icon': {
                borderColor: main,
            },
        },
        '&.Mui-focusVisible': {
            outline: `2px solid ${dark}`,
            outlineOffset: -4,
        },
    };
}

// ==============================|| CHECKBOX - SIZE STYLE ||============================== //

interface CheckboxSizeProps {
    fontSize: number;
}

function getSizeStyle(size?: CheckboxProps['size']): CheckboxSizeProps {
    switch (size) {
        case 'small':
            return { fontSize: 1.15 };
        case 'large':
            return { fontSize: 1.6 };
        case 'medium':
        default:
            return { fontSize: 1.35 };
    }
}

// ==============================|| CHECKBOX - STYLE ||============================== //

function checkboxStyle(size?: CheckboxProps['size']) {
    const sizes: CheckboxSizeProps = getSizeStyle(size);

    return {
        '& .icon': {
            fontSize: `${sizes.fontSize}rem`,
        },
    };
}

// ==============================|| OVERRIDES - CHECKBOX ||============================== //

export default function Checkbox(theme: Theme) {
    const { palette } = theme;

    return {
        MuiCheckbox: {
            defaultProps: {
                className: 'size-small',
                icon: <BorderOutlined className="icon" />,
                checkedIcon: <CheckSquareFilled className="icon" />,
                indeterminateIcon: <MinusSquareFilled className="icon" />,
            },
            styleOverrides: {
                root: {
                    borderRadius: 0,
                    color: palette.secondary[300],
                    '&.size-small': {
                        ...checkboxStyle('small'),
                    },
                    '&.size-medium': {
                        ...checkboxStyle('medium'),
                    },
                    '&.size-large': {
                        ...checkboxStyle('large'),
                    },
                    '&:hover': {
                        backgroundColor: `rgba(${PRIMARY_RGB}, 0.08)`,
                        borderRadius: '4px',
                    },
                    '&.Mui-checked, &.MuiCheckbox-indeterminate': {
                        color: COLORS.primary,
                        '&:hover': {
                            backgroundColor: `rgba(${PRIMARY_RGB}, 0.08)`,
                        },
                    },
                },
                colorPrimary: getColorStyle({ color: 'primary', theme }),
                colorSecondary: getColorStyle({ color: 'secondary', theme }),
                colorSuccess: getColorStyle({ color: 'success', theme }),
                colorWarning: getColorStyle({ color: 'warning', theme }),
                colorInfo: getColorStyle({ color: 'info', theme }),
                colorError: getColorStyle({ color: 'error', theme }),
            },
        },
    };
}
