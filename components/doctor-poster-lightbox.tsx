"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, X } from "lucide-react";
import {
  type Doctor,
  DOCTOR_POSTER_SIZE,
  getDoctorPosterAlt,
} from "@/data/doctors";
import { DoctorPosterActions } from "@/components/doctor-poster-actions";

interface DoctorPosterLightboxProps {
  doctor: Doctor;
}

/**
 * "Poster" link for directory cards. Opens the poster in a native <dialog>
 * (Escape and focus handling come from the browser). The poster <Image> is only
 * mounted while open, so nothing downloads on page load.
 */
export function DoctorPosterLightbox({ doctor }: DoctorPosterLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!doctor.posterUrl) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1 min-h-12 text-xs font-medium text-ink-soft hover:text-red-deep transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue rounded-xs"
      >
        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
        <span>Poster</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={`Information poster for ${doctor.name}`}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // A click on the dialog element itself is a click on the backdrop.
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="m-auto p-0 bg-transparent max-w-none max-h-[95dvh] overflow-y-auto backdrop:bg-[rgb(22_41_62/0.8)]"
      >
        {open && (
          // Width: 520px on desktop, 85vw on mobile, and narrower on short screens so poster + buttons fit.
          <div className="relative bg-surface rounded-2xl p-3 sm:p-4 w-[min(85vw,520px,calc((100dvh_-_13rem)*0.758))] min-w-[260px]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close poster"
              className="absolute top-5 right-5 sm:top-6 sm:right-6 z-10 w-12 h-12 rounded-full bg-surface/90 border border-line text-ink hover:text-red-deep flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <Image
              src={doctor.posterUrl}
              alt={getDoctorPosterAlt(doctor)}
              width={DOCTOR_POSTER_SIZE.width}
              height={DOCTOR_POSTER_SIZE.height}
              quality={80}
              sizes="(max-width: 640px) 85vw, 520px"
              className="w-full h-auto rounded-xl border border-line"
            />

            <div className="pt-3 sm:pt-4">
              <DoctorPosterActions doctor={doctor} posterUrl={doctor.posterUrl} />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
