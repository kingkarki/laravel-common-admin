import { GRADIENT, PRIMARY_RGB } from 'themes/tokens';
// material-ui
import { Theme } from '@mui/material/styles';

// project imports
import { withAlpha } from 'utils/colorUtils';
import getColors from 'utils/getColors';
import getShadow from 'utils/getShadow';

// types
import { ButtonVariantProps, ExtendedStyleProps } from '@/_types/extended';

// ==============================|| BUTTON - COLORS ||============================== //

interface ButtonStyleProps extends ExtendedStyleProps {
    variant: ButtonVariantProps;
}

function getColorStyle({ variant, color, theme }: ButtonStyleProps) {
    const colors = getColors(theme, color);
    const { lighter, main, dark, darker } = colors;
    const whiteText = '#ffffff';

    const buttonShadow = `${color}Button`;
    const shadows = getShadow(theme, buttonShadow);

    const commonShadow = {
        '&::after': {
            boxShadow: `0 0 5px 5px ${withAlpha(main, 0.9)}`,
        },
        '&:active::after': {
            boxShadow: `0 0 0 0 ${withAlpha(main, 0.9)}`,
        },
        '&:focus-visible': {
            outline: `2px solid ${dark}`,
            outlineOffset: 2,
        },
    };

    switch (variant) {
        case 'contained':
            const gradientStyle =
                color === 'primary'
                    ? {
                          background: GRADIENT.primary,
                          boxShadow: `0 4px 14px rgba(${PRIMARY_RGB}, 0.22)`,
                          '&:hover': {
                              background: GRADIENT.primaryHover,
                              boxShadow: `0 6px 18px rgba(${PRIMARY_RGB}, 0.28)`,
                          },
                      }
                    : {
                          '&:hover': {
                              backgroundColor: dark,
                          },
                      };

            return {
                ...gradientStyle,
                color: whiteText,
                ...commonShadow,
            };
        case 'shadow':
            const shadowGradientStyle =
                color === 'primary'
                    ? {
                          color: whiteText,
                          background: GRADIENT.primary,
                          boxShadow: shadows,
                          '&:hover': {
                              color: whiteText,
                              background: GRADIENT.primaryHover,
                          },
                      }
                    : {
                          color: whiteText,
                          backgroundColor: main,
                          boxShadow: shadows,
                          '&:hover': {
                              color: whiteText,
                              boxShadow: 'none',
                              backgroundColor: dark,
                          },
                      };

            return {
                ...shadowGradientStyle,
                ...commonShadow,
            };
        case 'outlined':
            return {
                color: whiteText,
                borderColor: main,
                '&:hover': {
                    color: whiteText,
                    backgroundColor: 'transparent',
                    borderColor: dark,
                },
                ...commonShadow,
            };
        case 'dashed':
            return {
                color: whiteText,
                borderColor: main,
                backgroundColor: lighter,
                '&:hover': {
                    color: whiteText,
                    borderColor: dark,
                },
                ...commonShadow,
            };
        case 'text':
        default:
            return {
                color: whiteText,
                '&:hover': {
                    color: whiteText,
                    backgroundColor: lighter,
                },
                ...commonShadow,
            };
    }
}

// ==============================|| OVERRIDES - BUTTON ||============================== //

