"use client";
import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  Briefcase,
  MapPin,
  DollarSign,
  FileText,
  CheckCircle,
  AlertCircle,
  Save,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { JobCreateResponse, JobType } from "@/types/jobs.types";
import api from "@/lib/app";

/* ─────────────────────── Types ─────────────────────── */

type Currency = "NPR" | "USD";
type Period = "year" | "month" | "hour";
type JobStatus = "Open" | "Draft";

interface FormData {
  title: string;
  description: string;
  location: string;
  salary: {
    min: string;
    max: string;
    currency: Currency;
    period: Period;
  };
  type: JobType | "";
}

interface FormErrors {
  title?: string;
  description?: string;
  location?: string;
  "salary.min"?: string;
  "salary.max"?: string;
  "salary.currency"?: string;
  "salary.period"?: string;
  type?: string;
}

/* ─────────────────────── Constants ─────────────────────── */

const JOB_TYPES: { value: JobType; label: string }[] = [
  { value: "Full-time", label: "Full-time" },
  { value: "Part-time", label: "Part-time" },
  { value: "Internship", label: "Internship" },
  { value: "Freelance", label: "Freelance" },
  { value: "Contract", label: "Contract" },
];

const CURRENCIES: { value: Currency; label: string; symbol: string }[] = [
  { value: "NPR", label: "🇳🇵 NPR", symbol: "रु" },
  { value: "USD", label: "🇺🇸 USD", symbol: "$" },
];

const PERIODS: { value: Period; label: string }[] = [
  { value: "month", label: "Per Month" },
  { value: "year", label: "Per Year" },
  { value: "hour", label: "Per Hour" },
];

const INITIAL_FORM: FormData = {
  title: "",
  description: "",
  location: "",
  salary: {
    min: "",
    max: "",
    currency: "NPR",
    period: "month",
  },
  type: "",
};

/* ─────────────────────── Validation ─────────────────────── */

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.title.trim()) {
    errors.title = "Job title is required.";
  } else if (data.title.trim().length < 3) {
    errors.title = "Job title must be at least 3 characters.";
  } else if (data.title.trim().length > 100) {
    errors.title = "Job title must not exceed 100 characters.";
  }

  if (!data.description.trim()) {
    errors.description = "Job description is required.";
  } else if (data.description.trim().length < 50) {
    errors.description = "Job description must be at least 50 characters.";
  } else if (data.description.trim().length > 4000) {
    errors.description = "Job description must not exceed 4000 characters.";
  }

  if (!data.location.trim()) {
    errors.location = "Job location is required.";
  } else if (data.location.trim().length < 3) {
    errors.location = "Location must be at least 3 characters.";
  } else if (data.location.trim().length > 100) {
    errors.location = "Location must not exceed 100 characters.";
  }

  const minNum = Number(data.salary.min);
  const maxNum = Number(data.salary.max);

  if (!data.salary.min) {
    errors["salary.min"] = "Minimum salary is required.";
  } else if (isNaN(minNum) || minNum < 0) {
    errors["salary.min"] = "Minimum salary must be a non-negative number.";
  }

  if (!data.salary.max) {
    errors["salary.max"] = "Maximum salary is required.";
  } else if (isNaN(maxNum) || maxNum < 0) {
    errors["salary.max"] = "Maximum salary must be a non-negative number.";
  } else if (data.salary.min && !isNaN(minNum) && minNum > maxNum) {
    errors["salary.min"] = "Minimum salary cannot be greater than maximum salary.";
  }

  if (!data.type) {
    errors.type = "Please select a valid job type.";
  }

  return errors;
}

/* ─────────────────────── Field Components ─────────────────────── */

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      {message}
    </p>
  );
}

function FieldLabel({ htmlFor, children, required }: { htmlFor?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <Label htmlFor={htmlFor} className="mb-1.5 text-sm font-semibold text-foreground">
      {children}
      {required && <span className="ml-0.5 text-destructive">*</span>}
    </Label>
  );
}

/* ─────────────────────── Main Page ─────────────────────── */

