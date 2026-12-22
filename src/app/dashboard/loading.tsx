import { CardSkeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#F5F7FB] p-6 lg:p-10 dark:bg-[#0B1220]" aria-busy="true">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-32 rounded-2xl bg-slate-200/80 animate-pulse dark:bg-[#172338] motion-reduce:animate-none" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    </div>
  );
}
