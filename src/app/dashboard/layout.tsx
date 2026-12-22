import AgencyLayout from '@/components/AgencyLayout';
import '../page.module.css';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AgencyLayout>{children}</AgencyLayout>;
}
