"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export interface PosterStackDoctor {
  slug: string;
  name: string;
  specialty: string;
  posterUrl: string;
}

interface DoctorPosterStackProps {
  doctors: PosterStackDoctor[];
}

const ROTATE_MS = 4000;
/** Cards visible at once: front + two behind. */
const VISIBLE = 3;
/** Long enough that wrap-around is never reached in a normal visit (~65 min). */
const SEQUENCE_LENGTH = 1000;
// lg is narrower than md because the hero switches to two columns at lg.
const POSTER_SIZES =
  "(min-width: 1280px) 360px, (min-width: 1024px) 300px, (min-width: 768px) 320px, (min-width: 640px) 300px, 270px";

/**
 * Steps 0..2 are fixed so the server-rendered stack (and the preloaded front poster)
 * matches the client. Later steps are random, never repeating a poster that is
 * still in the visible stack, so each page load gets a different sequence.
 */
function buildSequence(count: number): number[] {
  const seq = Array.from({ length: Math.min(VISIBLE, count) }, (_, i) => i);
  if (count <= VISIBLE) return seq;
  while (seq.length < SEQUENCE_LENGTH) {
    const recent = seq.slice(-VISIBLE);
    const options = Array.from({ length: count }, (_, i) => i).filter(
      (i) => !recent.includes(i)
    );
    seq.push(options[Math.floor(Math.random() * options.length)]);
  }
  return seq;
}

function slotName(offset: number): string {
  if (offset < 0) return "exit";
  if (offset >= VISIBLE) return "enter";
  return String(offset);
}

export function DoctorPosterStack({ doctors }: DoctorPosterStackProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [sequence] = useState(() => buildSequence(doctors.length));
  const [head, setHead] = useState(0);
  // The 4th poster is mounted (and so downloaded) only after the page has loaded.
  const [prefetchNext, setPrefetchNext] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  const canRotate = doctors.length > VISIBLE;
  const paused = hovered || focused || offscreen || tabHidden;

  useEffect(() => {
    if (!canRotate) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onLoad = () => {
      timer = setTimeout(() => setPrefetchNext(true), 800);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      clearTimeout(timer);
    };
  }, [canRotate]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !canRotate) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOffscreen(!entry.isIntersecting)
    );
    observer.observe(root);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [canRotate]);

  useEffect(() => {
    if (!canRotate || paused) return;
    const timer = setTimeout(() => {
      setHead((h) => (h + 1) % (SEQUENCE_LENGTH - VISIBLE - 1));
      setPrefetchNext(true);
    }, ROTATE_MS);
    return () => clearTimeout(timer);
  }, [canRotate, paused, head]);

  if (doctors.length === 0) return null;

  // Render the outgoing card (fading out), the visible stack, and the next one waiting behind.
  const lastStep = head + (canRotate && prefetchNext ? VISIBLE : VISIBLE - 1);
  const steps: number[] = [];
  for (let step = Math.max(0, head - 1); step <= lastStep; step++) {
    if (step < sequence.length) steps.push(step);
  }
  const front = doctors[sequence[head]];

  return (
    <div
      ref={rootRef}
      className="poster-stack relative mx-auto w-[270px] sm:w-[300px] md:w-[320px] lg:w-[300px] xl:w-[360px] aspect-[1092/1440]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      {steps.map((step) => {
        const doctor = doctors[sequence[step]];
        const slot = slotName(step - head);
        const isFront = slot === "0";
        return (
          <Link
            key={step}
            href={`/doctors/${doctor.slug}`}
            data-slot={slot}
            aria-label={isFront ? `View profile of ${doctor.name}, ${doctor.specialty}` : undefined}
            aria-hidden={isFront ? undefined : true}
            tabIndex={isFront ? undefined : -1}
            className="poster-stack-card absolute inset-0 rounded-xl overflow-hidden border border-line bg-surface shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
          >
            <Image
              src={doctor.posterUrl}
              alt=""
              width={1092}
              height={1440}
              quality={80}
              sizes={POSTER_SIZES}
              preload={step === 0}
              className="w-full h-full object-cover"
            />
          </Link>
        );
      })}

      {/* One persistent live region so screen readers hear each change. */}
      <div
        aria-live="polite"
        className="absolute inset-x-0 bottom-0 z-50 rounded-b-xl bg-ink/55 backdrop-blur-sm px-3 py-2 text-white pointer-events-none"
      >
        <p className="text-xs font-semibold leading-snug truncate">{front.name}</p>
        <p className="text-[11px] leading-snug text-white/80 truncate">{front.specialty}</p>
      </div>
    </div>
  );
}
