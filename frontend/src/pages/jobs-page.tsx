import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell } from "../components/layout/app-shell";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { getJobs, uploadJob } from "../lib/jobs-api";

/**
 * Authenticated job console:
 * - submit file uploads
 * - poll user jobs every 3s
 * - show status/retry/error evolution from backend worker pipeline
 */
export function JobsPage() {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);

  const jobsQuery = useQuery({
    queryKey: ["jobs"],
    queryFn: getJobs,
    refetchInterval: 3000,
  });

  console.log(jobsQuery.data);

  const uploadMutation = useMutation({
    mutationFn: uploadJob,
    onSuccess: async () => {
      setFile(null);
      await queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Upload Job</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
              onSubmit={(event) => {
                event.preventDefault();
                if (!file) {
                  return;
                }
                uploadMutation.mutate(file);
              }}
            >
              <input
                className="block w-full text-sm"
                type="file"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                }}
              />
              <Button type="submit" disabled={!file || uploadMutation.isPending}>
                {uploadMutation.isPending ? "Uploading..." : "Upload"}
              </Button>
            </form>
            {uploadMutation.isError ? (
              <p className="mt-2 text-sm text-red-600">Upload failed. Please try again.</p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            {jobsQuery.isLoading ? <p>Loading jobs...</p> : null}
            {jobsQuery.isError ? <p className="text-red-600">Failed to load jobs.</p> : null}
            {!jobsQuery.isLoading && jobsQuery.data?.length === 0 ? (
              <p className="text-slate-600">No jobs yet.</p>
            ) : null}
            <ul className="space-y-2">
              {jobsQuery.data?.map((job) => (
                <li key={job.id} className="rounded-md border border-slate-200 p-3 text-sm">
                  <p>
                    <span className="font-medium">File:</span> {job.originalFilename}
                  </p>
                  <p>
                    <span className="font-medium">Status:</span> {job.status}
                  </p>
                  <p>
                    <span className="font-medium">Attempts:</span> {job.attempts}/{job.maxAttempts}
                  </p>
                  {job.lastError ? (
                    <p className="text-red-600">
                      <span className="font-medium">Error:</span> {job.lastError}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
