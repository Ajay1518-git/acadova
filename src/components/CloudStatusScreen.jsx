export default function CloudStatusScreen({ status, dark, onRetry, onLogout }) {
  const page = dark ? 'bg-[#151B1A] text-[#E7F0EC]' : 'bg-[#EAF1F7] text-[#263746]'
  const card = dark ? 'bg-[#1D2724] border-[#34433D]' : 'bg-white border-[#D4E1EC]'
  const muted = dark ? 'text-[#9BAFA6]' : 'text-[#718497]'
  const button = dark
    ? 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]'
    : 'bg-[#263746] text-white hover:bg-[#3A5267]'

  return (
    <div className={`flex min-h-screen items-center justify-center p-6 ${page}`}>
      <div className={`w-full max-w-sm rounded-2xl border p-6 text-center ${card}`}>
        {status === 'error' ? (
          <>
            <h1 className="text-lg font-bold">Could not load your data</h1>
            <p className={`mt-2 text-sm leading-6 ${muted}`}>
              Check your internet connection and try again. Your data is safe.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" onClick={onRetry} className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${button}`}>
                Try again
              </button>
              <button type="button" onClick={onLogout} className={`rounded-xl border px-5 py-2.5 text-sm ${dark ? 'border-[#34433D]' : 'border-[#D4E1EC]'}`}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-lg font-bold">Loading your data...</h1>
            <p className={`mt-2 text-sm ${muted}`}>Syncing your courses and topics.</p>
          </>
        )}
      </div>
    </div>
  )
}
