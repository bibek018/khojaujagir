"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Compass,
  FileCheck2,
  Building2,
  MapPin,
  Banknote,
  ArrowRight,
  Sparkles,
  Clock,
  UserCheck,
} from "lucide-react";
import { User, CandidateProfile } from "@/types/auth.types";
import { Job } from "@/types/jobs.types";
import { NoOfLiveJobs, findLiveJobs } from "@/services/jobs.services";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface CandidateOverviewProps {
  user: User | null;
}

export function CandidateOverview({ user }: CandidateOverviewProps) {
  const [liveJobsCount, setLiveJobsCount] = useState<number>(0);
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const candidateProfile = user?.profile as CandidateProfile | undefined;
  const skillsCount = candidateProfile?.skills?.length || 0;
  const hasResume = Boolean(candidateProfile?.resumeUrl);
  const profilePercent = Math.min(
    100,
    (hasResume ? 40 : 0) +
      (skillsCount > 0 ? 30 : 0) +
      (user?.phone_no ? 15 : 0) +
      (user?.avatarUrl ? 15 : 0) || 50
  );

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const [count, jobsRes] = await Promise.allSettled([
          NoOfLiveJobs(),
          findLiveJobs({ limit: 4 }),
        ]);

        if (count.status === "fulfilled") {
          setLiveJobsCount(count.value);
        }
        if (jobsRes.status === "fulfilled" && jobsRes.value?.jobs) {
          setFeaturedJobs(jobsRes.value.jobs);
        }
      } catch (err) {
        console.error("Failed to load candidate overview:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="flex w-full flex-col gap-6 pb-12">
      {/* ── Welcome Banner ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary via-primary-hover to-indigo-800 p-6 md:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Candidate Portal</span>
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">
              Welcome back, {user?.name || "Candidate"}!
            </h1>
            <p className="text-xs md:text-sm text-indigo-100/90 leading-relaxed">
              Explore active job listings, apply directly from your dashboard, and connect with
              hiring employers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/dashboard/jobs">
              <Button className="gap-2 rounded-xl bg-white font-semibold text-primary hover:bg-white/95 shadow-xs">
                <Compass className="h-4 w-4 text-primary" />
                Explore All Jobs
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="pointer-events-none absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
        <div className="pointer-events-none absolute right-40 -top-20 h-48 w-48 rounded-full bg-indigo-400/10 blur-xl" />
      </div>

      {/* ── Real KPI Metric Cards (Only Real Data) ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: Available Live Jobs (Real count from API) */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Live Opportunities
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Compass className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-12" /> : liveJobsCount || featuredJobs.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Open listings in the marketplace</p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <Link
              href="/dashboard/jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>Explore open jobs</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Card 2: Profile Readiness (Real from Auth/Profile) */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Profile Readiness
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <UserCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {profilePercent}%
            </span>
            <span className="text-xs text-muted-foreground">completed</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {skillsCount > 0 ? `${skillsCount} skills on profile` : "Skills not yet added"}
          </p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <span className="text-xs text-muted-foreground">
              {hasResume ? "Resume attached" : "No resume uploaded"}
            </span>
          </div>
        </div>

        {/* Card 3: Featured Listings */}
        <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-xs transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Featured Roles
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-heading text-2xl font-bold text-foreground">
              {isLoading ? <Skeleton className="h-8 w-10" /> : featuredJobs.length}
            </span>
            <span className="text-xs text-muted-foreground">recent</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Ready for candidate application</p>
          <div className="mt-4 pt-3 border-t border-border/50">
            <Link
              href="/dashboard/jobs"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>View all openings</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Applications Tracker Placeholder (Clean, No Fake Data) ── */}
      <div className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-neutral">
                My Applications Tracker
              </h3>
              <p className="text-xs text-muted-foreground">
                Track status updates and responses for positions you have applied for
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
          Connect your candidate applications API here (e.g. GET /applications/v1/my-applications).
          Submitted applications and status tracking will populate here.
          ─────────────────────────────────────────────────────────────────
        */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-surface-subtle p-8 text-center my-3">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FileCheck2 className="h-6 w-6" />
          </div>
          <h4 className="font-heading text-sm font-bold text-neutral">
            Applications Tracker Ready
          </h4>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
            Once you apply to open positions or connect the candidate applications API, your submitted
            resumes, interview invitations, and application progress will appear here.
          </p>
          <Link href="/dashboard/jobs" className="mt-4">
            <Button size="sm" className="rounded-xl gap-2 text-xs">
              <Compass className="h-3.5 w-3.5" />
              Explore Openings to Apply
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Recent Live Opportunities (Real Jobs from API) ── */}
      <div className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-heading text-base font-bold text-neutral">
              Latest Live Openings
            </h3>
            <p className="text-xs text-muted-foreground">
              Jobs open for application. Click &ldquo;Read More&rdquo; to view full description and apply inside your dashboard.
            </p>
          </div>
          <Link href="/dashboard/jobs">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-primary">
              <span>Explore All</span>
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
        ) : featuredJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <Compass className="h-8 w-8 text-muted-foreground/60 mb-2" />
            <p className="text-sm font-semibold text-foreground">No jobs available right now</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">
              Check back soon for newly listed opportunities.
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border/60">
            {featuredJobs.map((job) => {
              const companyName =
                typeof job.postedBy === "object"
                  ? (job.postedBy as any)?.profile?.companyName ||
                    (job.postedBy as any)?.name ||
                    "Verified Employer"
                  : job.postedBy || "Verified Employer";

              const currencySymbol = job.salary?.currency === "USD" ? "$" : "NPR ";
              const salaryStr =
                job.salary?.min && job.salary?.max
                  ? `${currencySymbol}${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}`
                  : "Competitive";

              return (
                <div
                  key={job._id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/jobs/${job._id}`}
                        className="font-semibold text-sm text-foreground hover:text-primary transition-colors truncate"
                      >
                        {job.title}
                      </Link>
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-primary-soft text-primary border-primary-light/40"
                      >
                        {job.type}
                      </Badge>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1 font-medium text-foreground/80">
                        <Building2 className="h-3 w-3 text-muted-foreground" />
                        {companyName}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Banknote className="h-3 w-3" />
                        {salaryStr}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Active listing
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link href={`/dashboard/jobs/${job._id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 rounded-xl text-xs h-8 border-primary/30 text-primary hover:bg-primary hover:text-white"
                      >
                        <span>Read More</span>
                        <ArrowRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
