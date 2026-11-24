import Link from "next/link";
import { Phone, Calendar, CheckCircle2, MapPin, Stethoscope } from "lucide-react";
import { CENTRE_INFO } from "@/data/centre";
import { DAILY_DOCTOR_COUNT, DOCTORS } from "@/data/doctors";
import {
  DoctorPosterStack,
  type PosterStackDoctor,
} from "@/components/doctor-poster-stack";

/** Rotation pool: doctors with a poster, in display order, capped at 6. */
const posterDoctors: PosterStackDoctor[] = DOCTORS.filter((d) => d.posterUrl)
  .slice(0, 6)
  .map((d) => ({
    slug: d.slug,
    name: d.name,
    specialty: d.specialty,
    posterUrl: d.posterUrl as string,
  }));

export function Hero() {
  const serviceChips = [
    { name: "Pathology Tests", href: "/tests" },
    { name: "Digital X-Ray", href: "/tests" },
    { name: "USG (Ultrasound)", href: "/tests" },
    { name: "Color Doppler", href: "/tests/color-doppler-test-silchar" },
    { name: "ECG", href: "/tests/ecg-test-silchar" },
    { name: "EEG & NCV", href: "/tests/eeg-test-silchar" },
    { name: "Endoscopy", href: "/tests" },
    { name: `${DOCTORS.length} doctors`, href: "/doctors" },
  ];

  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24 bg-paper">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Core Narrative & Action */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Trust announcement badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line text-ink-soft text-xs sm:text-sm mb-6">
              <span className="flex h-2 w-2 rounded-full bg-red"></span>
              <span>Opposite Silchar Medical College & Hospital (SMCH)</span>
            </div>

            {/* H1 Display Headline */}
            <h1 className="font-display font-medium text-4xl sm:text-5xl lg:text-[56px] text-ink leading-[1.1] tracking-tight mb-6">
              Trusted diagnostics in Ghungoor, opposite SMCH.
            </h1>

            {/* Reassurance copy */}
            <p className="font-sans text-lg sm:text-xl text-ink-soft leading-relaxed max-w-xl mb-8">
              {DOCTORS.length} doctors consult here, {DAILY_DOCTOR_COUNT} of them in a daily chamber, alongside pathology, digital X-ray, ultrasound, ECG and endoscopy for Silchar and the Barak Valley.
            </p>

            {/* Dual CTAs (Call hidden on mobile where bottom sticky bar is active) */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto mb-10">
              <Link
                href="/booking?type=test"
                className="inline-flex items-center justify-center gap-2.5 bg-red hover:bg-red-deep text-white font-medium text-base px-7 py-3.5 rounded-full transition-all shadow-xs active:scale-[0.98] min-h-[48px] w-full sm:w-auto text-center"
              >
                <Calendar className="w-5 h-5 stroke-[2]" />
                <span>Book a test</span>
              </Link>

              <a
                href={`tel:${CENTRE_INFO.phones.primary}`}
                className="hidden sm:inline-flex items-center justify-center gap-2.5 border-2 border-ink hover:border-red hover:text-red text-ink font-medium text-base px-6 py-3.5 rounded-full transition-all hover:bg-clay/30 min-h-[48px] w-full sm:w-auto text-center"
              >
                <Phone className="w-5 h-5 text-red stroke-[2]" />
                <span>Call {CENTRE_INFO.phones.displayPrimary}</span>
              </a>
            </div>

            {/* Trust Proof Bar */}
            <div className="pt-6 border-t border-line/80 w-full flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-ink-soft">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-blue stroke-[2]" />
                <span>Same-day reports</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-blue stroke-[2]" />
                <Link href="/doctors" className="hover:underline">{DOCTORS.length} specialist doctors</Link>
              </div>
            </div>
          </div>

          {/* Right Column: auto-rotating doctor poster stack (top padding leaves room for the cards peeking behind) */}
          <div className="lg:col-span-5 relative pt-10 xl:pt-12">
            <DoctorPosterStack doctors={posterDoctors} />
          </div>
        </div>

        {/* Full-width strip under the hero: services row + location */}
        <div className="mt-10 lg:mt-12 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
          <nav
            aria-label="Services and chambers"
            className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {serviceChips.map((chip) => (
              <Link
                key={chip.name}
                href={chip.href}
                className="inline-flex items-center shrink-0 whitespace-nowrap min-h-10 px-3.5 rounded-full text-sm font-medium bg-surface hover:bg-red hover:text-white border border-line text-ink transition-colors"
              >
                {chip.name}
              </Link>
            ))}
          </nav>

          {/* Landmark & location mini-card */}
          <div className="lg:w-[380px] shrink-0 p-3.5 rounded-xl bg-surface border border-line flex items-start gap-3 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-clay/50 flex items-center justify-center text-red shrink-0 mt-0.5">
              <MapPin className="w-4 h-4 stroke-[2]" />
            </div>
            <div className="flex-1 text-xs">
              <div className="font-semibold text-ink text-sm">
                SMCH Point, Ghungoor, Silchar
              </div>
              <div className="text-ink-soft leading-relaxed">
                Opposite SMCH main gate, behind Maruti Medical
              </div>
              <a
                href={CENTRE_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-10 font-semibold text-blue hover:underline"
              >
                View on Google Maps
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
