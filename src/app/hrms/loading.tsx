import { CardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";

export default function HrmsLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="h-32 rounded-2xl bg-slate-200/70 animate-pulse dark:bg-[#172338] motion-reduce:animate-none" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <TableSkeleton rows={6} columns={5} />
    </div>
  );
}
