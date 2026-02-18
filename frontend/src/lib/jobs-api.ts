import { api } from './api';
import type { Job } from '../types/jobs';

export async function uploadJob(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Job>('/jobs/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return data;
}

export async function getJobs() {
  const { data } = await api.get<Job[]>('/jobs');
  return data;
}
