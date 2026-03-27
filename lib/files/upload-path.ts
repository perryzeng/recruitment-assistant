import path from "node:path";

export function buildResumeUploadDir(uploadRoot: string, jobId: string): string {
  return path.join(uploadRoot, "jobs", jobId);
}

export function buildResumeFilePath(
  uploadRoot: string,
  jobId: string,
  resumeId: string,
  originalFileName: string,
): string {
  const extension = path.extname(originalFileName);

  return path.join(buildResumeUploadDir(uploadRoot, jobId), `${resumeId}${extension}`);
}
