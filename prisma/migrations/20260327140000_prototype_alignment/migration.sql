ALTER TABLE "Resume"
ADD COLUMN "aiPros" JSONB,
ADD COLUMN "aiCons" JSONB,
ADD COLUMN "assignedToId" TEXT,
ADD COLUMN "interviewerId" TEXT;

CREATE TYPE "InterviewQuestionCategory" AS ENUM ('TECHNICAL', 'MANAGEMENT', 'BEHAVIORAL', 'HR');
CREATE TYPE "AiInterviewStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'TERMINATED');
CREATE TYPE "InterviewRecommendation" AS ENUM ('PROCEED', 'HOLD', 'REJECT');

CREATE TABLE "InterviewQuestion" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "jobId" TEXT NOT NULL,
  "question" TEXT NOT NULL,
  "answer" TEXT,
  "category" "InterviewQuestionCategory" NOT NULL,
  "isResumeRelated" BOOLEAN NOT NULL DEFAULT false,
  "relatedResumeExcerpt" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InterviewQuestion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResumeNote" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "authorId" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "stage" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResumeNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AiInterview" (
  "id" TEXT NOT NULL,
  "resumeId" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "status" "AiInterviewStatus" NOT NULL DEFAULT 'PENDING',
  "startedAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "tabSwitchCount" INTEGER NOT NULL DEFAULT 0,
  "report" JSONB,
  "recommendation" "InterviewRecommendation",
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AiInterview_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AiInterview_token_key" ON "AiInterview"("token");

ALTER TABLE "Resume"
ADD CONSTRAINT "Resume_assignedToId_fkey"
FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Resume"
ADD CONSTRAINT "Resume_interviewerId_fkey"
FOREIGN KEY ("interviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "InterviewQuestion"
ADD CONSTRAINT "InterviewQuestion_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "InterviewQuestion"
ADD CONSTRAINT "InterviewQuestion_jobId_fkey"
FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResumeNote"
ADD CONSTRAINT "ResumeNote_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResumeNote"
ADD CONSTRAINT "ResumeNote_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AiInterview"
ADD CONSTRAINT "AiInterview_resumeId_fkey"
FOREIGN KEY ("resumeId") REFERENCES "Resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;
