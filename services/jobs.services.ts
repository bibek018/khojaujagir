import api from "@/lib/app";
import {
  Job,
  JobsCountResponse,
  JobsResponse,
  JobDetailResponse,
  MyJobsResponse,
} from "../types/jobs.types";

export interface FindJobsParams {
  keyword?: string;
  location?: string;
  type?: string;
  page?: number;
  limit?: number;
}

export const NoOfLiveJobs = async (): Promise<number> => {
  const response = await api.get<JobsCountResponse>("/jobs/v1/jobs-count");
  return response.data.totalLiveJobs;
};

export const findLiveJobs = async (
  params?: FindJobsParams,
): Promise<JobsResponse> => {
  const response = await api.get<JobsResponse>("/jobs/v1", {
    params: params,
  });

  return response.data;
};

export const getJobDetailPublic = async (id: string): Promise<Job> => {
  const response = await api.get<JobDetailResponse>(`/jobs/v1/detail/${id}`);
  return response.data.job;
};

export const getMyPostedJobs = async (): Promise<Job[]> => {
  const response = await api.get<MyJobsResponse>("/jobs/v1/my-jobs");
  return response.data.jobs;
};

export const deleteJob = async (id: string): Promise<void> => {
  await api.delete(`/jobs/v1/${id}`);
};

export const updateJobStatus = async (
  id: string,
  status: "Open" | "Closed" | "Draft",
): Promise<Job> => {
  const response = await api.patch<JobDetailResponse>(
    `/jobs/v1/${id}/status`,
    { status },
  );
  return response.data.job;
};

