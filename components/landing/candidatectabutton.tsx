"use client"
import { useAuthStore } from "@/stores/authStore";
import Link from "next/link";
import { MoveRight } from "lucide-react";
export const CandidateCTAButton = () => {
  const user = useAuthStore((state) => state.user);
  return (
    !user && (
      <Link
        className="mt-8 bg-primary/90 w-fit py-3 px-4 rounded-lg text-primary-foreground  flex flex-row items-center justify-center gap-2"
        href="/signup"
      >
        Create Candidate Profile <MoveRight className="text-xl" />
      </Link>
    )
  );
};
