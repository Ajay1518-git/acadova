
const classes = [
  { subject: 'Electric Circuits', code: 'EEE1001', time: '09:00 – 10:00 AM', color: 'bg-purple-500', status: 'Completed' },
  { subject: 'Probability', code: 'MAT1003', time: '11:00 – 12:00 PM', color: 'bg-blue-500', status: 'Upcoming' },
  { subject: 'Object Oriented Programming', code: 'CSE2001', time: '02:00 – 03:00 PM', color: 'bg-emerald-500', status: 'Upcoming' },
]

function Dashboard({ onOpenLectureLog }) {
  return (
    <div className="min-h-screen bg-[#0B0B12] text-white md:flex">

      <aside className="border-b border-white/10 p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <h1 className="text-2xl font-bold tracking-wider">
          ACA<span className="text-purple-400">DOVA</span>
        </h1>

        <p className="mt-2 text-xs text-gray-500">YOUR PERSONAL STUDY SPACE</p>

        <nav className="mt-10 flex gap-3 overflow-x-auto md:flex-col">
          {['Dashboard', 'Timetable', 'Self Study', 'Revision', 'Settings'].map((item, index) => (
            <button
              key={item}
              className={`whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm ${
                index === 0
                  ? 'bg-purple-600/20 text-purple-300'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {['⌂', '▦', '◷', '↻', '⚙'][index]} {item}
            </button>
          ))}
        </nav>

        <div className="mt-10 hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:block">
          <p className="text-sm font-semibold">Stay consistent.</p>
          <p className="mt-2 text-xs leading-5 text-gray-500">
            Small steps every day lead to big results.
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-9">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">YOUR LEARNING JOURNEY</p>
            <h2 className="mt-1 text-2xl font-bold md:text-3xl">Dashboard</h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-gray-300">
            ◷ My Study Space
          </div>
        </header>

        <section className="mt-9">
          <p className="text-gray-400">Welcome back!</p>
          <h2 className="mt-1 text-2xl font-semibold">
            Ready to make today count?
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Your progress starts with one focused session.
          </p>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ['Total Courses', '06', 'Your enrolled courses'],
            ["Today's Classes", '03', 'Classes scheduled today'],
            ['Lecture Log', 'Open →', "Manage today's and previous class topics"],
          ].map(([title, value, description]) => (
<button
  key={title}
  onClick={title === 'Lecture Log' ? onOpenLectureLog : undefined}
  className="w-full rounded-2xl border border-white/10 bg-[#12121D] p-5 text-left transition hover:border-purple-500/40"
>
              <p className="text-sm text-gray-400">{title}</p>
              <h3 className="mt-3 text-3xl font-bold">{value}</h3>
              <p className="mt-2 text-xs text-gray-500">{description}</p>
              </button>
          ))}
        </section>

        <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-[#12121D] p-5 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold">Today's Classes</h3>
                <p className="mt-1 text-xs text-gray-500">Your daily academic schedule</p>
              </div>
              <span className="text-xs text-purple-300">View all →</span>
            </div>

            <div className="mt-6 space-y-4">
              {classes.map((item) => (
                <div key={item.code} className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4">
                  <div className={`h-10 w-1 rounded-full ${item.color}`} />
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-semibold">{item.subject}</h4>
                    <p className="mt-1 text-xs text-gray-500">{item.code} · {item.time}</p>
                  </div>
                  <span className={`text-xs ${item.status === 'Completed' ? 'text-emerald-400' : 'text-gray-400'}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-600/20 to-[#12121D] p-6">
            <p className="text-sm text-purple-300">YOUR FOCUS SPACE</p>
            <h3 className="mt-4 text-2xl font-bold">Make time for what matters.</h3>
            <p className="mt-3 text-sm leading-6 text-gray-400">
              Organize your pending topics and build a study routine that works for you.
            </p>
            <button className="mt-6 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500">
              Start Studying →
            </button>
          </div>
        </section>

        <footer className="mt-10 border-t border-white/10 pt-5 text-center text-xs text-gray-600">
          ACADOVA · Your Learning. Your Rhythm. Your Growth.
        </footer>
      </main>
    </div>
  )
}

export default Dashboard
