// material-ui
import { Theme } from '@mui/material/styles';
import { TableCellProps } from '@mui/material/TableCell';

// ==============================|| OVERRIDES - TABLE CELL ||============================== //

export default function TableCell(theme: Theme) {
    const commonCell = {
        fontSize: '0.75rem',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        '&:not(:last-of-type)': {
            backgroundImage: `linear-gradient(${theme.vars.palette.divider}, ${theme.vars.palette.divider})`,
            backgroundRepeat: 'no-repeat',
            /* 1px wide, shorter than full height, vertically centered */
            backgroundSize: '1px 55%',
            backgroundPosition: 'right center',
        },
    };

    return {
        MuiTableCell: {
            styleOverrides: {
                root: ({ ownerState }: { ownerState: TableCellProps }) => {
                    const baseStyle = {
                        fontSize: '0.875rem',
                        padding: 12,
                        borderColor: theme.vars.palette.divider,
                        '@media (max-width: 830px)': {
                            padding: '8px 10px',
                            fontSize: '0.8125rem',
                        },
                    };

                    const align = ownerState.align;

                    if (align === 'right') {
                        return {
                            ...baseStyle,
                            justifyContent: 'flex-end',
                            textAlign: 'right',
                            '& > *': {
                                justifyContent: 'flex-end',
                                margin: '0 0 0 auto',
                            },
                            '& .MuiOutlinedInput-input': {
                                textAlign: 'right',
                            },
                        };
                    }

                    if (align === 'center') {
                        return {
                            ...baseStyle,
                            justifyContent: 'center',
                            textAlign: 'center',
                            '& > *': {
                                justifyContent: 'center',
                                margin: '0 auto',
                            },
                        };
                    }

                    return baseStyle;
                },
                sizeSmall: { padding: 8 },
                head: {
                    fontWeight: 700,
                    ...commonCell,
                    '@media (max-width: 830px)': {
                        fontSize: '0.68rem',
                        padding: '8px 10px',
                    },
                },
                footer: { ...commonCell },
            },
        },
    };
}
