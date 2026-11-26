import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  BriefcaseBusiness,
  Building2,
  MapPin,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/landing/container";
import { Job } from "@/types/jobs.types";
import { JobApplyButton } from "@/components/jobs/jobApplyButton";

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

export function JobDetailView({ job }: { job: Job }) {
  const company = companyLabel(job.postedBy);

  return (
    <div className=" bg-background py-8 md:py-12">
      <Container>
        <Link
          href="/jobs"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to jobs
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.85fr)]">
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
              <Badge className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass[job.status]}`}>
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

            <div className="mt-6">
              <JobApplyButton jobId={job._id} status={job.status} />
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
