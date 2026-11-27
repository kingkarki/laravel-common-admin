// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - ICON BUTTON ||============================== //

export default function IconButton(theme: Theme) {
    return {
        MuiIconButton: {
            styleOverrides: {
                root: {
                    borderRadius: 4,
                    '&.MuiIconButton-loading': {
                        pointerEvents: 'none !important',
                        '& svg': {
                            width: 'inherit !important',
                            height: 'inherit !important',
                        },
                    },
                    // DatePicker calendar icon in popup - black color
                    '&.MuiPickersCalendarHeader-switchViewButton, &.MuiPickersArrowSwitcher-button': {
                        color: '#000000',
                        '& .MuiSvgIcon-root': {
                            color: '#000000',
                        },
                    },
                },
                colorPrimary: {
                    color: theme.palette.primary.main,
                    '&:hover': {
                        backgroundColor: theme.palette.primary.lighter,
                    },
                },
                colorError: {
                    color: theme.palette.error.main,
                    '&:hover': {
                        backgroundColor: theme.palette.error.lighter,
                    },
                },
                // DatePicker input icon button (calendar icon on the right side of input) - black color
                edgeEnd: {
                    '&:has(.MuiSvgIcon-root)': {
                        color: '#000000',
                        backgroundColor: 'transparent',
                        '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        },
                        '& .MuiSvgIcon-root': {
                            color: '#000000',
                        },
                    },
                },
                sizeLarge: {
                    width: theme.spacing(5.5),
                    height: theme.spacing(5.5),
                    fontSize: '1.25rem',
                },
                sizeMedium: {
                    width: theme.spacing(4.5),
                    height: theme.spacing(4.5),
                    fontSize: '1rem',
                },
                sizeSmall: {
                    width: theme.spacing(3.75),
                    height: theme.spacing(3.75),
                    fontSize: '0.75rem',
                },
            },
        },
    };
}
