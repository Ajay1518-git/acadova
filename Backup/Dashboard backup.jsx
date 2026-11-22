
const classes = [
  { subject: 'Electric Circuits', code: 'EEE1001', time: '09:00 – 10:00 AM', color: 'bg-sky-500', status: 'Completed' },
  { subject: 'Probability', code: 'MAT1003', time: '11:00 – 12:00 PM', color: 'bg-blue-500', status: 'Upcoming' },
  { subject: 'Object Oriented Programming', code: 'CSE2001', time: '02:00 – 03:00 PM', color: 'bg-teal-500', status: 'Upcoming' },
]

function Dashboard({
  onOpenLectureLog,
  onOpenTimetableUpload,
  theme,
  onToggleTheme,
}) {
  const dark = theme === 'dark'

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        sidebar: 'bg-[#101615] border-[#293532]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        accent: 'text-[#91D9BA]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
        border: 'border-[#34433D]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        sidebar: 'bg-[#263746] text-white border-[#344B5D]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        muted: 'text-[#718497]',
        accent: 'text-[#55758C]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
        border: 'border-[#D4E1EC]',
      }

  return (
    <div className={`min-h-screen md:flex ${styles.page}`}>

      {/* SIDEBAR */}
      <aside className={`border-b p-6 md:min-h-screen md:w-64 md:border-b-0 md:border-r ${styles.sidebar}`}>

        <h1 className="text-2xl font-bold tracking-wider">
          ACA<span className={dark ? 'text-[#91D9BA]' : 'text-[#9FC5DF]'}>DOVA</span>
        </h1>

        <p className="mt-2 text-xs opacity-60">
          YOUR PERSONAL STUDY SPACE
        </p>

        <nav className="mt-10 flex gap-3 overflow-x-auto md:flex-col">

          {['Dashboard', 'Timetable', 'Self Study', 'Revision', 'Settings'].map((item, index) => (
            <button
              key={item}
              onClick={item === 'Timetable' ? onOpenTimetableUpload : undefined}
              className={`whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm ${
                index === 0
                  ? dark
                    ? 'bg-[#29483D] text-[#A9E8CB]'
                    : 'bg-[#3B5870] text-white'
                  : 'opacity-65 hover:bg-white/10 hover:opacity-100'
              }`}
            >
              {['⌂', '▦', '◷', '↻', '⚙'][index]} {item}
            </button>
          ))}

        </nav>

        <div className="mt-10 hidden rounded-2xl border border-white/10 bg-white/5 p-4 md:block">
          <p className="text-sm font-semibold">
            Stay consistent.
          </p>
          <p className="mt-2 text-xs leading-5 opacity-60">
            Small steps every day lead to big results.
          </p>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-5 md:p-9">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className={`text-sm ${styles.muted}`}>
              YOUR LEARNING JOURNEY
            </p>

            <h2 className="mt-1 text-2xl font-bold md:text-3xl">
              Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={onToggleTheme}
              className={`rounded-xl border px-4 py-2 text-sm transition ${styles.border} ${styles.card}`}
            >
              {dark ? '☀ Light Mode' : '☾ Dark Mode'}
            </button>

            <div className={`rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}>
              ◷ My Study Space
            </div>

          </div>
        </header>

        {/* WELCOME SECTION */}
        <section className="mt-9">

          <p className={styles.muted}>
            Welcome back!
          </p>

          <h2 className="mt-1 text-2xl font-semibold">
            Ready to make today count?
          </h2>

          <p className={`mt-2 text-sm ${styles.muted}`}>
            Your progress starts with one focused session.
          </p>

        </section>

        {/* OVERVIEW CARDS */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              title: 'Total Courses',
              value: '06',
              description: 'Your enrolled courses',
              action: undefined,
            },
            {
              title: "Today's Classes",
              value: '03',
              description: 'Classes scheduled today',
              action: undefined,
            },
            {
              title: 'Lecture Log',
              value: 'Open →',
              description: 'Manage class topics',
              action: () => onOpenLectureLog(),
            },
            {
              title: 'Upload Timetable',
              value: 'Upload →',
              description: 'Scan your college timetable',
              action: onOpenTimetableUpload,
            },
          ].map((item) => (
            <button
              key={item.title}
              onClick={item.action}
              className={`w-full rounded-2xl border p-5 text-left transition hover:-translate-y-1 ${styles.card} ${styles.border}`}
            >
              <p className={`text-sm ${styles.muted}`}>
                {item.title}
              </p>

              <h3 className="mt-3 text-3xl font-bold">
                {item.value}
              </h3>

              <p className={`mt-2 text-xs ${styles.muted}`}>
                {item.description}
              </p>
            </button>
          ))}

        </section>

        {/* TODAY'S CLASSES */}
        <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">

          <div className={`rounded-2xl border p-5 md:p-6 ${styles.card} ${styles.border}`}>

            <div className="flex items-center justify-between gap-3">

              <div>
                <h3 className="text-lg font-semibold">
                  Today's Classes
                </h3>

                <p className={`mt-1 text-xs ${styles.muted}`}>
                  Your daily academic schedule
                </p>
              </div>

              <button
                onClick={onOpenTimetableUpload}
                className={`text-xs ${styles.accent}`}
              >
                Upload Timetable →
              </button>

            </div>

            <div className="mt-6 space-y-4">

              {classes.map((item) => (

                <button
                  key={item.code}
                  onClick={() => onOpenLectureLog(item)}
                  className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition hover:-translate-y-1 ${styles.surface}`}
                >

                  <div className={`h-10 w-1 rounded-full ${item.color}`} />

                  <div className="min-w-0 flex-1">

                    <h4 className="truncate text-sm font-semibold">
                      {item.subject}
                    </h4>

                    <p className={`mt-1 text-xs ${styles.muted}`}>
                      {item.code} · {item.time}
                    </p>

                    <p className={`mt-2 text-xs ${styles.accent}`}>
                      Click to Add Lecture Topics →
                    </p>

                  </div>

                  <span className={`text-xs ${item.status === 'Completed' ? 'text-emerald-500' : styles.muted}`}>
                    {item.status}
                  </span>

                </button>

              ))}

            </div>

          </div>

          {/* FOCUS SPACE */}
          <div className={`rounded-2xl border p-6 ${styles.card} ${styles.border}`}>

            <p className={`text-sm ${styles.accent}`}>
              YOUR FOCUS SPACE
            </p>

            <h3 className="mt-4 text-2xl font-bold">
              Make time for what matters.
            </h3>

            <p className={`mt-3 text-sm leading-6 ${styles.muted}`}>
              Organize your pending topics and build a study routine that works for you.
            </p>

            <button
              onClick={() => onOpenLectureLog()}
              className={`mt-6 rounded-xl px-5 py-3 text-sm font-semibold transition ${styles.button}`}
            >
              Open Lecture Log →
            </button>

          </div>

        </section>

        {/* FOOTER */}
        <footer className={`mt-10 border-t pt-5 text-center text-xs ${styles.border} ${styles.muted}`}>
          ACADOVA · Your Learning. Your Rhythm. Your Growth.
        </footer>

      </main>
    </div>
  )
}

export default Dashboard
