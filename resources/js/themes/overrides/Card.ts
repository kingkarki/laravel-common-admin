// ==============================|| OVERRIDES - CARD ||============================== //

export default function Card() {
    return {
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundColor: '#ffffff',
                    backgroundImage: 'none',
                    '& .MuiInputLabel-root': {
                        color: '#000000 !important',
                    },
                    '& .MuiInputLabel-root.MuiInputLabel-shrink': {
                        color: 'white !important', // White when focused/floating
                    },
                    // Card is always white, so force light-style inputs inside.
                    // Prevents white-on-white text in dark mode. Safe in light mode.
                    '& .MuiOutlinedInput-root': {
                        backgroundColor: '#fff',
                        color: '#1a1a1a',
                        '& input, & textarea': {
                            color: '#1a1a1a',
                            WebkitTextFillColor: '#1a1a1a',
                            '&::placeholder': { color: '#9e9e9e', WebkitTextFillColor: '#9e9e9e', opacity: 1 },
                        },
                        '& .MuiSelect-select': { color: '#1a1a1a' },
                    },
                    '& .MuiFormHelperText-root': { color: '#757575' },
                },
            },
        },
    };
}