export default function PostJobPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [descCount, setDescCount] = useState(0);

  /* ── Field update helpers ── */
  const updateField = (field: keyof Omit<FormData, "salary">, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const updateSalary = (field: keyof FormData["salary"], value: string) => {
    setForm((prev) => ({
      ...prev,
      salary: { ...prev.salary, [field]: value },
    }));
    const errorKey = `salary.${field}` as keyof FormErrors;
    if (errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: undefined }));
    }
  };

  /* ── Submit handler ── */
  const handleSubmit = async (status: JobStatus) => {
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Saving Job as draft")
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        salary: {
          min: Number(form.salary.min),
          max: Number(form.salary.max),
          currency: form.salary.currency,
          period: form.salary.period,
        },
        type: form.type,
        status,
      };

      // TODO: replace with actual API call
      // await api.post("/jobs/v1", payload);
      const response = await api.post<JobCreateResponse>("/jobs/v1", payload);
      console.log("Job response:", response);
      toast.success(response.data?.message, {
        id: toastId
      })
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ||
        (err.request
          ? "Cannot reach server. Check your connection."
          : "Something went wrong")
        : "Something went wrong";
      toast.error(message, { id: toastId });
      console.log(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currencySymbol = CURRENCIES.find((c) => c.value === form.salary.currency)?.symbol ?? "रु";

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl pb-16">

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-foreground">Post a Job</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill in the details below to publish or save a job listing.
        </p>
      </div>



      <div className="flex flex-col gap-6">

        {/* ── Section: Basic Info ── */}
        <section className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Job Details</h2>
              <p className="text-xs text-muted-foreground">Basic information about the position</p>
            </div>
          </div>

          <div className="flex flex-col gap-5">

            {/* Title */}
            <div>
              <FieldLabel htmlFor="job-title" required>Job Title</FieldLabel>
              <Input
                id="job-title"
                placeholder="e.g. Senior Frontend Developer"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className="h-10"
                aria-invalid={!!errors.title}
              />
              <FieldError message={errors.title} />
            </div>

            {/* Job Type */}
            <div>
              <FieldLabel required>Employment Type</FieldLabel>
              <Select
                value={form.type || null}
                onValueChange={(val: JobType | null) => {
                  if (val) {
                    updateField("type", val);
                  }
                }}
              >
                <SelectTrigger
                  className="h-10 w-full"
                  aria-invalid={!!errors.type}
                >
                  <SelectValue placeholder="Select employment type" />
                </SelectTrigger>
                <SelectContent>
                  {JOB_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errors.type} />
            </div>

            {/* Location */}
            <div>
              <FieldLabel htmlFor="job-location" required>Location</FieldLabel>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="job-location"
                  placeholder="e.g. Kathmandu, Nepal or Remote"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className="h-10 pl-9"
                  aria-invalid={!!errors.location}
                />
              </div>
              <FieldError message={errors.location} />
            </div>
          </div>
        </section>

        {/* ── Section: Description ── */}
        <section className="min-w-0 rounded-2xl border border-border/70 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Job Description</h2>
              <p className="text-xs text-muted-foreground">Describe the role, responsibilities, and requirements</p>
            </div>
          </div>

          <div className="w-full">
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel htmlFor="job-description" required>Description</FieldLabel>
              <span
                className={`text-xs ${descCount > 4000
                  ? "text-destructive"
                  : descCount > 1800
                    ? "text-amber-500"
                    : "text-muted-foreground"
                  }`}
              >
                {descCount} / 4000
              </span>
            </div>
            <Textarea
              id="job-description"
              placeholder="Describe the role in detail — responsibilities, requirements, what you're looking for in a candidate…"
              value={form.description}
              onChange={(e) => {
                updateField("description", e.target.value);
                setDescCount(e.target.value.length);
              }}
              className=" min-h-64 resize-none overflow-y-auto field-sizing-fixed"
              aria-invalid={!!errors.description}
            />
            {errors.description && <FieldError message={errors.description} />}
            {!errors.description && descCount < 50 && descCount > 0 && (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {50 - descCount} more characters needed
              </p>
            )}
          </div>
        </section>

        {/* ── Section: Salary ── */}
        <section className="rounded-2xl border border-border/70 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <DollarSign className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Salary</h2>
              <p className="text-xs text-muted-foreground">Set a competitive compensation range</p>
            </div>
          </div>

          {/* Currency + Period */}
          <div className="mb-5 grid grid-cols-2 gap-4">
            <div>
              <FieldLabel required>Currency</FieldLabel>
              <Select
                value={form.salary.currency}
                onValueChange={(val: Currency | null) => {
                  if (val) updateSalary("currency", val);
                }}
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <FieldLabel required>Pay Period</FieldLabel>
              <Select
                value={form.salary.period}
                onValueChange={(val: Period | null) => {
                  if (val) updateSalary("period", val);
                }}
              >
                <SelectTrigger className="h-10 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIODS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Min / Max */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="salary-min" required>Minimum</FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                  {currencySymbol}
                </span>
                <Input
                  id="salary-min"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.salary.min}
                  onChange={(e) => updateSalary("min", e.target.value)}
                  className="h-10 pl-8"
                  aria-invalid={!!errors["salary.min"]}
                />
              </div>
              <FieldError message={errors["salary.min"]} />
            </div>

            <div>
              <FieldLabel htmlFor="salary-max" required>Maximum</FieldLabel>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                  {currencySymbol}
                </span>
                <Input
                  id="salary-max"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.salary.max}
                  onChange={(e) => updateSalary("max", e.target.value)}
                  className="h-10 pl-8"
                  aria-invalid={!!errors["salary.max"]}
                />
              </div>
              <FieldError message={errors["salary.max"]} />
            </div>
          </div>

          {/* Salary preview */}
          {form.salary.min && form.salary.max && !errors["salary.min"] && !errors["salary.max"] && (
            <div className="mt-4 rounded-xl bg-primary/5 px-4 py-3 text-sm text-primary">
              <span className="font-semibold">
                {currencySymbol} {Number(form.salary.min).toLocaleString()} – {Number(form.salary.max).toLocaleString()}
              </span>{" "}
              <span className="text-muted-foreground">
                per {form.salary.period}
              </span>
            </div>
          )}
        </section>

        {/* ── Action Buttons ── */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            size="lg"
            onClick={() => handleSubmit("Draft")}
            disabled={isSubmitting}
            className="gap-2 rounded-xl"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? "Saving…" : "Save as Draft"}
          </Button>

          <Button
            size="lg"
            onClick={() => handleSubmit("Open")}
            disabled={isSubmitting}
            className="gap-2 rounded-xl shadow-sm"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? "Publishing…" : "Publish Job"}
          </Button>
        </div>

      </div>
    </div>
  );
}
