"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuthStore } from "@/stores/authStore";
import { Job } from "@/types/jobs.types";

export function JobApplyButton({
  jobId,
  status,
}: {
  jobId: string;
  status: Job["status"];
}) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const [signInOpen, setSignInOpen] = useState(false);

  if (!isInitialized) {
    return (
      <div className="h-11 animate-pulse rounded-xl bg-primary-soft" aria-hidden />
    );
  }

  const canApply = !user || user.role === "candidate";
  if (!canApply) return null;

  const isOpen = status === "Open";

  const handleApply = () => {
    if (!user) {
      setSignInOpen(true);
      return;
    }
    toast.info("Applications will open from this page soon.");
  };

  return (
    <>
      <Button
        type="button"
        disabled={!isOpen}
        onClick={handleApply}
        className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
      >
        {isOpen ? "Apply now" : "Applications closed"}
        {isOpen ? <ArrowRight className="size-4" /> : null}
      </Button>

      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mb-1 flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <LogIn className="size-5" />
            </div>
            <DialogTitle className="text-lg font-bold text-neutral">
              Please sign in to apply
            </DialogTitle>
            <DialogDescription className="leading-relaxed">
              You need to be signed in as a candidate before you can apply for this job.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={() => setSignInOpen(false)}
            >
              Not now
            </Button>
            <Button
              type="button"
              className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover"
              onClick={() => router.push(`/login?next=/jobs/${jobId}`)}
            >
              Sign in
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
