import { getJobDetailPublic } from "@/services/jobs.services";
import { JobDetailView } from "@/components/jobs/jobDetailView";
import axios from "axios";
import { JobClientErrorCard, JobServerErrorCard } from "@/components/jobs/jobErrorCards";
interface Props {
  params: Promise<{
    jobId: string;
  }>;
}

export default async function CardDetail({ params }: Props) {
  const { jobId } = await params;

  try {
    const job = await getJobDetailPublic(jobId);
    return <JobDetailView job={job} />;
  } catch (error) {
    console.error("Job Details Error:", error);

    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 503;
      const message = error.response?.data?.message;

      if (status >= 400 && status < 500) {
        return (
          <JobClientErrorCard
            status={status}
            message={message}
          />
        );
      }

      if (status >= 500) {
        return (
          <JobServerErrorCard
            status={status}
            message={message}
          />
        );
      }
    }

    return <JobServerErrorCard status={503} />;
  }
}
