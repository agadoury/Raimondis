"use client";

import { useEffect } from "react";
import { findColleague, type Colleague, type ReceivedNomination } from "@/lib/shared";
import { signOut } from "./actions";
import { useLang } from "./lang";
import { Avatar, Confetti } from "./ui";

type Props = {
  person: Colleague;
  /** Only the nominations this person received, loaded on the server. Nobody else's are ever sent. */
  nominations: ReceivedNomination[];
};

/** Reveal mode: who nominated the signed-in person, for which award, and why. */
export default function Received({ person, nominations }: Props) {
  const { t } = useLang();
  const r = t.reveal;

  // Signing in swaps the landing page for this one without a navigation: start at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <div className="wrap pt-10 sm:pt-14">
        <p className="eyebrow text-purple-pale">
          {t.edition} — {r.eyebrow}
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h1 className="font-serif text-6xl leading-[0.9] tracking-[-0.02em] sm:text-8xl">{t.hello(person.name)}</h1>
          <button type="button" onClick={() => signOut()} className="link eyebrow">
            {t.notYou}
          </button>
        </div>
        <h2 className="mt-8 font-serif text-4xl leading-none text-gold italic sm:text-5xl">{r.title(nominations.length)}</h2>
        <p className="mt-4 max-w-xl text-lg text-white/85">{nominations.length ? r.intro : r.empty}</p>

        <ul className="mt-10 border-b border-line empty:hidden">
          {nominations.map((n) => {
            const from = findColleague(n.voterId) ?? { id: n.voterId, name: n.voterName };
            return (
              <li
                key={n.id}
                className="grid gap-x-10 gap-y-3 border-t border-line py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-start"
              >
                <div>
                  <p className="font-serif text-2xl leading-tight break-words text-gold italic">{n.awardName}</p>
                  <p className="eyebrow mt-3 flex items-center gap-2.5">
                    <Avatar person={from} size="sm" />
                    {r.from(from.name)}
                  </p>
                </div>
                <p className="break-words whitespace-pre-wrap text-white/85">{n.reason}</p>
              </li>
            );
          })}
        </ul>
      </div>

      {nominations.length > 0 && <Confetti big={nominations.length >= 5} />}
    </>
  );
}
