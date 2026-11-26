"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";
import { Job } from "@/types/jobs.types";
import { getJobDetailPublic } from "@/services/jobs.services";
import { JobDetailView } from "@/components/jobs/jobDetailView";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";

function JobDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl py-6 md:py-10 space-y-6">
      <Skeleton className="h-6 w-36 rounded-md" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.85fr)]">
        <div className="rounded-2xl border border-border/70 bg-white p-6 space-y-4">
          <div className="flex gap-4">
            <Skeleton className="h-14 w-14 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
          <div className="space-y-3 pt-6 border-t border-border/70">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-white p-6 space-y-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-8 w-44" />
          <div className="space-y-3 pt-4 border-t border-border/70">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Skeleton className="h-10 w-full rounded-xl mt-6" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardJobDetailPage() {
  const params = useParams();
  const jobId = Array.isArray(params?.jobId) ? params.jobId[0] : (params?.jobId as string);
  const user = useAuthStore((state) => state.user);

  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchJob = async () => {
    if (!jobId) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getJobDetailPublic(jobId);
      setJob(data);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ||
          (err.request ? "Cannot reach server. Check your connection." : "Failed to load job details.")
        : "Failed to load job details.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [jobId]);

  if (isLoading) {
    return <JobDetailSkeleton />;
  }

  if (errorMessage || !job) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-white p-8 py-16 text-center my-8">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h3 className="font-heading text-lg font-bold text-foreground">
          Unable to Load Job
        </h3>
        <p className="mt-1.5 text-xs text-muted-foreground max-w-xs">
          {errorMessage || "The job posting you are looking for could not be found."}
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchJob}
            className="gap-2 rounded-xl"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
          <Link href="/dashboard/jobs">
            <Button size="sm" className="gap-2 rounded-xl">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Explore Jobs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <JobDetailView
      job={job}
      isEmployerManageView={false}
      canApply={user?.role === "candidate"}
      backHref="/dashboard/jobs"
      backLabel="Back to explore jobs"
    />
  );
}
