"use client";

import { useAuthStore } from "@/stores/authStore";
import { EmployerOverview } from "@/components/dashboard/employerOverview";
import { CandidateOverview } from "@/components/dashboard/candidateOverview";
import { Skeleton } from "@/components/ui/skeleton";

function DashboardOverviewSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6 pb-12">
      {/* Banner Skeleton */}
      <Skeleton className="h-44 w-full rounded-3xl" />

      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-2xl" />
        ))}
      </div>

      {/* Analytics Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 w-full rounded-2xl lg:col-span-2" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>

      {/* Recent List Skeleton */}
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}

export default function DashboardOverviewPage() {
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  if (!isInitialized && !user) {
    return <DashboardOverviewSkeleton />;
  }

  if (user?.role === "employer") {
    return <EmployerOverview user={user} />;
  }

  return <CandidateOverview user={user} />;
}
