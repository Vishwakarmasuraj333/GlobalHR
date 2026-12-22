import { CardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F5F7FB] p-6 lg:p-10 space-y-6 dark:bg-[#0B1220]" aria-busy="true">
      <div className="h-14 w-64 rounded-xl bg-slate-200/80 animate-pulse dark:bg-[#172338] motion-reduce:animate-none" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <TableSkeleton rows={7} columns={5} />
    </div>
  );
}
