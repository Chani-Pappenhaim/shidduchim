-- Files stored before encryption are marked so the daily job can encrypt them
ALTER TABLE "CandidateFile" ADD COLUMN "encrypted" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "CandidateFile_encrypted_idx" ON "CandidateFile"("encrypted");
