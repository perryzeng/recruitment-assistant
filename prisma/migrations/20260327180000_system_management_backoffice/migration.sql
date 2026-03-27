CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');
CREATE TYPE "UserAuditAction" AS ENUM ('LOGIN', 'ENABLE', 'DISABLE', 'ROLE_CHANGED', 'PASSWORD_RESET');

ALTER TABLE "User"
ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN "lastLoginAt" TIMESTAMP(3);

CREATE TABLE "UserAuditLog" (
  "id" TEXT NOT NULL,
  "targetUserId" TEXT NOT NULL,
  "actorUserId" TEXT,
  "action" "UserAuditAction" NOT NULL,
  "detail" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "UserAuditLog_targetUserId_idx" ON "UserAuditLog"("targetUserId");
CREATE INDEX "UserAuditLog_actorUserId_idx" ON "UserAuditLog"("actorUserId");

ALTER TABLE "UserAuditLog"
ADD CONSTRAINT "UserAuditLog_targetUserId_fkey"
FOREIGN KEY ("targetUserId") REFERENCES "User"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserAuditLog"
ADD CONSTRAINT "UserAuditLog_actorUserId_fkey"
FOREIGN KEY ("actorUserId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
