import { MessageSquareText, Signal, Wifi, BatteryFull } from 'lucide-react'

export const SMS_BN = 'আপনার নির্ধারিত স্বাস্থ্যসেবা গ্রহণের তারিখ আগামীকাল। বিস্তারিত জানতে আপনার দায়িত্বপ্রাপ্ত স্বাস্থ্যকর্মীর সঙ্গে যোগাযোগ করুন।'
export const SMS_EN = 'Your scheduled healthcare visit is tomorrow. Please contact your assigned healthcare worker for details.'

export function SmsPreview({ message = SMS_BN, to = 'Registered contact (not stored)' }: { message?: string; to?: string }) {
  return (
    <div className="mx-auto w-full max-w-[260px]">
      <div className="rounded-[2.2rem] bg-navy p-2.5 shadow-xl ring-1 ring-slate-800">
        <div className="overflow-hidden rounded-[1.8rem] bg-slate-50">
          <div className="flex items-center justify-between px-5 pt-3 pb-1 text-[10px] font-semibold text-slate-600">
            <span>10:24</span>
            <span className="flex items-center gap-1"><Signal className="size-3" /><Wifi className="size-3" /><BatteryFull className="size-3.5" /></span>
          </div>
          <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2">
            <span className="grid size-7 place-items-center rounded-full bg-teal-brand text-[10px] font-bold text-white">MS</span>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-navy">MatriSetu (demo)</div>
              <div className="text-[10px] text-slate-500">{to}</div>
            </div>
          </div>
          <div className="min-h-56 space-y-2 px-3 py-4">
            <div className="text-center text-[10px] text-slate-400">Today</div>
            <div lang={/[\u0980-\u09FF]/.test(message) ? 'bn' : 'en'} className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 font-[family-name:var(--font-bangla)] text-[13px] leading-relaxed text-slate-800 shadow-sm ring-1 ring-slate-200">
              {message}
            </div>
          </div>
          <div className="mx-3 mb-3 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] text-slate-400 ring-1 ring-slate-200">
            <MessageSquareText className="size-3.5" /> Text message
          </div>
        </div>
      </div>
      <p className="mt-3 rounded-md bg-amber-50 px-2 py-1.5 text-center text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
        Simulation only — no real SMS will be sent.
      </p>
    </div>
  )
}

// Soft, abstract maternal-care illustration (no real people or places).
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 340" className={className} role="img" aria-label="Illustration: a community health worker walking a path that connects homes to a clinic">
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#CCFBF1" />
          <stop offset="1" stopColor="#F0FDFA" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="400" height="320" rx="28" fill="url(#sky)" />
      <circle cx="330" cy="72" r="26" fill="#FDE68A" opacity=".8" />
      <path d="M10 230c70-30 140-34 210-16s130 16 190-6v94a28 28 0 0 1-28 28H38a28 28 0 0 1-28-28z" fill="#99F6E4" />
      <path d="M10 262c90-22 170-10 240 4s110 10 160-4v40a28 28 0 0 1-28 28H38a28 28 0 0 1-28-28z" fill="#5EEAD4" opacity=".7" />
      {/* path / bridge */}
      <path d="M70 280C120 230 170 250 210 220s90-40 140-30" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 16" />
      {/* homes */}
      <g transform="translate(48 196)">
        <rect width="46" height="36" y="18" rx="4" fill="#FFFFFF" />
        <path d="M-4 22 23 0l27 22z" fill="#0F766E" />
        <rect x="18" y="34" width="10" height="20" rx="2" fill="#14B8A6" />
      </g>
      <g transform="translate(120 222) scale(.8)">
        <rect width="46" height="36" y="18" rx="4" fill="#FFFFFF" />
        <path d="M-4 22 23 0l27 22z" fill="#0F172A" opacity=".8" />
        <rect x="18" y="34" width="10" height="20" rx="2" fill="#14B8A6" />
      </g>
      {/* clinic */}
      <g transform="translate(318 132)">
        <rect width="70" height="62" rx="6" fill="#FFFFFF" />
        <rect y="-8" width="70" height="14" rx="4" fill="#0F766E" />
        <rect x="27" y="14" width="16" height="16" rx="3" fill="#DC2626" opacity=".9" />
        <path d="M35 17v10M30 22h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <rect x="26" y="40" width="18" height="22" rx="2" fill="#14B8A6" />
      </g>
      {/* health worker with bag */}
      <g transform="translate(196 150)">
        <circle cx="20" cy="10" r="11" fill="#7C2D12" opacity=".85" />
        <path d="M6 34c0-10 6-14 14-14s14 4 14 14l4 40H2z" fill="#0F766E" />
        <path d="M2 74h36l-4 6H6z" fill="#0F172A" opacity=".2" />
        <rect x="32" y="40" width="16" height="13" rx="3" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
        <path d="M40 43v7M36.5 46.5h7" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* mother */}
      <g transform="translate(150 168)">
        <circle cx="16" cy="10" r="10" fill="#7C2D12" opacity=".75" />
        <path d="M4 28c0-6 5-10 12-10s12 4 12 10c6 8 6 20 0 28l2 18H2l2-18c-3-8-3-20 0-28z" fill="#F472B6" opacity=".85" />
        <path d="M4 28c4 2 8 3 12 3" stroke="#BE185D" strokeWidth="2" fill="none" opacity=".5" />
      </g>
      {/* phone ping */}
      <g transform="translate(250 92)">
        <rect width="44" height="34" rx="8" fill="#FFFFFF" />
        <path d="M10 34l-2 8 10-8" fill="#FFFFFF" />
        <circle cx="13" cy="17" r="3" fill="#14B8A6" /><circle cx="22" cy="17" r="3" fill="#14B8A6" opacity=".7" /><circle cx="31" cy="17" r="3" fill="#14B8A6" opacity=".4" />
      </g>
    </svg>
  )
}
