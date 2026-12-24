-- CreateEnum
CREATE TYPE "TripAnswerValue" AS ENUM ('going', 'maybe', 'no');

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "coverImage" TEXT,
ALTER COLUMN "startDate" DROP NOT NULL,
ALTER COLUMN "endDate" DROP NOT NULL;

-- CreateTable
CREATE TABLE "TripAnswer" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "userId" TEXT,
    "tempName" TEXT,
    "answer" "TripAnswerValue" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripIdea" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "title" VARCHAR(80) NOT NULL,
    "createdById" TEXT,
    "tempName" TEXT,
    "activityId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripIdea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripIdeaVote" (
    "id" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripIdeaVote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TripAnswer_userId_idx" ON "TripAnswer"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TripAnswer_tripId_userId_key" ON "TripAnswer"("tripId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "TripIdea_activityId_key" ON "TripIdea"("activityId");

-- CreateIndex
CREATE INDEX "TripIdea_tripId_createdAt_idx" ON "TripIdea"("tripId", "createdAt");

-- CreateIndex
CREATE INDEX "TripIdea_createdById_idx" ON "TripIdea"("createdById");

-- CreateIndex
CREATE INDEX "TripIdeaVote_userId_idx" ON "TripIdeaVote"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TripIdeaVote_ideaId_userId_key" ON "TripIdeaVote"("ideaId", "userId");

-- AddForeignKey
ALTER TABLE "TripAnswer" ADD CONSTRAINT "TripAnswer_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripAnswer" ADD CONSTRAINT "TripAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripIdea" ADD CONSTRAINT "TripIdea_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripIdea" ADD CONSTRAINT "TripIdea_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripIdea" ADD CONSTRAINT "TripIdea_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripIdeaVote" ADD CONSTRAINT "TripIdeaVote_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "TripIdea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripIdeaVote" ADD CONSTRAINT "TripIdeaVote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- "Ongoing" now comes from the dates; a trip marked so by hand counts as locked in.
UPDATE "Trip" SET "status" = 'finalized' WHERE "status" = 'ongoing';

-- Prisma can't express these. Every existing row has both dates, so they pass.
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_dates_together" CHECK (("startDate" IS NULL) = ("endDate" IS NULL));
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_locked_has_dates" CHECK ("status" <> 'finalized' OR "startDate" IS NOT NULL);
