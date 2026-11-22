import { getAuthStyles } from './authTheme'
import { Wordmark, ThemeToggle } from './AuthLayout'

const features = [
  {
    title: 'Timetable that knows your slots',
    text: 'Add a course code and your slots. ACADOVA shows exactly which classes you have today.',
  },
  {
    title: 'Every lecture, every topic',
    text: 'Log what was taught after each class and mark topics Pending or Completed.',
  },
  {
    title: 'Study with a plan',
    text: 'Open Study Mode to see pending topics course by course and clear them one at a time.',
  },
]

function PreviewCard({ dark }) {
  const s = getAuthStyles(dark)
  const rows = [
    { code: 'CSE2002', name: 'Data Structures and Algorithms', time: '08:30 – 10:00' },
    { code: 'MAT1003', name: 'Calculus', time: '10:05 – 11:35' },
    { code: 'CSE3001', name: 'Database Management Systems', time: '14:50 – 16:20' },
  ]
  return (
    <div className={`rounded-2xl border p-5 shadow-sm md:p-6 ${s.card}`} aria-hidden="true">
      <p className={`text-xs font-semibold tracking-widest ${s.muted}`}>TODAY&apos;S CLASSES</p>
      <div className="mt-4 space-y-3">
        {rows.map(row => (
          <div key={row.code} className={`rounded-xl border p-3.5 ${s.surface}`}>
            <div className="flex items-center justify-between gap-3">
              <span className={`text-xs font-bold ${s.accent}`}>{row.code}</span>
              <span className={`text-xs ${s.muted}`}>{row.time}</span>
            </div>
            <p className="mt-1 text-sm font-medium">{row.name}</p>
          </div>
        ))}
      </div>

      <div className={`mt-5 rounded-xl border p-4 ${s.surface}`}>
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Topics completed</span>
          <span className={s.muted}>7 of 12</span>
        </div>
        <div className={`mt-3 h-2 overflow-hidden rounded-full ${dark ? 'bg-[#151B1A]' : 'bg-[#D4E1EC]'}`}>
          <div className={`h-full w-[58%] rounded-full ${dark ? 'bg-[#91D9BA]' : 'bg-[#263746]'}`} />
        </div>
      </div>
    </div>
  )
}

export default function LandingPage({ dark, onToggleTheme, onNavigate }) {
  const s = getAuthStyles(dark)

  return (
    <div className={`min-h-screen ${s.page}`}>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 md:px-8">
        <Wordmark dark={dark} />
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle dark={dark} onToggleTheme={onToggleTheme} />
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className={`hidden rounded-xl border px-4 py-2 text-sm font-medium transition sm:block ${s.border} ${s.card}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${s.primary}`}
          >
            Sign Up
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16 md:px-8">
        <section className="grid items-center gap-10 py-10 md:grid-cols-2 md:gap-14 md:py-20">
          <div>
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold tracking-wider ${s.pill}`}>
              YOUR PERSONAL STUDY SPACE
            </span>

            <h1 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">
              Your classes, topics and study time, in one rhythm.
            </h1>

            <p className={`mt-5 max-w-lg text-base leading-7 ${s.muted}`}>
              ACADOVA keeps your timetable, lecture topics, study sessions and
              course materials together, so you always know what was taught
              and what is left to study.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className={`rounded-xl px-6 py-3 text-sm font-semibold transition ${s.primary}`}
              >
                Create free account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className={`rounded-xl border px-6 py-3 text-sm font-semibold transition ${s.border} ${s.card}`}
              >
                Login
              </button>
            </div>

            <p className={`mt-6 text-sm font-medium ${s.accent}`}>
              Your Learning. Your Rhythm. Your Growth.
            </p>
          </div>

          <PreviewCard dark={dark} />
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {features.map(feature => (
            <div key={feature.title} className={`rounded-2xl border p-6 ${s.card}`}>
              <h2 className="text-base font-semibold">{feature.title}</h2>
              <p className={`mt-2 text-sm leading-6 ${s.muted}`}>{feature.text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className={`border-t py-6 text-center text-xs ${s.border} ${s.muted}`}>
        ACADOVA · Your Learning. Your Rhythm. Your Growth.
      </footer>
    </div>
  )
}
