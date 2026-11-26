"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";
import { FileText, Trash2, Send, AlertTriangle, Eye } from "lucide-react";

import { Job } from "@/types/jobs.types";
import {
  getMyPostedJobs,
  deleteJob,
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

function EmptyDraftJobs() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/60 bg-white py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FileText className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-foreground">No drafts saved</h3>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Jobs you save as drafts will appear here. Head to{" "}
        <a href="/dashboard/post-job" className="text-primary underline underline-offset-2 hover:text-primary/80">
          Post a Job
        </a>{" "}
        and click &ldquo;Save as Draft&rdquo;.
      </p>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────── */

type ActionId = `publish:${string}` | `delete:${string}`;

export default function DraftJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeAction, setActiveAction] = useState<ActionId | null>(null);

  /* Dialog (delete confirm) */
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
  const [deleteJobTitle, setDeleteJobTitle] = useState<string>("");

  /* ── Fetch draft jobs ── */
  const fetchJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      const all = await getMyPostedJobs();
      setJobs(all.filter((j) => j.status === "Draft"));
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to load drafts."
        : "Something went wrong.";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  /* ── Publish ── */
  const handlePublish = async (job: Job) => {
    const actionId: ActionId = `publish:${job._id}`;
    setActiveAction(actionId);
    const toastId = toast.loading(`Publishing "${job.title}"…`);
    try {
      await updateJobStatus(job._id, "Open");
      toast.success("Job published successfully!", { id: toastId });
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to publish job."
        : "Something went wrong.";
      toast.error(message, { id: toastId });
    } finally {
      setActiveAction(null);
    }
  };

  /* ── Open delete confirm ── */
  const openDeleteConfirm = (job: Job) => {
    setDeleteJobId(job._id);
    setDeleteJobTitle(job.title);
  };

  /* ── Confirm delete ── */
  const handleDelete = async () => {
    if (!deleteJobId) return;
    const id = deleteJobId;
    const actionId: ActionId = `delete:${id}`;
    setDeleteJobId(null);
    setActiveAction(actionId);
    const toastId = toast.loading("Deleting draft…");
    try {
      await deleteJob(id);
      toast.success("Draft deleted.", { id: toastId });
      setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to delete draft."
        : "Something went wrong.";
      toast.error(message, { id: toastId });
    } finally {
      setActiveAction(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl pb-16">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">Draft Jobs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Jobs you've saved but not yet published. Preview details, publish when ready, or delete drafts you no longer need.
        </p>
      </div>

      {/* Stats strip */}
      {!isLoading && jobs.length > 0 && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <FileText className="h-4 w-4 text-amber-600" />
          <span className="text-sm font-medium text-amber-700">
            {jobs.length} saved {jobs.length === 1 ? "draft" : "drafts"}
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
        <EmptyDraftJobs />
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map((job) => (
            <EmployerJobCard
              key={job._id}
              job={job}
              statusBadge={
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
                  Draft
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
                  label: "Publish",
                  icon: <Send className="h-3.5 w-3.5" />,
                  variant: "default",
                  isLoading: activeAction === `publish:${job._id}`,
                  loadingLabel: "Publishing…",
                  onClick: () => handlePublish(job),
                },
                {
                  label: "Delete",
                  icon: <Trash2 className="h-3.5 w-3.5" />,
                  variant: "outline",
                  isLoading: activeAction === `delete:${job._id}`,
                  loadingLabel: "Deleting…",
                  onClick: () => openDeleteConfirm(job),
                },
              ]}
            />
          ))}
        </div>
      )}

      {/* Delete Confirm Dialog */}
      <Dialog
        open={!!deleteJobId}
        onOpenChange={(open) => !open && setDeleteJobId(null)}
      >
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <DialogTitle>Delete this draft?</DialogTitle>
            <DialogDescription>
              <span className="font-medium text-foreground">&ldquo;{deleteJobTitle}&rdquo;</span>{" "}
              will be permanently deleted. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 flex gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setDeleteJobId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1 rounded-xl"
              onClick={handleDelete}
            >
              Yes, Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
