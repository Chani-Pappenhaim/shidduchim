-- Several photos per candidate, one of them the main photo; until now each candidate had at most one
DROP INDEX "CandidateFile_candidateId_kind_key";
ALTER TABLE "CandidateFile" ADD COLUMN "isPrimary" BOOLEAN NOT NULL DEFAULT false;
UPDATE "CandidateFile" SET "isPrimary" = true WHERE "kind" = 'PHOTO';
CREATE INDEX "CandidateFile_candidateId_kind_isPrimary_idx" ON "CandidateFile"("candidateId", "kind", "isPrimary");
