"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { findColleague } from "@/lib/shared";
import { CATEGORIES, SHOW, type Category } from "@/lib/show";
import { Avatar, Chevron, Confetti } from "../../ui";

// Every slide is laid out on a fixed 1920×1080 stage, then scaled to fit the screen.
const W = 1920;
const H = 1080;

type Slide =
  | { kind: "cover" }
  | { kind: "stats" }
  | { kind: "teaser" }
  | { kind: "showtime" }
  | { kind: "category"; index: number }
  | { kind: "finale" };

const SLIDES: Slide[] = [
  { kind: "cover" },
  { kind: "stats" },
  { kind: "teaser" },
  { kind: "showtime" },
  ...CATEGORIES.map((_, index) => ({ kind: "category" as const, index })),
  { kind: "finale" },
];

/** Clicks a slide holds before moving on: one per teaser line; the envelope, then the winner. */
const stepsOf = (s: Slide) => (s.kind === "teaser" ? SHOW.teaserLines.length : s.kind === "category" ? 2 : 0);

const nameOf = (id: string) => findColleague(id)?.name ?? id;

export default function Show() {
  const [slide, setSlide] = useState(0);
  const [step, setStep] = useState(0);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const next = useCallback(() => {
    if (step < stepsOf(SLIDES[slide])) setStep(step + 1);
    else if (slide < SLIDES.length - 1) {
      setSlide(slide + 1);
      setStep(0);
    }
  }, [slide, step]);

  const back = useCallback(() => {
    if (step > 0) setStep(step - 1);
    else if (slide > 0) {
      setSlide(slide - 1);
      setStep(stepsOf(SLIDES[slide - 1]));
    }
  }, [slide, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        back();
      } else if (e.key === "Home") {
        setSlide(0);
        setStep(0);
      } else if (e.key === "f" || e.key === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back]);

  const current = SLIDES[slide];

  return (
    <div className="show fixed inset-0 z-[80] overflow-hidden bg-black text-white select-none" onClick={next}>
      <div
        className="absolute top-1/2 left-1/2"
        style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})`, visibility: scale ? "visible" : "hidden" }}
      >
        {/* key: a new slide remounts, so its entrance animations play again */}
        <div key={slide} className="absolute inset-0">
          <SlideView slide={current} step={step} />
        </div>
      </div>

      {current.kind === "category" && step === 2 && <Confetti key={`c${slide}`} big />}

      <div className="show-chrome absolute right-6 bottom-5 left-6 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
        <Link href="/admin" className="eyebrow py-2 hover:text-white">
          ← Admin
        </Link>
        <span className="eyebrow">
          {slide + 1} / {SLIDES.length} · ← → to move · F for full screen
        </span>
      </div>
    </div>
  );
}

function SlideView({ slide, step }: { slide: Slide; step: number }) {
  switch (slide.kind) {
    case "cover":
      return (
        <Stage glow>
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Chevron className="show-chevron mb-12 h-40 w-40 text-purple" />
            <p className="show-eyebrow show-in" style={{ animationDelay: "0.2s" }}>
              {SHOW.edition}
            </p>
            <h1 className="show-glow foil-text mt-6 font-serif text-[220px] leading-none italic hero-title" style={{ animationDelay: "0.4s" }}>
              Les Raimondis
            </h1>
            <p className="show-in mt-10 text-[40px] text-muted" style={{ animationDelay: "1.3s" }}>
              {SHOW.tagline}
            </p>
          </div>
        </Stage>
      );

    case "stats":
      return (
        <Stage>
          <p className="show-eyebrow show-in">This year</p>
          <h2 className="show-in mt-6 font-serif text-[104px] leading-none" style={{ animationDelay: "0.1s" }}>
            You did the voting
          </h2>
          <div className="mt-32 grid grid-cols-3 gap-16">
            {SHOW.stats.map((s, i) => (
              <div key={s.label} className="show-in border-t-4 border-purple pt-10" style={{ animationDelay: `${0.3 + i * 0.25}s` }}>
                <p className="foil-text font-serif text-[220px] leading-none">{s.value}</p>
                <p className="mt-6 text-[40px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </Stage>
      );

    case "teaser":
      return (
        <Stage>
          <p className="show-eyebrow show-in">Fair warning</p>
          <h2 className="show-in mt-6 font-serif text-[104px] leading-none" style={{ animationDelay: "0.1s" }}>
            {SHOW.teaser}
          </h2>
          <div className="mt-20 flex flex-col gap-8">
            {SHOW.teaserLines.map((line, i) => (
              <p
                key={line}
                className={`show-step font-serif text-[88px] leading-none italic ${i < step ? "is-on" : ""} ${i === step - 1 ? "text-gold" : "text-white/60"}`}
              >
                {line}
              </p>
            ))}
          </div>
        </Stage>
      );

    case "showtime":
      return (
        <div className="foil flex h-full flex-col items-center justify-center text-center">
          <p className="show-glow font-serif text-[200px] leading-none italic">Let the show begin</p>
          <p className="show-in mt-12 text-[40px] font-semibold tracking-[0.2em] uppercase" style={{ animationDelay: "0.8s" }}>
            {CATEGORIES.length} categories · {CATEGORIES.length} winners
          </p>
        </div>
      );

    case "category":
      return <CategorySlide category={CATEGORIES[slide.index]} number={slide.index + 1} step={step} />;

    case "finale":
      return (
        <Stage glow>
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="show-eyebrow show-in">Les Raimondis · {SHOW.edition}</p>
            <h1 className="show-glow foil-text mt-8 font-serif text-[180px] leading-none italic hero-title" style={{ animationDelay: "0.2s" }}>
              {SHOW.finale.title}
            </h1>
            <p className="show-in mt-12 w-[1400px] text-[40px] text-muted" style={{ animationDelay: "1s" }}>
              {SHOW.finale.line}
            </p>
          </div>
          <Confetti big />
        </Stage>
      );
  }
}

function CategorySlide({ category, number, step }: { category: Category; number: number; step: number }) {
  const total = CATEGORIES.length;
  return (
    <Stage>
      <p className="show-eyebrow show-in">
        Category {String(number).padStart(2, "0")} of {total}
      </p>
      <h2 className="show-in mt-6 font-serif text-[96px] leading-none" style={{ animationDelay: "0.1s" }}>
        {category.name}
      </h2>
      <p className="show-in mt-6 text-[36px] text-muted" style={{ animationDelay: "0.2s" }}>
        {category.tagline}
      </p>

      <div className="mt-24 grid grid-cols-4 gap-8">
        {category.nominees.map((n, i) => (
          <div key={n.id} className="show-in card border-t-4 border-t-purple p-10" style={{ animationDelay: `${0.4 + i * 0.2}s` }}>
            <Avatar person={{ id: n.id, name: nameOf(n.id) }} size="lg" />
            <h3 className="mt-8 text-[44px] leading-[1.1] font-semibold">{nameOf(n.id)}</h3>
            <p className="mt-5 text-[28px] leading-snug text-muted italic">{n.line}</p>
          </div>
        ))}
      </div>

      {/* Click 1: the envelope. Click 2: the winner. */}
      <div className={`show-step show-curtain absolute -inset-32 bg-black ${step >= 1 ? "is-on" : ""}`}>
        <div className="show-light absolute inset-0" />
        <p className="absolute top-[358px] w-full text-center font-serif text-[64px] text-muted italic">And the Raimondi goes to…</p>
        <div className={`show-winner absolute top-[508px] flex w-full flex-col items-center text-center ${step >= 2 ? "is-on" : ""}`}>
          <p className="foil-text font-serif text-[150px] leading-[1.05] italic hero-title">{nameOf(category.winner)}</p>
          <p className="mt-10 w-[1400px] text-[40px] text-white/90">{category.why}</p>
          <p className="show-eyebrow mt-14">{category.name}</p>
        </div>
      </div>
    </Stage>
  );
}

/** A slide's frame: the margins, and an optional purple stage light behind it. */
function Stage({ children, glow = false }: { children: React.ReactNode; glow?: boolean }) {
  return (
    <div className="relative h-full p-32">
      {glow && <div className="show-light absolute inset-0" />}
      <div className="relative h-full">{children}</div>
    </div>
  );
}
