// material-ui
import { Theme } from '@mui/material/styles';

// ==============================|| OVERRIDES - DATE/TIME PICKERS ||============================== //

export default function DateTimePickers(theme: Theme) {
    return {
        MuiPickersLayout: {
            styleOverrides: {
                root: {
                    ...theme.applyStyles('dark', {
                        color: '#FFFFFF',
                    }),
                },
            },
        },
        MuiMultiSectionDigitalClock: {
            styleOverrides: {
                root: {
                    ...theme.applyStyles('dark', {
                        color: '#FFFFFF',
                        '& .MuiMenuItem-root': {
                            color: '#FFFFFF',
                        },
                    }),
                },
            },
        },
        MuiPickersPopper: {
            styleOverrides: {
                paper: {
                    ...theme.applyStyles('dark', {
                        '& .MuiPickersLayout-root': {
                            color: '#FFFFFF',
                        },
                        '& .MuiPickersLayout-contentWrapper': {
                            color: '#FFFFFF',
                        },
                        '& .MuiList-root': {
                            color: '#FFFFFF',
                        },
                        '& .MuiMenuItem-root': {
                            color: '#FFFFFF',
                        },
                        '& .MuiMultiSectionDigitalClock-root': {
                            color: '#FFFFFF',
                        },
                        '& .MuiPickersCalendarHeader-label': {
                            color: '#FFFFFF',
                        },
                        '& .MuiDayCalendar-weekDayLabel': {
                            color: 'rgba(255, 255, 255, 0.7)',
                        },
                        '& .MuiPickersDay-root': {
                            color: '#FFFFFF',
                        },
                    }),
                },
            },
        },
    };
}
