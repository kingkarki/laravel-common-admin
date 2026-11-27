import { Head, usePage } from '@inertiajs/react';

// material-ui
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import DashboardLayout from 'layout/Dashboard';
import { COLORS } from 'themes/tokens';

export default function Dashboard() {
    const { name } = usePage<{ name: string }>().props;

    return (
        <DashboardLayout>
            <Head title="Dashboard" />
            <MainCard>
                <Typography variant="h4" gutterBottom sx={{ color: COLORS.textPrimary }}>
                    Welcome to {name}
                </Typography>
                <Typography sx={{ color: COLORS.textSecondary }}>Add your project&apos;s dashboard widgets here.</Typography>
            </MainCard>
        </DashboardLayout>
    );
}
