// ==============================|| OVERRIDES - TABLE PAGINATION ||============================== //

export default function TablePagination() {
    return {
        MuiTablePagination: {
            styleOverrides: {
                root: {
                    color: '#000000', // Black text for pagination
                },
                selectLabel: {
                    fontSize: '0.875rem',
                    color: '#000000', // Black text for "Rows per page:"
                },
                displayedRows: {
                    fontSize: '0.875rem',
                    color: '#000000', // Black text for "1–6 of 6"
                },
                select: {
                    color: '#000000', // Black text for dropdown value
                },
            },
        },
    };
}
