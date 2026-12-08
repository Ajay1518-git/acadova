import { forwardRef } from 'react'
import { CalendarDays, FileText, FolderOpen, Target } from 'lucide-react'
import { ARCTIC_ICE } from './authTheme'

const HOLO_TILES = [
  {
    label: 'Lecture Notes',
    Icon: FileText,
    pos: 'left-[2%] top-[36%] -rotate-6 sm:left-[3%] sm:top-[34%]',
    tether: 'h-12',
    anim: 'acadova-float-slow',
  },
  {
    label: 'Timetable',
    Icon: CalendarDays,
    pos: 'left-[18%] top-[4%] -rotate-3 sm:left-[20%] sm:top-[3%]',
    tether: 'h-16',
    anim: 'acadova-float-alt',
  },
  {
    label: 'Study Focus',
    Icon: Target,
    pos: 'right-[18%] top-[4%] rotate-3 sm:right-[20%] sm:top-[3%]',
    tether: 'h-16',
    anim: 'acadova-float-slow',
  },
  {
    label: 'Materials',
    Icon: FolderOpen,
    pos: 'right-[2%] top-[36%] rotate-6 sm:right-[3%] sm:top-[34%]',
    tether: 'h-12',
    anim: 'acadova-float-alt',
  },
]

const SPARKS = [
  { cx: 312, cy: 52, r: 2.4, o: 0.9 },
  { cx: 326, cy: 30, r: 2.8, o: 0.95 },
  { cx: 298, cy: 84, r: 2.0, o: 0.82 },
  { cx: 340, cy: 74, r: 2.2, o: 0.85 },
  { cx: 282, cy: 112, r: 1.8, o: 0.72 },
  { cx: 356, cy: 106, r: 1.9, o: 0.75 },
  { cx: 320, cy: 18, r: 2.0, o: 0.8 },
  { cx: 306, cy: 126, r: 2.5, o: 0.9 },
  { cx: 334, cy: 122, r: 2.3, o: 0.88 },
  { cx: 270, cy: 76, r: 1.5, o: 0.65 },
  { cx: 370, cy: 70, r: 1.6, o: 0.68 },
  { cx: 318, cy: 152, r: 2.6, o: 0.92 },
  { cx: 290, cy: 146, r: 1.8, o: 0.78 },
  { cx: 350, cy: 144, r: 1.8, o: 0.78 },
]

// Horizontal page-thickness striations for realistic 3D page blocks
const PAGE_STACK_LINES = Array.from({ length: 7 }, (_, i) => i + 1)

