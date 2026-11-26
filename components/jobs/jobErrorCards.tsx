"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, ServerCrash, ArrowLeft, RefreshCw } from "lucide-react";

interface JobErrorProps {
  status?: number;
  message?: string;
}

// 4xx Client Error
export const JobClientErrorCard = ({
  status = 400,
  message,
}: JobErrorProps) => {
  return (
    <div className="flex w-full items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border-slate-200/80 bg-white shadow-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 ring-8 ring-amber-50/50">
            <AlertCircle className="h-7 w-7 text-amber-600" />
          </div>

          <span className="mb-3 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium tracking-wide text-slate-600">
            {status} · Invalid Request
          </span>

          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Unable to Display This Job
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            The link you followed may be broken or incomplete. This job posting
            might have expired or been removed.
          </p>

          <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-purple-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse Jobs
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Go Home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// 5xx Server Error
export const JobServerErrorCard = ({
  status = 500,
  message,
}: JobErrorProps) => {
  return (
    <div className="flex w-full items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border-slate-200/80 bg-white shadow-sm">
        <CardContent className="flex flex-col items-center p-8 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/50">
            <ServerCrash className="h-7 w-7 text-red-600" />
          </div>

          <span className="mb-3 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium tracking-wide text-slate-600">
            {status} · Server Error
          </span>

          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Something Went Wrong
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            {message ||
              "We ran into a temporary issue loading this job. Please refresh the page or check back in a moment."}
          </p>

          <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-purple-800"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>

            <Link
              href="/jobs"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Browse Jobs
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
