import { PRIMARY_RGB } from 'themes/tokens';
// ==============================|| OVERRIDES - TABLE ROW ||============================== //

export default function TableRow() {
    return {
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:last-of-type': {
                        '& .MuiTableCell-root': {
                            borderBottom: 'none',
                        },
                    },
                    '& .MuiTableCell-root': {
                        '&:last-of-type': {
                            paddingRight: 24,
                        },
                        '&:first-of-type': {
                            paddingLeft: 24,
                        },
                    },
                    '&.Mui-selected': {
                        background: `linear-gradient(115deg, rgba(${PRIMARY_RGB}, 0.15) 4.94%, rgba(${PRIMARY_RGB}, 0.15) 95.11%)`,
                        '&:hover': {
                            background: `linear-gradient(115deg, rgba(${PRIMARY_RGB}, 0.25) 4.94%, rgba(${PRIMARY_RGB}, 0.25) 95.11%)`,
                        },
                    },
                },
            },
        },
    };
}
