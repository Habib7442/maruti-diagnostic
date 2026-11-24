import Image from "next/image";
import { Download } from "lucide-react";
import type { Doctor } from "@/data/doctors";
import { absoluteUrl } from "@/lib/seo";

interface DoctorPosterActionsProps {
  doctor: Doctor;
  posterUrl: string;
}

/** "Download poster" + "Share on WhatsApp", shared by the profile sidebar card and the directory lightbox. */
export function DoctorPosterActions({ doctor, posterUrl }: DoctorPosterActionsProps) {
  const pageUrl = absoluteUrl(`/doctors/${doctor.slug}`);
  const shareText = encodeURIComponent(
    `${doctor.name}, ${doctor.specialty}, sees patients at Maruti Diagnostic Centre, Ghungoor (opp. SMCH), Silchar. Timings and booking: ${pageUrl}`
  );

  return (
    <div className="space-y-3">
      <a
        href={posterUrl}
        download={`${doctor.slug}-poster.jpg`}
        className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-red text-white hover:bg-red-deep font-medium text-sm transition-colors shadow-xs"
      >
        <Download className="w-4 h-4" />
        <span>Download poster</span>
      </a>

      <a
        href={`https://wa.me/?text=${shareText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-full bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20 border border-[#25D366]/30 font-semibold text-sm transition-colors"
      >
        <Image
          src="/social-icons/whatsapp.png"
          alt=""
          width={22}
          height={22}
          className="w-5 h-5 object-contain shrink-0"
        />
        <span>Share on WhatsApp</span>
      </a>
    </div>
  );
}
