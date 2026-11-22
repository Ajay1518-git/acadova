export default function ConfigMissing() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#EAF1F7] p-6 text-[#263746]">
      <div className="max-w-md rounded-2xl border border-[#D4E1EC] bg-white p-6">
        <h1 className="text-xl font-bold">Supabase is not configured</h1>
        <p className="mt-3 text-sm leading-6 text-[#718497]">
          Create a file named <code>.env.local</code> in the project root with
          <code> VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>
          (see <code>.env.example</code>), then restart the dev server.
        </p>
      </div>
    </div>
  )
}
