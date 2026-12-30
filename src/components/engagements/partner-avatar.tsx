import { CandidateAvatar } from "@/components/candidates/candidate-avatar";
import { personFromName } from "@/lib/engagements";

type Props = { candidate: { firstName: string; lastName: string; files: { id: string }[] } | null; name: string; className?: string };

// A partner's photo, or initials when there is none or the partner is not in the database
export function PartnerAvatar({ candidate, name, className }: Props) {
  return <CandidateAvatar candidate={candidate ?? personFromName(name)} photoId={candidate?.files[0]?.id} className={className} />;
}
