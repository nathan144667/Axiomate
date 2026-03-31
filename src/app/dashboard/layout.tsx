import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] pt-16">
      <DashboardSidebar />
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        {children}
      </div>
    </div>
  );
}
