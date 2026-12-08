export const ARCTIC_ICE = {
  deep: '#0B2A3D',
  ocean: '#104E6F',
  cyan: '#1E7EA0',
  frost: '#4DB6D6',
  ice: '#A9E4F7',
  mist: '#E6F8FF',
}

export const getAuthStyles = dark =>
  dark
    ? {
        themeClass: 'acadova-auth-dark',
        page: 'bg-[#0B2A3D] text-[#E6F8FF]',
        card: 'bg-[#104E6F]/40 border-[#A9E4F7]/20 backdrop-blur-xl shadow-[0_18px_50px_rgba(6,20,30,0.45)]',
        surface: 'bg-[#0B2A3D]/60 border-[#A9E4F7]/15',
        muted: 'text-[#A9E4F7]/75',
        accent: 'text-[#4DB6D6]',
        border: 'border-[#A9E4F7]/20',
        primary:
          'bg-gradient-to-r from-[#1E7EA0] to-[#4DB6D6] text-[#0B2A3D] font-semibold hover:brightness-110 shadow-[0_8px_24px_rgba(77,182,214,0.28)]',
        input:
          'bg-[#0B2A3D]/65 border-[#A9E4F7]/20 text-[#E6F8FF] placeholder:text-[#A9E4F7]/45 focus:border-[#4DB6D6]',
        danger: 'border-red-400/40 bg-red-500/15 text-red-200',
        success: 'border-[#4DB6D6]/45 bg-[#1E7EA0]/25 text-[#E6F8FF]',
        pill: 'bg-[#1E7EA0]/35 text-[#A9E4F7] border border-[#A9E4F7]/25',
      }
    : {
        themeClass: 'acadova-auth-light',
        page: 'bg-[#E6F8FF] text-[#0B2A3D]',
        card: 'bg-white/75 border-[#1E7EA0]/20 backdrop-blur-xl shadow-[0_18px_50px_rgba(11,42,61,0.08)]',
        surface: 'bg-[#E6F8FF]/70 border-[#1E7EA0]/15',
        muted: 'text-[#104E6F]/75',
        accent: 'text-[#1E7EA0]',
        border: 'border-[#1E7EA0]/20',
        primary:
          'bg-gradient-to-r from-[#0B2A3D] to-[#104E6F] text-[#E6F8FF] font-semibold hover:brightness-110 shadow-[0_8px_24px_rgba(11,42,61,0.2)]',
        input:
          'bg-white/85 border-[#1E7EA0]/25 text-[#0B2A3D] placeholder:text-[#104E6F]/45 focus:border-[#1E7EA0]',
        danger: 'border-red-300 bg-red-50/90 text-red-700',
        success: 'border-[#4DB6D6]/50 bg-[#A9E4F7]/30 text-[#0B2A3D]',
        pill: 'bg-[#104E6F] text-[#E6F8FF]',
      }
