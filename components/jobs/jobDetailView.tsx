"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  BriefcaseBusiness,
  Building2,
  MapPin,
  XCircle,
  Send,
  AlertTriangle,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/landing/container";
import { Job } from "@/types/jobs.types";
import { JobApplyButton } from "@/components/jobs/jobApplyButton";
import { JobApplicantsBar } from "@/components/dashboard/jobApplicantsBar";
import { updateJobStatus } from "@/services/jobs.services";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function companyLabel(postedBy: Job["postedBy"]) {
  if (postedBy && typeof postedBy === "object") {
    const employer = postedBy as {
      name?: string;
      profile?: { companyName?: string };
    };
    return employer.profile?.companyName || employer.name || "Verified Employer";
  }
  return postedBy || "Verified Employer";
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "JB"
  );
}

function salaryRange(job: Job) {
  const symbol = job.salary?.currency === "USD" ? "$" : "NPR ";
  const period = job.salary?.period ? ` / ${job.salary.period}` : "";
  if (job.salary?.min && job.salary?.max) {
    return `${symbol}${job.salary.min.toLocaleString()} – ${job.salary.max.toLocaleString()}${period}`;
  }
  return "Competitive salary";
}

const statusClass: Record<Job["status"], string> = {
  Open: "border-tertiary/20 bg-tertiary-soft text-tertiary",
  Closed: "border-border bg-muted text-muted-foreground",
  Draft: "border-warning/30 bg-warning-soft text-warning-text",
};

export interface JobDetailViewProps {
  job: Job;
  /**
   * Only true when an employer is managing their OWN job in /dashboard/posted-jobs/[jobId].
   * NEVER true for Explore Jobs (browsing other employers' jobs).
   */
  isEmployerManageView?: boolean;
  /**
   * Whether the user can apply for this job (true for candidates, false for employers browsing).
   * Defaults to true if isEmployerManageView is false.
   */
  canApply?: boolean;
  backHref?: string;
  backLabel?: string;
}

