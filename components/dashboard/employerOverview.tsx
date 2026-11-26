"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  FileText,
  Users,
  PlusCircle,
  MapPin,
  Banknote,
  ArrowRight,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  BarChart3,
} from "lucide-react";
import { User, EmployerProfile } from "@/types/auth.types";
import { Job } from "@/types/jobs.types";
import { getMyPostedJobs } from "@/services/jobs.services";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface EmployerOverviewProps {
  user: User | null;
}

export function EmployerOverview({ user }: EmployerOverviewProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const employerProfile = user?.profile as EmployerProfile | undefined;
  const companyName = employerProfile?.companyName || user?.name || "Your Company";

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const myJobs = await getMyPostedJobs();
        setJobs(myJobs || []);
      } catch (err) {
        console.error("Failed to load employer jobs:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const openJobs = jobs.filter((j) => j.status === "Open");
  const draftJobs = jobs.filter((j) => j.status === "Draft");
  const closedJobs = jobs.filter((j) => j.status === "Closed");

  // Real job type distribution based only on real employer jobs
  const typeCounts = {
    "Full-time": jobs.filter((j) => j.type === "Full-time").length,
    "Part-time": jobs.filter((j) => j.type === "Part-time").length,
    Internship: jobs.filter((j) => j.type === "Internship").length,
    Freelance: jobs.filter((j) => j.type === "Freelance").length,
    Contract: jobs.filter((j) => j.type === "Contract").length,
  };

  const totalTypes = Object.values(typeCounts).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="flex w-full flex-col gap-6 pb-12">
      {/* ── Welcome Banner ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary via-primary-hover to-violet-800 p-6 md:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Employer Dashboard</span>
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
              Welcome back, {user?.name || "Partner"}!
            </h1>
            <p className="text-xs md:text-sm text-violet-100/90 leading-relaxed">
              Managing recruitment for <span className="font-semibold text-white">{companyName}</span>.
              Here is an overview of your active listings and posted jobs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/dashboard/post-job">
              <Button className="gap-2 rounded-xl bg-white font-semibold text-primary hover:bg-white/95 shadow-xs">
                <PlusCircle className="h-4 w-4 text-primary" />
                Post a Job
              </Button>
            </Link>
            <Link href="/dashboard/draft-jobs">
              <Button
                variant="outline"
                className="gap-2 rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <FileText className="h-4 w-4" />
                Drafts ({isLoading ? "…" : draftJobs.length})
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative background shapes */}
        <div className="pointer-events-none absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
        <div className="pointer-events-none absolute right-40 -top-20 h-48 w-48 rounded-full bg-violet-400/10 blur-xl" />
      </div>

      {/* ── Real KPI Metric Cards (Only Real Data) ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Active Live Jobs */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Live Jobs
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BriefcaseBusiness className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-12" /> : openJobs.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Currently published on portal</p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <Link
              href="/dashboard/posted-jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Manage live jobs</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Card 2: Saved Drafts */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Saved Drafts
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <FileText className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-12" /> : draftJobs.length}
            </span>
            <span className="text-xs text-muted-foreground">unlisted</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Saved but not yet published</p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <Link
              href="/dashboard/draft-jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Review drafts</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Card 3: Total Jobs Created */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Total Created
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-12" /> : jobs.length}
            </span>
            <span className="text-xs text-muted-foreground">total listings</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">All posted, draft, and closed jobs</p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <span className="text-xs text-muted-foreground">In your account</span>
          </div>
        </div>

        {/* Card 4: Closed Roles */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Closed Listings
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-10" /> : closedJobs.length}
            </span>
            <span className="text-xs text-muted-foreground">closed</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Roles filled or archived</p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <span className="text-xs text-muted-foreground">Archived posts</span>
          </div>
        </div>
      </div>

      {/* ── Applications Analytics Placeholder & Job Type Breakdown ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Applications Analytics Area (No Fake Data - Clean API Placeholder) */}
        <div className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-neutral">
                    Application Activity & Trends
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Candidate submissions across your active job postings
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="rounded-lg text-[11px] font-semibold text-muted-foreground">
                API Endpoint Area
              </Badge>
            </div>

            {/* 
              ─────────────────────────────────────────────────────────────────
              NOTE FOR BACKEND / API INTEGRATION:
              Connect your applications analytics API here (e.g. GET /applications/v1/analytics).
              Live applicant numbers and submission trends will be populated here.
              ─────────────────────────────────────────────────────────────────
            */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-surface-subtle p-8 text-center my-4">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Users className="h-6 w-6" />
              </div>
              <h4 className="font-heading text-sm font-bold text-neutral">
                Applications Analytics Ready
              </h4>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                Live candidate application stats, weekly volume, and applicant details will appear here once
                connected to your applications API endpoint.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
            <span>To view applicants for a specific job:</span>
            <Link
              href="/dashboard/posted-jobs"
              className="font-medium text-primary hover:underline flex items-center gap-1"
            >
              <span>Go to Posted Jobs</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Roles Distribution Breakdown (Calculated from Real Employer Jobs) */}
        <div className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-heading text-base font-bold text-neutral">
              Listings by Job Type
            </h3>
            <p className="text-xs text-muted-foreground">
              Breakdown across your created positions
            </p>

            <div className="mt-6 flex flex-col gap-4">
              {jobs.length === 0 && !isLoading ? (
                <div className="py-8 text-center text-xs text-muted-foreground">
                  No jobs created yet to calculate distribution.
                </div>
              ) : (
                Object.entries(typeCounts).map(([type, count]) => {
                  const pct = jobs.length > 0 ? Math.round((count / jobs.length) * 100) : 0;
                  return (
                    <div key={type} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{type}</span>
                        <span className="text-muted-foreground font-semibold">
                          {count} {count === 1 ? "job" : "jobs"} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-primary transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border/50">
            <Link href="/dashboard/post-job">
              <Button variant="outline" size="sm" className="w-full gap-2 rounded-xl text-xs">
                <PlusCircle className="h-3.5 w-3.5" />
                Add New Job Listing
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Recent Jobs Section (Real Jobs from API) ── */}
      <div className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-heading text-base font-bold text-neutral">
              Your Recent Job Listings
            </h3>
            <p className="text-xs text-muted-foreground">
              Review and manage your recently created listings
            </p>
          </div>
          <Link href="/dashboard/posted-jobs">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary">
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <BriefcaseBusiness className="h-8 w-8 text-muted-foreground/60 mb-2" />
            <p className="text-sm font-semibold text-foreground">No jobs posted yet</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">
              Get started by creating your first job posting to attract qualified candidates.
            </p>
            <Link href="/dashboard/post-job" className="mt-4">
              <Button size="sm" className="rounded-xl gap-2">
                <PlusCircle className="h-3.5 w-3.5" />
                Post a Job
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border/60">
            {jobs.slice(0, 4).map((job) => (
              <div
                key={job._id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/posted-jobs/${job._id}`}
                      className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                    >
                      {job.title}
                    </Link>
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        job.status === "Open"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : job.status === "Draft"
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {job.status}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Banknote className="h-3 w-3" />
                      {job.salary?.currency || "NPR"} {job.salary?.min?.toLocaleString()} - {job.salary?.max?.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {job.type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/posted-jobs/${job._id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 rounded-xl text-xs h-8"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Manage</span>
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
