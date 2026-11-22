
import { useEffect, useState } from 'react'
import { slotDatabase } from '../../data/slotDatabase'

function Dashboard({
  academicCourses = [],
  onOpenLectureLog,
  onOpenStudyMode,
  onOpenTimetableUpload,
  onOpenSettings,
  theme,
  onToggleTheme,
}) {
  const dark = theme === 'dark'
  const [clockTime, setClockTime] = useState(new Date())

useEffect(() => {
  const timer = setInterval(() => {
    setClockTime(new Date())
  }, 1000)

  return () => clearInterval(timer)
}, [])

const clockHours = String(clockTime.getHours()).padStart(2, '0')
const clockMinutes = String(clockTime.getMinutes()).padStart(2, '0')
const clockSeconds = String(clockTime.getSeconds()).padStart(2, '0')
  const today = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
}).format(new Date())

const todayClasses = academicCourses
  .flatMap(course =>
    course.slots.map(slot => {
      const details = slotDatabase[slot]

      if (!details || details.day !== today) {
        return null
      }

      return {
        ...course,
        slot,
        ...details,
      }
    })
  )
  .filter(Boolean)
  .sort((a, b) => a.startTime.localeCompare(b.startTime))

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

  const navigation = [
    { label: 'Dashboard', icon: '⌂', action: undefined, active: true },
    { label: 'Timetable', icon: '▦', action: onOpenTimetableUpload },
    { label: 'Study Mode', icon: '◷', action: onOpenStudyMode },
    { label: 'Lecture Log', icon: '▤', action: () => onOpenLectureLog() },
    { label: 'Settings', icon: '⚙', action: onOpenSettings },
  ]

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
          {navigation.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className={`whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm transition ${
                item.active
                  ? dark
                    ? 'bg-[#29483D] text-[#A9E8CB]'
                    : 'bg-[#3B5870] text-white'
                  : 'opacity-65 hover:bg-white/10 hover:opacity-100'
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-10 hidden rounded-2xl border border-white/10 bg-white/5 p-4 md:block">
          <p className="text-sm font-semibold">Stay consistent.</p>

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

            <div className="flex items-center gap-1.5 sm:gap-2">

  {[
    { label: 'HRS', value: clockHours },
    { label: 'MIN', value: clockMinutes },
    { label: 'SEC', value: clockSeconds },
  ].map((unit) => (
    <div key={unit.label} className="flex flex-col items-center">

      <div className="flex gap-0.5">
        {unit.value.split('').map((digit, index) => (
          <div
            key={`${unit.label}-${index}-${digit}-${unit.value}`}
            className={`flip-digit flex h-10 w-7 items-center justify-center rounded-md border text-lg font-bold tabular-nums sm:h-12 sm:w-9 sm:text-xl ${
              dark
                ? 'border-[#34433D] bg-[#222E2A] text-[#91D9BA]'
                : 'border-[#D4E1EC] bg-white text-[#263746]'
            }`}
          >
            {digit}
          </div>
        ))}
      </div>

      <span className={`mt-1 text-[9px] font-semibold tracking-widest ${styles.muted}`}>
        {unit.label}
      </span>

    </div>
  ))}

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

        {/* TODAY'S CLASSES + FOCUS SPACE */}
        <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">

          {/* TODAY'S CLASSES */}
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
                View all →
              </button>

            </div>

            <div className="mt-6 space-y-4">

              {todayClasses.length > 0 ? (
  todayClasses.map((course, index) => (
    <button
      key={`${course.code}-${course.slot}`}
      onClick={() => onOpenLectureLog(course)}
      className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition hover:-translate-y-1 ${styles.surface}`}
    >
      <div className="h-10 w-1 rounded-full bg-sky-500" />

      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-semibold">
          {course.code} — {course.name}
        </h4>

        <p className={`mt-1 text-xs ${styles.muted}`}>
          {[
            course.slot,
            `${course.startTime} – ${course.endTime}`,
            course.room ? `Room ${course.room}` : '',
            course.venue,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>

      <span className={`text-xs ${styles.accent}`}>
        Add Topics →
      </span>
    </button>
  ))
) : (
  <p className={`py-6 text-center text-sm ${styles.muted}`}>
    No classes scheduled for today.
  </p>
)}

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
              onClick={onOpenStudyMode}
              className={`mt-6 rounded-xl px-5 py-3 text-sm font-semibold transition ${styles.button}`}
            >
              Start Studying →
            </button>

          </div>

        </section>

        {/* SUMMARY CARDS */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

         {[
  ['Total Courses', academicCourses.length, 'Your enrolled courses'],
  ["Today's Classes", todayClasses.length, 'Classes scheduled today'],
  ['Lecture Log', 'Open →', "Manage today's and previous class topics"],
].map(([title, value, description]) => (

            <button
              key={title}
              onClick={title === 'Lecture Log' ? onOpenLectureLog : undefined}
              className={`w-full rounded-2xl border p-5 text-left transition hover:-translate-y-1 ${styles.card} ${styles.border}`}
            >

              <p className={`text-sm ${styles.muted}`}>
                {title}
              </p>

              <h3 className="mt-3 text-3xl font-bold">
                {value}
              </h3>

              <p className={`mt-2 text-xs ${styles.muted}`}>
                {description}
              </p>

            </button>

          ))}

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