export function JobDetailView({
  job: initialJob,
  isEmployerManageView = false,
  canApply = true,
  backHref,
  backLabel,
}: JobDetailViewProps) {
  const [job, setJob] = useState<Job>(initialJob);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  const company = companyLabel(job.postedBy);
  const defaultBackHref = isEmployerManageView ? "/dashboard/posted-jobs" : "/jobs";
  const defaultBackLabel = isEmployerManageView ? "Back to posted jobs" : "Back to jobs";

  /* ── Status Handlers for Employer Managing Own Job ── */
  const handleCloseJob = async () => {
    setIsCloseModalOpen(false);
    setIsUpdatingStatus(true);
    const toastId = toast.loading("Closing job…");
    try {
      await updateJobStatus(job._id, "Closed");
      setJob((prev) => ({ ...prev, status: "Closed" }));
      toast.success("Job closed successfully.", { id: toastId });
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to close job."
        : "Something went wrong.";
      toast.error(message, { id: toastId });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handlePublishJob = async () => {
    setIsUpdatingStatus(true);
    const toastId = toast.loading("Publishing job…");
    try {
      await updateJobStatus(job._id, "Open");
      setJob((prev) => ({ ...prev, status: "Open" }));
      toast.success("Job published successfully!", { id: toastId });
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? "Failed to publish job."
        : "Something went wrong.";
      toast.error(message, { id: toastId });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="bg-background py-6 md:py-10">
      <Container>
        <Link
          href={backHref ?? defaultBackHref}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          {backLabel ?? defaultBackLabel}
        </Link>

        {/* ── View Applicants Bar (ONLY shown when employer is managing their OWN job) ── */}
        {isEmployerManageView && (
          <JobApplicantsBar
            jobId={job._id}
            jobTitle={job.title}
          />
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.85fr)]">
          {/* Main Job Article */}
          <article className="rounded-2xl border border-border/80 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] md:p-8">
            <div className="flex items-start gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-sm font-bold text-primary">
                {initials(company)}
              </div>
              <div className="min-w-0">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral md:text-3xl">
                  {job.title}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Building2 className="size-4 shrink-0 text-text-subtle" />
                  <span className="truncate font-medium">{company}</span>
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Badge className="rounded-full border border-primary-light/40 bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                <BriefcaseBusiness className="size-3" />
                {job.type}
              </Badge>
              <Badge
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass[job.status]}`}
              >
                {job.status}
              </Badge>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                <MapPin className="size-3.5 text-muted-foreground" />
                {job.location}
              </span>
            </div>

            <div className="mt-8 border-t border-border/70 pt-6">
              <h2 className="text-sm font-semibold tracking-wide text-neutral uppercase">
                About this role
              </h2>
              <p className="mt-3 text-sm leading-7 whitespace-pre-wrap text-text-secondary">
                {job.description}
              </p>
            </div>
          </article>

          {/* Right Rail Sidebar */}
          <aside className="rounded-2xl border border-border/80 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Compensation
            </p>
            <div className="mt-3 flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-soft text-tertiary">
                <Banknote className="size-5" />
              </div>
              <div>
                <p className="text-lg font-bold text-neutral">{salaryRange(job)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {job.salary?.currency ?? "NPR"} · {job.salary?.period || "monthly"}
                </p>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t border-border/70 pt-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Employment</dt>
                <dd className="font-medium text-neutral">{job.type}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Location</dt>
                <dd className="max-w-[60%] truncate text-right font-medium text-neutral">
                  {job.location}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-medium text-neutral">{job.status}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-border/70 pt-5">
              {isEmployerManageView ? (
                /* Employer Action Controls (ONLY for their own posted job) */
                <div className="flex flex-col gap-3">
                  <div className="rounded-xl bg-primary/5 p-3 text-xs text-primary">
                    <span className="font-semibold">Manage Listing:</span> You are managing your
                    job post.
                  </div>

                  {job.status === "Open" && (
                    <Button
                      variant="outline"
                      onClick={() => setIsCloseModalOpen(true)}
                      disabled={isUpdatingStatus}
                      className="w-full gap-2 rounded-xl border-amber-300 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                    >
                      <XCircle className="h-4 w-4" />
                      Close Job
                    </Button>
                  )}

                  {job.status === "Draft" && (
                    <Button
                      onClick={handlePublishJob}
                      disabled={isUpdatingStatus}
                      className="w-full gap-2 rounded-xl bg-primary text-white hover:bg-primary-hover"
                    >
                      <Send className="h-4 w-4" />
                      Publish Job
                    </Button>
                  )}

                  {job.status === "Closed" && (
                    <div className="text-center text-xs font-medium text-muted-foreground">
                      This job listing is currently Closed.
                    </div>
                  )}
                </div>
              ) : canApply ? (
                /* Candidate Apply Button */
                <JobApplyButton jobId={job._id} status={job.status} />
              ) : (
                /* Employer browsing Explore Jobs — no apply button, no leak */
                <div className="flex items-start gap-2 rounded-xl bg-surface-muted p-3 text-xs text-muted-foreground">
                  <Info className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
                  <span>You are browsing this listing as an employer. Application controls are enabled for candidates.</span>
                </div>
              )}
            </div>
          </aside>
        </div>
      </Container>

      {/* ── Confirm Close Dialog for Employer Managing Own Job ── */}
      {isEmployerManageView && (
        <Dialog open={isCloseModalOpen} onOpenChange={setIsCloseModalOpen}>
          <DialogContent className="max-w-sm rounded-2xl">
            <DialogHeader>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <DialogTitle>Close this job?</DialogTitle>
              <DialogDescription>
                <span className="font-medium text-foreground">&ldquo;{job.title}&rdquo;</span> will
                be marked as closed and candidates will no longer be able to submit applications.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-2 flex gap-2 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={() => setIsCloseModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-white border-0"
                onClick={handleCloseJob}
              >
                Yes, Close Job
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
