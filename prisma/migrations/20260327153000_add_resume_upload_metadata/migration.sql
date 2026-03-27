ALTER TABLE "Resume"
ADD COLUMN "uploadedById" TEXT,
ADD COLUMN "uploaderNote" TEXT;

ALTER TABLE "Resume"
ADD CONSTRAINT "Resume_uploadedById_fkey"
FOREIGN KEY ("uploadedById") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Resume_uploadedById_idx" ON "Resume"("uploadedById");
