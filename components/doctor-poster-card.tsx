import Image from "next/image";
import {
  type Doctor,
  DOCTOR_POSTER_SIZE,
  getDoctorPosterAlt,
} from "@/data/doctors";
import { DoctorPosterActions } from "@/components/doctor-poster-actions";

interface DoctorPosterCardProps {
  doctor: Doctor;
}

/** Sidebar card under "Chamber details"; styling mirrors DoctorAppointmentCard. */
export function DoctorPosterCard({ doctor }: DoctorPosterCardProps) {
  if (!doctor.posterUrl) return null;

  return (
    <section className="bg-surface border border-line rounded-2xl p-6 sm:p-7 shadow-xs">
      <div className="pb-4 border-b border-line">
        <h2 className="text-sm font-semibold text-ink">Information poster</h2>
      </div>

      <div className="pt-5">
        <Image
          src={doctor.posterUrl}
          alt={getDoctorPosterAlt(doctor)}
          width={DOCTOR_POSTER_SIZE.width}
          height={DOCTOR_POSTER_SIZE.height}
          quality={80}
          sizes="(max-width: 420px) 100vw, 360px"
          className="w-full max-w-[360px] lg:max-w-none mx-auto h-auto rounded-xl border border-line"
        />

        <p className="mt-3 text-xs text-ink-soft leading-relaxed text-center">
          Save or share this with someone who needs to see {doctor.name}.
        </p>
      </div>

      <div className="pt-5">
        <DoctorPosterActions doctor={doctor} posterUrl={doctor.posterUrl} />
      </div>
    </section>
  );
}
