import { getVoter } from "@/lib/auth";
import { getMode, listNominationsBy, listNominationsFor } from "@/lib/store";
import type { OwnNomination, ReceivedNomination } from "@/lib/shared";
import Board from "./Board";
import PickVoter from "./PickVoter";
import Received from "./Received";

// "Who are you?" (name + 4-digit code), then:
// - nominating: the nomination board, sent only the signed-in voter's own nominations;
// - reveal (switched on in /admin): the nominations the signed-in person received, and nobody else's.
export default async function Home() {
  const [voter, mode] = await Promise.all([getVoter(), getMode()]);
  if (!voter) return <PickVoter mode={mode} />;

  if (mode === "reveal") {
    const received: ReceivedNomination[] = (await listNominationsFor(voter.id)).map(
      ({ id, awardName, reason, voterId, voterName, createdAt }) => ({ id, awardName, reason, voterId, voterName, createdAt }),
    );
    return <Received key={voter.id} person={voter} nominations={received} />;
  }

  const mine: OwnNomination[] = (await listNominationsBy(voter.id)).map(
    ({ id, nomineeId, awardName, reason, createdAt }) => ({ id, nomineeId, awardName, reason, createdAt }),
  );
  return <Board key={voter.id} voter={voter} initialNominations={mine} />;
}