export default function Button(theme: Theme) {
    const primaryDashed = getColorStyle({ variant: 'dashed', color: 'primary', theme });
    const primaryShadow = getColorStyle({ variant: 'shadow', color: 'primary', theme });

    const disabledStyle = {
        backgroundColor: theme.vars.palette.grey[200],
        '&:hover': {
            backgroundColor: theme.vars.palette.grey[200],
        },
    };
    const iconStyle = {
        '&>*:nth-of-type(1)': {
            fontSize: 'inherit',
        },
    };

    return {
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },
            styleOverrides: {
                root: {
                    color: '#ffffff',
                    fontWeight: 700,
                    borderRadius: '12px',
                    '&::after': {
                        content: '""',
                        display: 'block',
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        width: '100%',
                        height: '100%',
                        borderRadius: '12px',
                        opacity: 0,
                        transition: 'all 0.5s',
                    },

                    '&:active::after': {
                        position: 'absolute',
                        borderRadius: '12px',
                        left: 0,
                        top: 0,
                        opacity: 1,
                        transition: '0s',
                    },
                },
                contained: {
                    '&.Mui-disabled': {
                        ...disabledStyle,
                    },
                },
                outlined: {
                    '&.Mui-disabled': {
                        ...disabledStyle,
                        '&:hover': {
                            backgroundColor: theme.vars.palette.grey[200],
                            color: `${theme.vars.palette.grey[300]} !important`,
                            borderColor: 'inherit',
                        },
                    },
                },
                text: {
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    },
                },
                endIcon: {
                    ...iconStyle,
                },
                startIcon: {
                    ...iconStyle,
                },
                dashed: {
                    border: '1px dashed',
                    ...primaryDashed,
                    '&.MuiButton-dashedPrimary': getColorStyle({ variant: 'dashed', color: 'primary', theme }),
                    '&.MuiButton-dashedSecondary': getColorStyle({ variant: 'dashed', color: 'secondary', theme }),
                    '&.MuiButton-dashedError': getColorStyle({ variant: 'dashed', color: 'error', theme }),
                    '&.MuiButton-dashedSuccess': getColorStyle({ variant: 'dashed', color: 'success', theme }),
                    '&.MuiButton-dashedInfo': getColorStyle({ variant: 'dashed', color: 'info', theme }),
                    '&.MuiButton-dashedWarning': getColorStyle({ variant: 'dashed', color: 'warning', theme }),
                    '&.Mui-disabled': {
                        color: `${theme.vars.palette.grey[300]} !important`,
                        borderColor: `${theme.vars.palette.grey[400]} !important`,
                        backgroundColor: `${theme.vars.palette.grey[200]} !important`,
                    },
                },
                shadow: {
                    ...primaryShadow,
                    '&.MuiButton-shadowPrimary': getColorStyle({ variant: 'shadow', color: 'primary', theme }),
                    '&.MuiButton-shadowSecondary': getColorStyle({ variant: 'shadow', color: 'secondary', theme }),
                    '&.MuiButton-shadowError': getColorStyle({ variant: 'shadow', color: 'error', theme }),
                    '&.MuiButton-shadowSuccess': getColorStyle({ variant: 'shadow', color: 'success', theme }),
                    '&.MuiButton-shadowInfo': getColorStyle({ variant: 'shadow', color: 'info', theme }),
                    '&.MuiButton-shadowWarning': getColorStyle({ variant: 'shadow', color: 'warning', theme }),
                    '&.Mui-disabled': {
                        color: `${theme.vars.palette.grey[300]} !important`,
                        borderColor: `${theme.vars.palette.grey[400]} !important`,
                        backgroundColor: `${theme.vars.palette.grey[200]} !important`,
                    },
                },
                containedPrimary: getColorStyle({ variant: 'contained', color: 'primary', theme }),
                containedSecondary: getColorStyle({ variant: 'contained', color: 'secondary', theme }),
                containedError: getColorStyle({ variant: 'contained', color: 'error', theme }),
                containedSuccess: getColorStyle({ variant: 'contained', color: 'success', theme }),
                containedInfo: getColorStyle({ variant: 'contained', color: 'info', theme }),
                containedWarning: getColorStyle({ variant: 'contained', color: 'warning', theme }),
                outlinedPrimary: getColorStyle({ variant: 'outlined', color: 'primary', theme }),
                outlinedSecondary: getColorStyle({ variant: 'outlined', color: 'secondary', theme }),
                outlinedError: getColorStyle({ variant: 'outlined', color: 'error', theme }),
                outlinedSuccess: getColorStyle({ variant: 'outlined', color: 'success', theme }),
                outlinedInfo: getColorStyle({ variant: 'outlined', color: 'info', theme }),
                outlinedWarning: getColorStyle({ variant: 'outlined', color: 'warning', theme }),
                textPrimary: getColorStyle({ variant: 'text', color: 'primary', theme }),
                textSecondary: getColorStyle({ variant: 'text', color: 'secondary', theme }),
                textError: getColorStyle({ variant: 'text', color: 'error', theme }),
                textSuccess: getColorStyle({ variant: 'text', color: 'success', theme }),
                textInfo: getColorStyle({ variant: 'text', color: 'info', theme }),
                textWarning: getColorStyle({ variant: 'text', color: 'warning', theme }),
                sizeExtraSmall: {
                    minWidth: 56,
                    fontSize: '0.625rem',
                    padding: '2px 8px',
                },
                loading: {
                    pointerEvents: 'none !important',
                    '& svg': {
                        width: 'inherit',
                        height: 'inherit',
                    },
                    '&.MuiButton-loadingPositionCenter': {
                        color: 'transparent !important',
                    },
                },
            },
        },
    };
}
