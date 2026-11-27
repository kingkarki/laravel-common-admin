import MainCard from '@/components/MainCard';
import { useToast } from '@/contexts/ToastContext';
import DashboardLayout from '@/layout/Dashboard';
import { formatDisplayDate } from '@/utils/DateFormat';
import { router, usePage } from '@inertiajs/react';
import AddIcon from '@mui/icons-material/Add';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import {
    Box,
    Button,
    Chip,
    FormControl,
    IconButton,
    InputAdornment,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TableSortLabel,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import React, { useEffect, useState } from 'react';
import { COLORS } from 'themes/tokens';

interface AdminUser {
    id: number;
    email: string;
    admin_type: string;
    is_inactive: boolean;
    last_login: string | null;
    created_at: string;
    added_by?: {
        email: string;
    };
}

interface PageProps extends Record<string, any> {
    adminUsers: {
        data: AdminUser[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: {
        search: string;
        status: string;
    };
}

type HeadCell = { id: keyof AdminUser | 'actions'; label: string; numeric?: boolean };

const headCells: HeadCell[] = [
    { id: 'id', label: 'ID', numeric: true },
    { id: 'email', label: 'Email' },
    { id: 'is_inactive', label: 'Status' },
    { id: 'last_login', label: 'Last Login' },
    { id: 'created_at', label: 'Created At' },
];

const headerSx = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: { xs: 1, sm: 1.5 },
    flexWrap: 'nowrap',
    mb: 2,
    px: { xs: 1.25, sm: 2 },
    py: { xs: 0.75, sm: 1 },
    bgcolor: COLORS.background,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 2.5,
    '@media (max-width: 480px)': {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 1.25,
        p: 1.5,
    },
};

const headerIconSx = {
    width: { xs: 26, sm: 30 },
    height: { xs: 26, sm: 30 },
    '@media (max-width: 830px)': {
        width: 26,
        height: 26,
    },
    flexShrink: 0,
    borderRadius: 1.5,
    bgcolor: '#fff',
    border: `1px solid ${COLORS.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: COLORS.primary,
};

export default function Index() {
    const { adminUsers, filters } = usePage<PageProps>().props;
    const { showSuccess, showError } = useToast();

    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [order, setOrder] = useState<'asc' | 'desc'>('desc');
    const [orderBy, setOrderBy] = useState<keyof AdminUser | 'actions'>('id');
    const [editingStatus, setEditingStatus] = useState<number | null>(null);
    const [hasInteracted, setHasInteracted] = useState(false);

    const statusOptions = [
        { label: 'All', value: '' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
    ];

    // Sorting
    const handleRequestSort = (property: keyof AdminUser | 'actions') => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const comparator = (a: AdminUser, b: AdminUser) => {
        let aValue: any = a[orderBy as keyof AdminUser] ?? '';
        let bValue: any = b[orderBy as keyof AdminUser] ?? '';

        if (typeof aValue === 'string') aValue = aValue.toLowerCase();
        if (typeof bValue === 'string') bValue = bValue.toLowerCase();

        if (aValue < bValue) return order === 'asc' ? -1 : 1;
        if (aValue > bValue) return order === 'asc' ? 1 : -1;
        return 0;
    };

    const sortedAdminUsers = [...adminUsers.data].sort(comparator);

    // Search with debounce
    useEffect(() => {
        if (!hasInteracted) return;

        const delayDebounce = setTimeout(() => {
            router.get(
                '/admin-users',
                { search, status: statusFilter, page: 1, per_page: adminUsers.per_page },
                { preserveState: true, replace: true },
            );
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [search, statusFilter, hasInteracted]);

    // Search input
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
        setHasInteracted(true);
    };

    // Status filter
    const handleStatusFilterChange = (e: any) => {
        setStatusFilter(e.target.value);
        setHasInteracted(true);
    };

    // Pagination
    const handleChangePage = (event: unknown, newPage: number) => {
        setHasInteracted(true);
        router.get(
            '/admin-users',
            { search, status: statusFilter, page: newPage + 1, per_page: adminUsers.per_page },
            { preserveState: true, replace: true },
        );
    };

    // Delete
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this admin user?')) {
            router.delete(`/admin-users/${id}`, {
                preserveState: true,
                onSuccess: () => showSuccess('Admin user deleted successfully.'),
                onError: (errors) => showError(errors.admin ?? 'Delete failed'),
            });
        }
    };

    // Status toggle
    const handleStatusToggle = (id: number, currentStatus: boolean) => {
        router.patch(
            `/admin-users/${id}/status`,
            { is_inactive: !currentStatus },
            {
                onSuccess: () => showSuccess('Status updated successfully.'),
                onError: (errors) => showError(errors.is_inactive ?? 'Failed to update status'),
            },
        );
    };

    const getStatusColor = (isInactive: boolean) => (isInactive ? 'error' : 'success');

    return (
        <DashboardLayout>
            <MainCard>
                <Stack spacing={2}>
                    {/* Header */}
                    <Box sx={headerSx}>
                        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0, width: '100%' }}>
                            <Box sx={headerIconSx}>
                                <AdminPanelSettingsIcon sx={{ fontSize: { xs: 15, sm: 18 }, '@media (max-width: 830px)': { fontSize: 15 } }} />
                            </Box>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                <Typography
                                    variant="subtitle1"
                                    fontWeight={700}
                                    noWrap
                                    sx={{
                                        color: COLORS.textPrimary,
                                        lineHeight: 1.25,
                                        fontSize: { xs: '0.72rem', sm: '0.84rem' },
                                        '@media (max-width: 830px)': {
                                            fontSize: '0.72rem',
                                        },
                                    }}
                                >
                                    Admin Users
                                </Typography>
                                <Typography
                                    variant="caption"
                                    noWrap
                                    sx={{
                                        color: COLORS.textSecondary,
                                        display: 'block',
                                        fontSize: { xs: '0.62rem', sm: '0.72rem' },
                                        '@media (max-width: 830px)': {
                                            fontSize: '0.62rem',
                                        },
                                    }}
                                >
                                    Manage administrator accounts
                                </Typography>
                            </Box>
                        </Stack>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => router.visit('/admin-users/create')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                                px: { xs: 1, sm: 1.25, md: 2 },
                                height: { xs: 24, sm: 28, md: 36 },
                                minHeight: 'unset',
                                fontSize: { xs: '0.68rem', sm: '0.74rem', md: '0.85rem' },
                                '@media (max-width: 800px)': {
                                    height: 24,
                                    minHeight: 24,
                                    py: 0,
                                    px: 1.1,
                                    fontSize: '0.68rem',
                                    borderRadius: '8px',
                                },
                                '@media (max-width: 480px)': {
                                    width: '100%',
                                    height: 30,
                                    minHeight: 30,
                                    fontSize: '0.74rem',
                                },
                            }}
                        >
                            <AddIcon
                                sx={{
                                    width: { xs: 12, sm: 14, md: 18 },
                                    height: { xs: 12, sm: 14, md: 18 },
                                    mr: { xs: 0.4, sm: 0.5, md: 0.75 },
                                    '@media (max-width: 800px)': {
                                        width: 12,
                                        height: 12,
                                        mr: 0.4,
                                    },
                                    '@media (max-width: 480px)': {
                                        width: 14,
                                        height: 14,
                                        mr: 0.6,
                                    },
                                }}
                            />
                            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, '@media (max-width: 480px)': { display: 'inline' } }}>
                                Add New Admin
                            </Box>
                            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' }, '@media (max-width: 480px)': { display: 'none' } }}>
                                Add Admin
                            </Box>
                        </Button>
                    </Box>

                    {/* Search & Filter */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 1, sm: 1.5 },
                            bgcolor: '#ffffff',
                            border: `1px solid ${COLORS.border}`,
                            borderRadius: 2.5,
                        }}
                    >
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 1.5 }} alignItems={{ sm: 'center' }}>
                            <TextField
                                label="Search by email"
                                variant="outlined"
                                size="small"
                                sx={{
                                    flex: 1,
                                    maxWidth: 400,
                                    '& .MuiOutlinedInput-root': {
                                        height: 40,
                                        bgcolor: '#fff',
                                        '& fieldset': { borderColor: COLORS.border },
                                        '&:hover fieldset': { borderColor: COLORS.primary },
                                        '&.Mui-focused fieldset': { borderColor: COLORS.primary },
                                    },
                                }}
                                value={search}
                                onChange={handleSearchChange}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" sx={{ color: COLORS.textSecondary }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                            <FormControl size="small" sx={{ minWidth: 160 }}>
                                <Select
                                    value={statusFilter}
                                    onChange={handleStatusFilterChange}
                                    displayEmpty
                                    sx={{
                                        height: 40,
                                        bgcolor: '#fff',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.border },
                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.primary },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: COLORS.primary },
                                    }}
                                >
                                    {statusOptions.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Stack>
                    </Paper>

                    {/* Table */}
                    <TableContainer component={Paper} sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table sx={{ minWidth: 680, '& .MuiTableCell-root:first-of-type': { pl: 2 } }}>
                            <TableHead>
                                <TableRow>
                                    {headCells.map((headCell) => (
                                        <TableCell
                                            key={headCell.id}
                                            align="left"
                                            sortDirection={orderBy === headCell.id ? order : false}
                                            sx={{
                                                whiteSpace: 'nowrap',
                                                ...(headCell.id === 'id' ? { pl: 2 } : {}),
                                            }}
                                        >
                                            <TableSortLabel
                                                active={orderBy === headCell.id}
                                                direction={orderBy === headCell.id ? order : 'asc'}
                                                onClick={() => handleRequestSort(headCell.id)}
                                                sx={{ whiteSpace: 'nowrap' }}
                                            >
                                                {headCell.label}
                                                {orderBy === headCell.id ? (
                                                    <Box component="span" sx={visuallyHidden}>
                                                        {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                                                    </Box>
                                                ) : null}
                                            </TableSortLabel>
                                        </TableCell>
                                    ))}
                                    <TableCell align="center" sx={{ whiteSpace: 'nowrap' }}>
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {sortedAdminUsers.map((admin) => {
                                    return (
                                        <TableRow
                                            key={admin.id}
                                            hover
                                            onClick={() => router.visit(`/admin-users/${admin.id}/edit`)}
                                            sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                                        >
                                            <TableCell align="left" sx={{ pl: 2 }}>
                                                {admin.id}
                                            </TableCell>
                                            <TableCell>{admin.email}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={admin.is_inactive ? 'Inactive' : 'Active'}
                                                    color={getStatusColor(admin.is_inactive)}
                                                    size="small"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleStatusToggle(admin.id, admin.is_inactive);
                                                    }}
                                                    sx={{ cursor: 'pointer' }}
                                                />
                                            </TableCell>
                                            <TableCell>{formatDisplayDate(admin.last_login)}</TableCell>
                                            <TableCell>{formatDisplayDate(admin.created_at)}</TableCell>
                                            <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                                                <Stack direction="row" justifyContent="center" spacing={1}>
                                                    <Tooltip title="Edit">
                                                        <IconButton
                                                            aria-label="Edit"
                                                            color="primary"
                                                            onClick={() => router.get(`/admin-users/${admin.id}/edit`)}
                                                        >
                                                            <EditOutlinedIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Delete">
                                                        <IconButton aria-label="Delete" color="error" onClick={() => handleDelete(admin.id)}>
                                                            <DeleteOutlineIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Pagination */}
                    <Stack alignItems="center" sx={{ mt: 2 }}>
                        <TablePagination
                            component="div"
                            count={adminUsers.total}
                            page={adminUsers.current_page - 1}
                            onPageChange={handleChangePage}
                            rowsPerPage={adminUsers.per_page}
                            rowsPerPageOptions={[]}
                        />
                    </Stack>
                </Stack>
            </MainCard>
        </DashboardLayout>
    );
}
