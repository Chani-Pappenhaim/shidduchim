-- Exact address of a candidate, and how the birth date was given (an age alone is kept as an estimated date)
ALTER TABLE "Candidate" ADD COLUMN "address" TEXT;
ALTER TABLE "Candidate" ADD COLUMN "birthKind" TEXT NOT NULL DEFAULT 'DATE';
