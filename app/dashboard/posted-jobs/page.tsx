"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";
import { BriefcaseBusiness, XCircle, Eye } from "lucide-react";

import { Job } from "@/types/jobs.types";
import {
  getMyPostedJobs,
  updateJobStatus,
} from "@/services/jobs.services";
import {
  EmployerJobCard,
  EmployerJobCardSkeleton,
} from "@/components/dashboard/employer-job-card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/* ─── Empty State ────────────────────────────────────────── */

function EmptyPostedJobs() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-white py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <BriefcaseBusiness className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-foreground">No active jobs yet</h3>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Jobs you publish will appear here. Head to{" "}
        <a href="/dashboard/post-job" className="text-primary underline underline-offset-2 hover:text-primary/80">
          Post a Job
        </a>{" "}
        to get started.
      </p>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────── */

export default function PostedJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [closingId, setClosingId] = useState<string | null>(null);

  /* Dialog state */
  const [confirmJobId, setConfirmJobId] = useState<string | null>(null);
  const [confirmJobTitle, setConfirmJobTitle] = useState<string>("");

  /* ── Fetch employer's posted (Open) jobs ── */
  const fetchJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      const all = await getMyPostedJobs();
      setJobs(all.filter((j) => j.status === "Open"));
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to load jobs."
        : "Something went wrong.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  /* ── Open confirm dialog ── */
  const openConfirm = (job: Job) => {
    setConfirmJobId(job._id);
    setConfirmJobTitle(job.title);
  };

  /* ── Close (change status to Closed) ── */
  const handleClose = async () => {
    if (!confirmJobId) return;
    setClosingId(confirmJobId);
    setConfirmJobId(null);
    const toastId = toast.loading("Closing job…");
    try {
      await updateJobStatus(confirmJobId, "Closed");
      toast.success("Job closed successfully.", { id: toastId });
      setJobs((prev) => prev.filter((j) => j._id !== confirmJobId));
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to close job."
        : "Something went wrong.";
      toast.error(message, { id: toastId });
    } finally {
      setClosingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl pb-16">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">Posted Jobs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          All your currently live job listings. Review applications or close a job once you have enough applicants.
        </p>
      </div>

      {/* Stats strip */}
      {!isLoading && jobs.length > 0 && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
          <BriefcaseBusiness className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {jobs.length} active {jobs.length === 1 ? "job" : "jobs"}
          </span>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <EmployerJobCardSkeleton key={i} />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyPostedJobs />
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <EmployerJobCard
              key={job._id}
              job={job}
              statusBadge={
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              }
              actions={[
                {
                  label: "View Details",
                  icon: <Eye className="h-3.5 w-3.5" />,
                  variant: "outline",
                  onClick: () => router.push(`/dashboard/posted-jobs/${job._id}`),
                },
                {
                  label: "Close Job",
                  icon: <XCircle className="h-3.5 w-3.5" />,
                  variant: "outline",
                  isLoading: closingId === job._id,
                  loadingLabel: "Closing…",
                  onClick: () => openConfirm(job),
                },
              ]}
            />
          ))}
        </div>
      )}

      {/* Confirm Close Dialog */}
      <Dialog
        open={!!confirmJobId}
        onOpenChange={(open) => !open && setConfirmJobId(null)}
      >
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <XCircle className="h-5 w-5" />
            </div>
            <DialogTitle>Close this job?</DialogTitle>
            <DialogDescription>
              <span className="font-medium text-foreground">&ldquo;{confirmJobTitle}&rdquo;</span>{" "}
              will be marked as closed and will no longer be visible to new applicants. You can reopen it later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 flex gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setConfirmJobId(null)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white border-0"
              onClick={handleClose}
            >
              Yes, Close Job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