const GlowingBookVisual = forwardRef(function GlowingBookVisual(
  { dark = true, isTransitioning = false },
  ref
) {
  const tileClass = dark
    ? 'border-[#A9E4F7]/45 bg-gradient-to-br from-[#165D82]/80 to-[#082233]/90 text-[#E6F8FF] shadow-[0_14px_34px_rgba(30,126,160,0.45),inset_0_1px_0_rgba(230,248,255,0.3)]'
    : 'border-[#1E7EA0]/45 bg-gradient-to-br from-white/95 to-[#D9F3FD]/95 text-[#0B2A3D] shadow-[0_14px_32px_rgba(11,42,61,0.18),inset_0_1px_0_rgba(255,255,255,0.9)]'

  return (
    <div
      className={`relative mx-auto flex h-[320px] w-full max-w-[640px] items-center justify-center select-none transition-opacity duration-200 sm:h-[390px] lg:h-[420px] ${
        isTransitioning ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* Dramatic Atmospheric Glow Behind Spine */}
      <div
        className="acadova-glow-pulse pointer-events-none absolute top-0 h-72 w-72 rounded-full blur-3xl sm:h-88 sm:w-88"
        style={{
          background: dark
            ? 'radial-gradient(circle, rgba(230,248,255,0.45) 0%, rgba(77,182,214,0.34) 36%, rgba(30,126,160,0.16) 64%, rgba(5,21,36,0) 80%)'
            : 'radial-gradient(circle, rgba(77,182,214,0.48) 0%, rgba(169,228,247,0.34) 48%, rgba(230,248,255,0) 80%)',
        }}
      />

      {/* Holographic Circular Platform Underneath */}
      <div className="pointer-events-none absolute bottom-1 flex items-center justify-center sm:bottom-2">
        <div
          className="h-32 w-[300px] rounded-full blur-md sm:h-40 sm:w-[480px] lg:w-[540px]"
          style={{
            background: dark
              ? 'radial-gradient(ellipse, rgba(77,182,214,0.42) 0%, rgba(30,126,160,0.18) 55%, transparent 78%)'
              : 'radial-gradient(ellipse, rgba(77,182,214,0.36) 0%, rgba(169,228,247,0.2) 55%, transparent 78%)',
            transform: 'rotateX(75deg)',
          }}
        />
        <div
          className={`absolute h-28 w-[290px] rounded-full border-2 sm:h-36 sm:w-[460px] lg:w-[520px] ${
            dark ? 'border-[#4DB6D6]/65 shadow-[0_0_30px_rgba(77,182,214,0.4)]' : 'border-[#1E7EA0]/45'
          }`}
          style={{ transform: 'rotateX(75deg)' }}
        />
        <div
          className={`absolute h-36 w-[340px] rounded-full border border-dashed sm:h-44 sm:w-[540px] lg:w-[600px] ${
            dark ? 'border-[#A9E4F7]/32' : 'border-[#1E7EA0]/28'
          }`}
          style={{ transform: 'rotateX(76deg)' }}
        />
        <div
          className={`absolute h-20 w-[210px] rounded-full border sm:h-24 sm:w-[340px] lg:w-[380px] ${
            dark ? 'border-[#E6F8FF]/60' : 'border-[#4DB6D6]/65'
          }`}
          style={{ transform: 'rotateX(73deg)' }}
        />
      </div>

      {/* Four Floating Academic Holographic Icons */}
      {HOLO_TILES.map(({ label, Icon, pos, tether, anim }) => (
        <div
          key={label}
          title={label}
          className={`absolute z-20 flex flex-col items-center ${pos} ${anim}`}
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border backdrop-blur-md sm:h-15 sm:w-15 lg:h-16 lg:w-16 ${tileClass}`}
          >
            <Icon className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7" strokeWidth={1.85} />
          </div>
          <div
            className={`w-px ${tether} ${
              dark
                ? 'bg-gradient-to-b from-[#A9E4F7]/50 to-transparent'
                : 'bg-gradient-to-b from-[#1E7EA0]/40 to-transparent'
            }`}
          />
        </div>
      ))}

      {/* Realistic 3D Front-Facing Open Book */}
      <div
        ref={ref}
        className="acadova-book-levitate relative z-10 mt-10 flex items-center justify-center sm:mt-12"
      >
        <svg
          viewBox="0 0 640 340"
          className="h-auto w-[310px] drop-shadow-[0_26px_46px_rgba(6,24,38,0.65)] sm:w-[460px] lg:w-[540px]"
        >
          <defs>
            {/* Dramatic Spine Light Burst */}
            <radialGradient id="book3DSpineGlow" cx="50%" cy="78%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="22%" stopColor={ARCTIC_ICE.mist} stopOpacity="0.85" />
              <stop offset="52%" stopColor={ARCTIC_ICE.frost} stopOpacity="0.36" />
              <stop offset="100%" stopColor={ARCTIC_ICE.cyan} stopOpacity="0" />
            </radialGradient>

            <linearGradient id="book3DRay" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.82" />
              <stop offset="45%" stopColor={ARCTIC_ICE.ice} stopOpacity="0.28" />
              <stop offset="100%" stopColor={ARCTIC_ICE.frost} stopOpacity="0" />
            </linearGradient>

            {/* Deep Blue Outer Hard Cover */}
            <linearGradient id="book3DCover" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#041524" />
              <stop offset="25%" stopColor="#0A304A" />
              <stop offset="50%" stopColor="#104E6F" />
              <stop offset="75%" stopColor="#0A304A" />
              <stop offset="100%" stopColor="#041524" />
            </linearGradient>

            {/* Thick Page Block Side Shadow */}
            <linearGradient id="book3DBlockLeft" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={dark ? '#0C3954' : '#7BCBE8'} />
              <stop offset="70%" stopColor={dark ? '#1E7EA0' : '#B7E7F9'} />
              <stop offset="100%" stopColor={dark ? '#4DB6D6' : '#E6F8FF'} />
            </linearGradient>

            <linearGradient id="book3DBlockRight" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor={dark ? '#0C3954' : '#7BCBE8'} />
              <stop offset="70%" stopColor={dark ? '#1E7EA0' : '#B7E7F9'} />
              <stop offset="100%" stopColor={dark ? '#4DB6D6' : '#E6F8FF'} />
            </linearGradient>

            {/* Curved Open Page Surface Lighting (bright spine -> rich blue outer edge) */}
            <linearGradient id="book3DPageLeft" x1="1" y1="0.7" x2="0" y2="0.2">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="26%" stopColor={ARCTIC_ICE.mist} />
              <stop offset="62%" stopColor={dark ? '#4DB6D6' : '#BCE9FA'} />
              <stop offset="100%" stopColor={dark ? '#104E6F' : '#8AD4EE'} />
            </linearGradient>

            <linearGradient id="book3DPageRight" x1="0" y1="0.7" x2="1" y2="0.2">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="26%" stopColor={ARCTIC_ICE.mist} />
              <stop offset="62%" stopColor={dark ? '#4DB6D6' : '#BCE9FA'} />
              <stop offset="100%" stopColor={dark ? '#104E6F' : '#8AD4EE'} />
            </linearGradient>
          </defs>

          {/* Dramatic Upward Light Column & Rays */}
          <path
            d="M190 250 L248 8 L392 8 L450 250 Z"
            fill="url(#book3DSpineGlow)"
            className="acadova-glow-pulse"
          />
          <g className="acadova-glow-pulse">
            <polygon points="314,244 276,18 298,18 320,244" fill="url(#book3DRay)" opacity="0.55" />
            <polygon points="320,244 310,4 330,4 324,244" fill="url(#book3DRay)" opacity="0.85" />
            <polygon points="326,244 342,18 364,18 320,244" fill="url(#book3DRay)" opacity="0.55" />
          </g>

          {/* Rising Sparkling Motes */}
          <g className="acadova-glow-pulse" fill={dark ? '#FFFFFF' : ARCTIC_ICE.cyan}>
            {SPARKS.map((s, i) => (
              <circle key={i} cx={s.cx} cy={s.cy} r={s.r} opacity={s.o} />
            ))}
          </g>

          {/* Deep Blue Outer Hard Cover with Cyan Bevel */}
          <path
            d="M28 262 L276 268 Q320 292 364 268 L612 262 L592 284 L362 290 Q320 314 278 290 L48 284 Z"
            fill="url(#book3DCover)"
            stroke={ARCTIC_ICE.frost}
            strokeOpacity="0.85"
            strokeWidth="2.2"
          />

          {/* Thick Layered Page Block - LEFT */}
          <path
            d="M52 246 Q172 222 308 260 L308 280 Q172 244 46 264 Z"
            fill="url(#book3DBlockLeft)"
            stroke={ARCTIC_ICE.ice}
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          {PAGE_STACK_LINES.map(n => {
            const yOff = n * 2.5
            return (
              <path
                key={`sl-${n}`}
                d={`M${52 - n * 0.6} ${246 + yOff} Q172 ${222 + yOff} 308 ${260 + yOff}`}
                fill="none"
                stroke={dark ? '#072436' : '#104E6F'}
                strokeOpacity="0.38"
                strokeWidth="1"
              />
            )
          })}

          {/* Thick Layered Page Block - RIGHT */}
          <path
            d="M588 246 Q468 222 332 260 L332 280 Q468 244 594 264 Z"
            fill="url(#book3DBlockRight)"
            stroke={ARCTIC_ICE.ice}
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          {PAGE_STACK_LINES.map(n => {
            const yOff = n * 2.5
            return (
              <path
                key={`sr-${n}`}
                d={`M${588 + n * 0.6} ${246 + yOff} Q468 ${222 + yOff} 332 ${260 + yOff}`}
                fill="none"
                stroke={dark ? '#072436' : '#104E6F'}
                strokeOpacity="0.38"
                strokeWidth="1"
              />
            )
          })}

          {/* Broad Curved Open Page Surface - LEFT */}
          <path
            d="M316 254 C244 198, 134 190, 54 242 C104 188, 178 164, 316 226 Z"
            fill="url(#book3DPageLeft)"
            stroke={ARCTIC_ICE.mist}
            strokeOpacity="0.85"
            strokeWidth="1.6"
          />
          {/* Curved lifting upper page sheets - LEFT */}
          <path
            d="M316 246 C250 182, 162 158, 92 186 C148 148, 224 148, 316 222 Z"
            fill="url(#book3DPageLeft)"
            fillOpacity="0.86"
            stroke="#FFFFFF"
            strokeOpacity="0.78"
            strokeWidth="1.2"
          />
          <path
            d="M317 240 C262 168, 198 140, 136 154 C194 128, 254 140, 318 218 Z"
            fill="url(#book3DPageLeft)"
            fillOpacity="0.72"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="1.1"
          />

          {/* Broad Curved Open Page Surface - RIGHT */}
          <path
            d="M324 254 C396 198, 506 190, 586 242 C536 188, 462 164, 324 226 Z"
            fill="url(#book3DPageRight)"
            stroke={ARCTIC_ICE.mist}
            strokeOpacity="0.85"
            strokeWidth="1.6"
          />
          {/* Curved lifting upper page sheets - RIGHT */}
          <path
            d="M324 246 C390 182, 478 158, 548 186 C492 148, 416 148, 324 222 Z"
            fill="url(#book3DPageRight)"
            fillOpacity="0.86"
            stroke="#FFFFFF"
            strokeOpacity="0.78"
            strokeWidth="1.2"
          />
          <path
            d="M323 240 C378 168, 442 140, 504 154 C446 128, 386 140, 322 218 Z"
            fill="url(#book3DPageRight)"
            fillOpacity="0.72"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="1.1"
          />

          {/* Bright Cyan-White Glowing Center Spine Cradle */}
          <path
            d="M282 280 A38 30 0 0 1 358 280 Z"
            fill="#061D2E"
            stroke={ARCTIC_ICE.mist}
            strokeWidth="2.8"
          />
          <ellipse
            cx="320"
            cy="252"
            rx="28"
            ry="12"
            fill="#FFFFFF"
            opacity="0.96"
          />
          <ellipse
            cx="320"
            cy="252"
            rx="46"
            ry="18"
            fill={ARCTIC_ICE.frost}
            opacity="0.45"
          />
        </svg>
      </div>
    </div>
  )
})

export default GlowingBookVisual
