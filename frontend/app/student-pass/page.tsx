import Link from "next/link";
import { GraduationCap, Tag } from "lucide-react";

export default function StudentPassPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 pb-20 space-y-6">
      <div className="bg-gradient-to-r from-[#EC0101] to-[#DC2626] text-white rounded-3xl p-8 sm:p-10 shadow-float">
        <GraduationCap className="w-10 h-10 mb-3" />
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">TRIVANA Student Travel Pass</h1>
        <p className="text-[15px] text-white/90 mt-2 max-w-2xl">
          Unlock extra 10% off budget hostels, college reunion packages, mountain camping, and group trips. Use demo coupon <strong className="font-mono underline">STUDENT10</strong> at checkout!
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/holiday-packages" className="px-5 py-2.5 rounded-full bg-white text-[#111111] font-bold text-[13px] inline-flex items-center gap-1.5"><Tag className="w-4 h-4" /> Browse Student Packages</Link>
          <Link href="/group-trips" className="px-5 py-2.5 rounded-full bg-[#111111] text-white font-bold text-[13px]">Plan a College Group Trip</Link>
        </div>
      </div>
    </div>
  );
}
