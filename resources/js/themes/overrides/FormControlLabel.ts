// ==============================|| OVERRIDES - FORM CONTROL LABEL ||============================== //

export default function FormControlLabel() {
    return {
        MuiFormControlLabel: {
            styleOverrides: {
                label: {
                    background: 'none !important',
                    backgroundColor: 'transparent !important',
                    color: '#000000 !important',
                    padding: 0,
                    marginLeft: 0,
                    borderRadius: 0,
                    fontWeight: 'inherit',
                    lineHeight: 'inherit',
                },
            },
        },
    };
}
