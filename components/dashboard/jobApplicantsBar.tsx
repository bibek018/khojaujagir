"use client";

import { useState } from "react";
import {
  Users,
  Search,
  Filter,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

interface JobApplicantsBarProps {
  jobId: string;
  jobTitle: string;
  applicantCount?: number;
}

export function JobApplicantsBar({
  jobId,
  jobTitle,
  applicantCount = 0,
}: JobApplicantsBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "shortlisted" | "rejected">("all");

  return (
    <>
      {/* ── Applicants Highlight Bar ── */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary-subtle to-secondary/30 p-5 shadow-xs transition-all">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading text-base font-bold text-neutral">
                  Applicants Management
                </h3>
                <Badge
                  variant="secondary"
                  className="rounded-full border border-primary-light/40 bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary"
                >
                  {applicantCount} {applicantCount === 1 ? "Candidate" : "Candidates"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Review candidate resumes and applications received for this job posting.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:self-center">
            <Button
              onClick={() => setIsOpen(true)}
              className="gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary-hover"
            >
              <Users className="h-4 w-4" />
              <span>View Applicants</span>
            </Button>
          </div>
        </div>
      </div>

      {/* ── Slide-over Applicants Drawer ── */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent
          side="right"
          className="flex h-full w-full flex-col border-l border-border bg-white sm:max-w-lg md:max-w-xl"
        >
          <SheetHeader className="border-b border-border/70 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <SheetTitle className="font-heading text-lg font-bold text-neutral">
                  Applicants
                </SheetTitle>
                <SheetDescription className="truncate text-xs text-muted-foreground">
                  Applications for: <span className="font-medium text-foreground">{jobTitle}</span>
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {/* Filter & Search Bar */}
          <div className="flex flex-col gap-3 p-4 border-b border-border/50 bg-surface-subtle">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search candidate by name, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 rounded-xl pl-9 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {(["all", "pending", "shortlisted", "rejected"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`capitalize px-3 py-1.5 rounded-lg font-medium transition-all ${
                    activeTab === tab
                      ? "bg-primary text-white shadow-xs"
                      : "bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Content Area / Empty State */}
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            {/* 
              ───────────────────────────────────────────────────────────────────
              NOTE FOR BACKEND / API INTEGRATION:
              Plug your applicants fetching API here using `jobId`:
              e.g. GET /applications/v1/job/${jobId}
              ───────────────────────────────────────────────────────────────────
            */}
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Users className="h-8 w-8" />
            </div>
            <h4 className="font-heading text-base font-bold text-neutral">
              No applicants yet
            </h4>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Candidate applications submitted for this role will appear here. You will be able to
              review resumes, update candidate application statuses, and shortlist candidates.
            </p>
            <div className="mt-5 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3 text-xs text-primary">
              Job ID: <code className="font-mono font-medium">{jobId}</code>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
