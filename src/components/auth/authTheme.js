export const getAuthStyles = dark =>
  dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        accent: 'text-[#91D9BA]',
        border: 'border-[#34433D]',
        primary: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
        input:
          'bg-[#151B1A] border-[#34433D] text-[#E7F0EC] placeholder:text-[#6F847A] focus:border-[#91D9BA]',
        danger: 'border-red-400/40 bg-red-500/10 text-red-300',
        success: 'border-[#91D9BA]/40 bg-[#91D9BA]/10 text-[#A9E8CB]',
        pill: 'bg-[#29483D] text-[#A9E8CB]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        muted: 'text-[#718497]',
        accent: 'text-[#55758C]',
        border: 'border-[#D4E1EC]',
        primary: 'bg-[#263746] text-white hover:bg-[#3A5267]',
        input:
          'bg-white border-[#D4E1EC] text-[#263746] placeholder:text-[#9AABBA] focus:border-[#55758C]',
        danger: 'border-red-300 bg-red-50 text-red-700',
        success: 'border-[#9FC5DF] bg-[#EAF1F7] text-[#263746]',
        pill: 'bg-[#3B5870] text-white',
      }
