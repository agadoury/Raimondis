"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COLLEAGUES, findColleague } from "@/lib/shared";
import { DEFAULT_CATEGORIES, LIMITS, type Category } from "@/lib/show";
import { adminSaveShow } from "../../../actions";
import { Avatar } from "../../../ui";

type Idea = { nomineeId: string; awardName: string; reason: string };
type Status = "saved" | "saving" | "unsaved" | "error";

const blank = (): Category => ({ name: "New category", tagline: "", nominees: [], winner: "", why: "" });

export default function Editor({ initial, usingDefaults, ideas }: { initial: Category[]; usingDefaults: boolean; ideas: Idea[] }) {
  const [categories, setCategories] = useState(initial);
  const [status, setStatus] = useState<Status>(usingDefaults ? "unsaved" : "saved");
  const [open, setOpen] = useState(0);
  const first = useRef(true);

  // Every change is saved on its own, a moment after you stop typing.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStatus("saving");
    const timer = setTimeout(async () => {
      const res = await adminSaveShow(categories).catch(() => ({ ok: false }));
      setStatus(res.ok ? "saved" : "error");
    }, 700);
    return () => clearTimeout(timer);
  }, [categories]);

  // Leaving while a save is pending would drop the last change.
  useEffect(() => {
    if (status !== "saving") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  const update = (i: number, change: Partial<Category>) =>
    setCategories((all) => all.map((c, j) => (j === i ? { ...c, ...change } : c)));
  const move = (i: number, by: number) =>
    setCategories((all) => {
      const j = i + by;
      if (j < 0 || j >= all.length) return all;
      const next = [...all];
      [next[i], next[j]] = [next[j], next[i]];
      setOpen(j);
      return next;
    });

  const reset = async () => {
    if (!window.confirm("Replace all your categories with the suggested ones?")) return;
    first.current = true; // don't autosave the reset itself
    setCategories([...DEFAULT_CATEGORIES]);
    setStatus("saving");
    const res = await adminSaveShow(null).catch(() => ({ ok: false }));
    setStatus(res.ok ? "unsaved" : "error");
  };

  // How often each person appears across the show, to spot anyone left out or over-used.
  const counts = new Map<string, number>();
  for (const c of categories) for (const n of c.nominees) counts.set(n.id, (counts.get(n.id) ?? 0) + 1);
  const wins = new Map<string, number>();
  for (const c of categories) if (c.winner) wins.set(c.winner, (wins.get(c.winner) ?? 0) + 1);
  const leftOut = COLLEAGUES.filter((c) => !counts.has(c.id));

  return (
    <div className="wrap pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-purple-pale">Admin · The show</p>
          <h1 className="mt-3 font-serif text-6xl leading-[0.9] tracking-[-0.02em] sm:text-7xl">Categories</h1>
          <p className="mt-4 text-muted" aria-live="polite">
            {categories.length} categories · {status === "saved" && "All changes saved"}
            {status === "saving" && "Saving…"}
            {status === "unsaved" && "Showing the suggested categories. Your first change saves them as yours."}
            {status === "error" && <span className="text-red-300">Couldn’t save. Check your connection, then make any change to retry.</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/admin/show" target="_blank" className="btn btn-primary">
            Present the show
          </a>
          <Link href="/admin" className="btn btn-ghost">
            Back to results
          </Link>
        </div>
      </div>

      <div className="mt-10 space-y-4">
        {categories.map((c, i) => (
          <section key={i} className="card">
            <button
              type="button"
              onClick={() => setOpen(open === i ? -1 : i)}
              className="flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-left"
              aria-expanded={open === i}
            >
              <span className="eyebrow w-8 shrink-0">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1 font-serif text-2xl leading-tight">{c.name || "Untitled category"}</span>
              <span className="hidden text-sm text-muted sm:inline">
                {c.nominees.length} nominee{c.nominees.length === 1 ? "" : "s"} ·{" "}
                {c.winner ? <span className="text-gold">Winner: {findColleague(c.winner)?.name}</span> : "No winner yet"}
              </span>
              <span className="text-muted">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && (
              <CategoryForm
                category={c}
                ideas={ideas}
                onChange={(change) => update(i, change)}
                onMove={(by) => move(i, by)}
                onRemove={() => {
                  if (!window.confirm(`Delete “${c.name}”?`)) return;
                  setCategories((all) => all.filter((_, j) => j !== i));
                  setOpen(-1);
                }}
                first={i === 0}
                last={i === categories.length - 1}
              />
            )}
          </section>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          disabled={categories.length >= LIMITS.categories}
          onClick={() => {
            setCategories((all) => [...all, blank()]);
            setOpen(categories.length);
          }}
          className="btn btn-ghost"
        >
          + Add a category
        </button>
        <button type="button" onClick={reset} className="link text-sm">
          Reset to the suggested categories
        </button>
      </div>

      <div className="card mt-12 p-6">
        <h2 className="eyebrow">Who’s in the show</h2>
        <p className="mt-3 text-sm text-muted">
          {leftOut.length === 0
            ? "Everyone appears in at least one category."
            : `Not in any category yet (${leftOut.length}): ${leftOut.map((c) => c.name).join(", ")}.`}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {COLLEAGUES.filter((c) => counts.has(c.id)).map((c) => (
            <li key={c.id} className="border border-line px-3 py-1.5 text-sm">
              {c.name} <span className="text-muted">×{counts.get(c.id)}</span>
              {wins.get(c.id) ? <span className="text-gold"> · {wins.get(c.id)} win{wins.get(c.id)! > 1 ? "s" : ""}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CategoryForm({
  category: c,
  ideas,
  onChange,
  onMove,
  onRemove,
  first,
  last,
}: {
  category: Category;
  ideas: Idea[];
  onChange: (change: Partial<Category>) => void;
  onMove: (by: number) => void;
  onRemove: () => void;
  first: boolean;
  last: boolean;
}) {
  const [adding, setAdding] = useState("");
  const setNominee = (id: string, line: string) =>
    onChange({ nominees: c.nominees.map((n) => (n.id === id ? { ...n, line } : n)) });
  const removeNominee = (id: string) =>
    onChange({ nominees: c.nominees.filter((n) => n.id !== id), winner: c.winner === id ? "" : c.winner });
  const available = COLLEAGUES.filter((p) => !c.nominees.some((n) => n.id === p.id));

  return (
    <div className="border-t border-line px-5 pt-5 pb-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="eyebrow">
          Award name
          <input className="input mt-2 text-base font-normal tracking-normal normal-case" value={c.name} maxLength={LIMITS.name} onChange={(e) => onChange({ name: e.target.value })} />
        </label>
        <label className="eyebrow">
          Tagline (under the title)
          <input className="input mt-2 text-base font-normal tracking-normal normal-case" value={c.tagline} maxLength={LIMITS.tagline} placeholder="For the most iconic trademark" onChange={(e) => onChange({ tagline: e.target.value })} />
        </label>
      </div>

      <h3 className="eyebrow mt-8">Nominees · pick the winner</h3>
      <div className="mt-3 space-y-3">
        {c.nominees.length === 0 && <p className="text-sm text-muted">No nominees yet. Add some below.</p>}
        {c.nominees.map((n) => {
          const person = findColleague(n.id);
          const theirs = ideas.filter((x) => x.nomineeId === n.id);
          const isWinner = c.winner === n.id;
          return (
            <div key={n.id} className={`border p-4 ${isWinner ? "border-gold" : "border-line"}`}>
              <div className="flex flex-wrap items-center gap-3">
                {person && <Avatar person={person} size="sm" />}
                <span className="font-semibold">{person?.name ?? n.id}</span>
                <button
                  type="button"
                  onClick={() => onChange({ winner: isWinner ? "" : n.id })}
                  className={`ml-auto cursor-pointer px-3 py-1.5 text-xs font-semibold tracking-[0.16em] uppercase ${isWinner ? "foil" : "border border-white/25 hover:border-white"}`}
                  aria-pressed={isWinner}
                >
                  {isWinner ? "Winner" : "Make winner"}
                </button>
                <button type="button" onClick={() => removeNominee(n.id)} className="link text-sm" aria-label={`Remove ${person?.name}`}>
                  Remove
                </button>
              </div>
              <input
                className="input mt-3"
                value={n.line}
                maxLength={LIMITS.line}
                placeholder="One line shown under their name"
                aria-label={`Line for ${person?.name}`}
                onChange={(e) => setNominee(n.id, e.target.value)}
              />
              {theirs.length > 0 && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-muted hover:text-white">
                    Their nominations ({theirs.length}) · click one to use it
                  </summary>
                  <ul className="mt-2 space-y-1">
                    {theirs.map((x, k) => (
                      <li key={k}>
                        <button
                          type="button"
                          onClick={() => setNominee(n.id, x.reason.slice(0, LIMITS.line))}
                          className="w-full cursor-pointer px-2 py-1.5 text-left hover:bg-surface-2"
                        >
                          <span className="font-semibold">{x.awardName}</span> <span className="text-muted">· {x.reason}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          );
        })}
      </div>

      {c.nominees.length < LIMITS.nominees && (
        <div className="mt-3 flex gap-2">
          <select value={adding} onChange={(e) => setAdding(e.target.value)} className="input" aria-label="Add a nominee">
            <option value="">Add a nominee…</option>
            {available.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({ideas.filter((x) => x.nomineeId === p.id).length} nominations)
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!adding}
            onClick={() => {
              onChange({ nominees: [...c.nominees, { id: adding, line: "" }] });
              setAdding("");
            }}
            className="btn btn-primary shrink-0"
          >
            Add
          </button>
        </div>
      )}

      <label className="eyebrow mt-8 block">
        Line read with the winner
        <input className="input mt-2 text-base font-normal tracking-normal normal-case" value={c.why} maxLength={LIMITS.why} placeholder="Why they won" onChange={(e) => onChange({ why: e.target.value })} />
      </label>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" disabled={first} onClick={() => onMove(-1)} className="btn btn-ghost">
          ↑ Move up
        </button>
        <button type="button" disabled={last} onClick={() => onMove(1)} className="btn btn-ghost">
          ↓ Move down
        </button>
        <button type="button" onClick={onRemove} className="btn btn-ghost ml-auto">
          Delete category
        </button>
      </div>
    </div>
  );
}
