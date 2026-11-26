"use client";

import Link from "next/link";
import { MapPin, Briefcase, Banknote, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Job } from "@/types/jobs.types";

/* ─── Types ─────────────────────────────────────────────── */

export interface JobCardAction {
  label: string;
  icon?: React.ReactNode;
  variant?: "default" | "outline" | "destructive" | "ghost" | "secondary";
  onClick: () => void;
  isLoading?: boolean;
  loadingLabel?: string;
}

interface EmployerJobCardProps {
  job: Job;
  actions: JobCardAction[];
  statusBadge?: React.ReactNode;
}

/* ─── Helpers ────────────────────────────────────────────── */

const CURRENCY_SYMBOL: Record<string, string> = {
  NPR: "रु",
  USD: "$",
};

function formatSalary(job: Job): string {
  const sym = CURRENCY_SYMBOL[job.salary.currency] ?? job.salary.currency;
  const min = job.salary.min.toLocaleString();
  const max = job.salary.max.toLocaleString();
  return `${sym} ${min} – ${max} / ${job.salary.period}`;
}

const JOB_TYPE_COLOR: Record<string, string> = {
  "Full-time": "bg-violet-100 text-violet-700 border-violet-200",
  "Part-time": "bg-blue-100 text-blue-700 border-blue-200",
  Internship: "bg-amber-100 text-amber-700 border-amber-200",
  Freelance: "bg-teal-100 text-teal-700 border-teal-200",
  Contract: "bg-orange-100 text-orange-700 border-orange-200",
};

/* ─── Skeleton ───────────────────────────────────────────── */

export function EmployerJobCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-9 w-28 rounded-xl" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
  );
}

/* ─── Card ───────────────────────────────────────────────── */

export function EmployerJobCard({ job, actions, statusBadge }: EmployerJobCardProps) {
  const typeColor =
    JOB_TYPE_COLOR[job.type] ?? "bg-slate-100 text-slate-600 border-slate-200";

  return (
    <article className="group relative rounded-2xl border border-border/60 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">

      {/* Top row */}
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Briefcase className="h-5 w-5" />
        </div>

        {/* Title + meta */}
        <div className="min-w-0 flex-1">
          <Link
            href={`/dashboard/posted-jobs/${job._id}`}
            className="group/title block focus:outline-hidden"
          >
            <h3 className="truncate text-base font-semibold text-foreground leading-snug transition-colors group-hover/title:text-primary">
              {job.title}
            </h3>
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {job.location}
            </span>
            <span className="flex items-center gap-1">
              <Banknote className="h-3.5 w-3.5 shrink-0" />
              {formatSalary(job)}
            </span>
          </div>
        </div>

        {/* Badges — right side */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${typeColor}`}
          >
            {job.type}
          </span>
          {statusBadge}
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 h-px bg-border/50" />

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {actions.map((action, i) => (
          <Button
            key={i}
            size="sm"
            variant={action.variant ?? "outline"}
            onClick={action.onClick}
            disabled={action.isLoading}
            className="rounded-xl gap-1.5 text-xs font-medium"
          >
            {action.isLoading ? (
              <>
                <Clock className="h-3.5 w-3.5 animate-spin" />
                {action.loadingLabel ?? action.label}
              </>
            ) : (
              <>
                {action.icon}
                {action.label}
              </>
            )}
          </Button>
        ))}
      </div>
    </article>
  );
}
