import Link from "next/link";

export default function VendorLandingPage() {
  return (
    <div className="max-w-[1000px] mx-auto px-4 py-14 pb-20">
      <div className="bg-gradient-to-br from-[#111111] to-[#EC0101] text-white rounded-3xl p-8 sm:p-12">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">TRIVANA Event Vendor Network</span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold mt-2">Grow Your Celebration Business</h1>
        <p className="text-[15px] text-white/90 max-w-2xl mt-3">
          DJs, photographers, decorators, caterers, reel creators, singers & event planners — receive qualified booking leads and respond to custom quotes effortlessly.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/vendor/dashboard" className="px-6 py-3 rounded-full bg-white text-[#111111] font-bold text-[14px]">Open Vendor Dashboard</Link>
          <Link href="/signup" className="px-6 py-3 rounded-full bg-white/15 border border-white/25 text-white font-bold text-[14px]">Join as Vendor</Link>
        </div>
      </div>
    </div>
  );
}
