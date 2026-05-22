import { Navbar } from '@/components/layout/navbar';
import { DashSidebar } from '@/components/layout/dash-sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <div className="dash-grid">
        <DashSidebar />
        <section>{children}</section>
      </div>
    </>
  );
}
