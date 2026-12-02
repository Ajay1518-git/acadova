import { useEffect, useState } from 'react'
import { slotDatabase } from '../../data/slotDatabase'
import FlipClock from '../flip-clock/FlipClock'
import BrandMark from '../components/BrandMark'
import ReminderCard from '../components/ReminderCard'
import useReminders from '../hooks/useReminders'
import { loadBreakMinutes, saveBreakMinutes } from '../lib/breakSetting'

function Dashboard({
  academicCourses = [],
  lectureTopics = [],
  onToggleTopicStatus,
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

  // CLASS MODE / BREAK / STUDY MODE
  const MODE_KEY = 'acadova-mode-override'
  const BREAK_KEY = 'acadova-break-minutes'
  const EXTRA_BREAK_KEY = 'acadova-extra-break'
  const FINISHED_KEY = 'acadova-classes-finished'
  const BREAK_PRESETS = [15, 30, 45, 60]
  const DEFAULT_BREAK_MINUTES = 30
  const CLASS_LEAD_MINUTES = 30 // class mode starts this long before the first class

  const readJson = key => {
    try {
      return JSON.parse(localStorage.getItem(key))
    } catch {
      return null
    }
  }

  const writeJson = (key, value) => {
    try {
      if (value === null) {
        localStorage.removeItem(key)
      } else {
        localStorage.setItem(key, JSON.stringify(value))
      }
    } catch {
      // storage unavailable: the choice just lasts until the page reloads
    }
  }

  // Break length the student chose. It stays the same until he changes it.
  const [breakMinutes, setBreakMinutes] = useState(() => {
    const saved = Number(readJson(BREAK_KEY))
    return saved >= 5 && saved <= 180 ? saved : DEFAULT_BREAK_MINUTES
  })

  // A break started by hand: { startAt, minutes, kind: 'finished' | 'extra' }
  const [extraBreak, setExtraBreak] = useState(() => readJson(EXTRA_BREAK_KEY))

  // A manual Class / Study choice: { date, mode, from }
  const [modeOverride, setModeOverride] = useState(() => readJson(MODE_KEY))

  // The day the student pressed "Classes Finished" (skips the automatic after-class break)
  const [finishedDate, setFinishedDate] = useState(() => readJson(FINISHED_KEY))

  const [showBreakPicker, setShowBreakPicker] = useState(false)
  const [customMinutes, setCustomMinutes] = useState('')

  // The cloud copy of the break length wins, so every device shows the same value.
  // If nothing is saved in the cloud yet, this device's saved value is uploaded.
  useEffect(() => {
    let cancelled = false

    const syncBreakLength = async () => {
      try {
        const cloudValue = await loadBreakMinutes()

        if (cancelled) return

        if (cloudValue >= 5 && cloudValue <= 180) {
          setBreakMinutes(cloudValue)
          writeJson(BREAK_KEY, cloudValue)
        } else {
          const localValue = Number(readJson(BREAK_KEY))

          if (localValue >= 5 && localValue <= 180) {
            await saveBreakMinutes(localValue)
          }
        }
      } catch (error) {
        console.error('Break length sync failed:', error)
      }
    }

    syncBreakLength()

    return () => {
      cancelled = true
    }
    // runs once when the dashboard opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const todayKey = `${clockTime.getFullYear()}-${String(
    clockTime.getMonth() + 1
  ).padStart(2, '0')}-${String(clockTime.getDate()).padStart(2, '0')}`

  const nowTime = `${clockHours}:${clockMinutes}`
  const isWeekend = today === 'Saturday' || today === 'Sunday'

  const toMinutes = time => {
    const [h, m] = String(time).split(':').map(Number)
    return h * 60 + m
  }

  const nowMs = clockTime.getTime()
  const nowSeconds =
    clockTime.getHours() * 3600 +
    clockTime.getMinutes() * 60 +
    clockTime.getSeconds()

  const hasClassesToday = !isWeekend && todayClasses.length > 0

  const firstClassStartMin = hasClassesToday
    ? Math.min(...todayClasses.map(item => toMinutes(item.startTime)))
    : 0
  const lastClassEndMin = hasClassesToday
    ? Math.max(...todayClasses.map(item => toMinutes(item.endTime)))
    : 0

  const classModeStartSec = (firstClassStartMin - CLASS_LEAD_MINUTES) * 60
  const classEndSec = lastClassEndMin * 60
  const breakEndSec = classEndSec + breakMinutes * 60

  // Timeline for a class day:
  // before (first class - 30 min): study | until last class ends: class
  // after the last class: break (your chosen length) | after that: study
  let autoMode = 'study'

  if (hasClassesToday) {
    if (nowSeconds >= classModeStartSec && nowSeconds < classEndSec) {
      autoMode = 'class'
    } else if (nowSeconds >= classEndSec && nowSeconds < breakEndSec) {
      autoMode = 'break'
    }
  }

  // Classes already ended early today: no second automatic break afterwards.
  if (autoMode === 'break' && finishedDate === todayKey) {
    autoMode = 'study'
  }

  const beforeClasses = hasClassesToday && nowSeconds < classModeStartSec

  // A break started by hand is active until its timer runs out.
  const extraEndMs = extraBreak
    ? extraBreak.startAt + extraBreak.minutes * 60000
    : 0
  const extraActive = Boolean(extraBreak) && nowMs < extraEndMs

  // A manual choice only lasts until the automatic mode changes by itself.
  // (An old choice without "from" is ignored.)
  const overrideValid =
    Boolean(modeOverride) &&
    modeOverride.date === todayKey &&
    modeOverride.from === autoMode

  const mode = extraActive
    ? 'break'
    : overrideValid
      ? modeOverride.mode
      : autoMode

  const breakKind = extraActive ? extraBreak.kind : 'auto'

  const breakSecondsLeft = extraActive
    ? Math.max(0, Math.ceil((extraEndMs - nowMs) / 1000))
    : Math.max(0, breakEndSec - nowSeconds)

  const activeBreakLength = extraActive ? extraBreak.minutes : breakMinutes

  // Phone notifications (Android app only)
  const reminders = useReminders({
    academicCourses,
    breakMinutes,
    breakEndAt: extraActive ? extraEndMs : 0,
  })

  const switchMode = nextMode => {
    const value = { date: todayKey, mode: nextMode, from: autoMode }
    setModeOverride(value)
    writeJson(MODE_KEY, value)
  }

  const startBreak = (minutes, kind) => {
    const value = { startAt: Date.now(), minutes, kind }
    setExtraBreak(value)
    writeJson(EXTRA_BREAK_KEY, value)
    setShowBreakPicker(false)

    // Classes finished early: after the break the student goes to Study Mode.
    if (kind === 'finished') {
      setFinishedDate(todayKey)
      writeJson(FINISHED_KEY, todayKey)
      switchMode('study')
    }
  }

  const endBreak = () => {
    setExtraBreak(null)
    writeJson(EXTRA_BREAK_KEY, null)
    switchMode('study')
  }

  const goClassMode = () => {
    setExtraBreak(null)
    writeJson(EXTRA_BREAK_KEY, null)
    setFinishedDate(null)
    writeJson(FINISHED_KEY, null)
    switchMode('class')
  }

  const changeBreakLength = value => {
    if (!Number.isFinite(value)) return

    const minutes = Math.min(180, Math.max(5, Math.round(value)))

    // A one-off break only changes itself. Every other break changes the saved default too.
    if (!extraActive || extraBreak.kind !== 'extra') {
      setBreakMinutes(minutes)
      writeJson(BREAK_KEY, minutes)

      saveBreakMinutes(minutes).catch(error =>
        console.error('Saving break length failed:', error)
      )
    }

    if (extraActive) {
      const next = { ...extraBreak, minutes }
      setExtraBreak(next)
      writeJson(EXTRA_BREAK_KEY, next)
    }
  }

  const applyCustomBreak = () => {
    const minutes = Number(customMinutes)

    if (Number.isFinite(minutes) && minutes >= 5 && minutes <= 180) {
      changeBreakLength(minutes)
      setCustomMinutes('')
    }
  }

  const classStatus = item => {
    if (nowTime < item.startTime) return 'Upcoming'
    if (nowTime >= item.endTime) return 'Done'
    return 'Ongoing'
  }

  const ongoingClass = todayClasses.find(item => classStatus(item) === 'Ongoing')
  const upcomingClass = todayClasses.find(item => classStatus(item) === 'Upcoming')

  const classStatusText = ongoingClass
    ? `In progress: ${ongoingClass.code} until ${ongoingClass.endTime}`
    : upcomingClass
      ? `Next class: ${upcomingClass.code} at ${upcomingClass.startTime}`
      : 'All classes are over for today.'

  // One entry per course taught today (a course can have several slots)
  const todayCourses = []

  todayClasses.forEach(item => {
    if (!todayCourses.some(course => course.code === item.code)) {
      todayCourses.push(item)
    }
  })

  const topicsForCourse = course =>
    lectureTopics.filter(
      item =>
        item.date === todayKey &&
        (item.courseId === course.id || item.code === course.code)
    )

  const pendingTopics = lectureTopics.filter(item => item.status === 'Pending')
  const pendingCount = pendingTopics.length

  // Pending topics grouped by course, newest topics first
  const pendingGroups = []

  ;[...pendingTopics]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .forEach(item => {
      const key = item.code || item.courseId

      let group = pendingGroups.find(entry => entry.key === key)

      if (!group) {
        const course = academicCourses.find(
          entry => entry.id === item.courseId || entry.code === item.code
        )

        group = {
          key,
          code: course?.code || item.code || 'Course',
          name: course?.name || '',
          topics: [],
        }

        pendingGroups.push(group)
      }

      group.topics.push(item)
    })

  // Class mode shows classes first. Break and Study mode show the focus space first.
  const classFirst = mode === 'class'

  const welcomeTitle =
    mode === 'class'
      ? "Ready for today's classes?"
      : mode === 'break'
        ? 'Ready for a breather?'
        : isWeekend
          ? 'Weekend study time.'
          : beforeClasses
            ? 'Study time before classes.'
            : 'Classes are done. Time to study.'

  const welcomeText =
    mode === 'class'
      ? classStatusText
      : mode === 'break'
        ? 'Next up: Study Mode'
        : pendingCount > 0
          ? `${pendingCount} pending topic${pendingCount === 1 ? '' : 's'} waiting for you.`
          : 'No pending topics. Review something or take a break.'

  const modeLabel =
    mode === 'class' ? 'CLASS MODE' : mode === 'break' ? 'BREAK' : 'STUDY MODE'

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

        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-wider">
          <BrandMark
            size={30}
            star={dark ? '#E7F0EC' : '#EAF1F7'}
            ring={dark ? '#91D9BA' : '#9FC5DF'}
            bg={dark ? '#101615' : '#263746'}
          />

          <span>
            ACA<span className={dark ? 'text-[#91D9BA]' : 'text-[#9FC5DF]'}>DOVA</span>
          </span>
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
            {welcomeTitle}
          </h2>

          <p className={`mt-2 text-sm ${styles.muted}`}>
            {welcomeText}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wider ${
                dark ? 'bg-[#29483D] text-[#A9E8CB]' : 'bg-[#3B5870] text-white'
              }`}
            >
              {modeLabel}
            </span>

            {mode === 'class' ? (
              <button
                onClick={() => startBreak(breakMinutes, 'finished')}
                className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${styles.border} ${styles.card}`}
              >
                Classes Finished →
              </button>
            ) : (
              <>
                {todayClasses.length > 0 && (
                  <button
                    onClick={goClassMode}
                    className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${styles.border} ${styles.card}`}
                  >
                    ← Back to Class Mode
                  </button>
                )}

                {mode === 'study' && (
                  <button
                    onClick={() => setShowBreakPicker(open => !open)}
                    className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${styles.border} ${styles.card}`}
                  >
                    Take a break
                  </button>
                )}
              </>
            )}
          </div>

          {/* BREAK PICKER (study mode): choose how long this break lasts */}
          {showBreakPicker && mode === 'study' && (
            <div className={`mt-4 max-w-md rounded-xl border p-4 ${styles.card} ${styles.border}`}>
              <p className="text-sm font-semibold">How long a break?</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {BREAK_PRESETS.map(minutes => (
                  <button
                    key={minutes}
                    onClick={() => startBreak(minutes, 'extra')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${styles.border} ${styles.surface}`}
                  >
                    {minutes} min
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={customMinutes}
                  onChange={event => setCustomMinutes(event.target.value)}
                  placeholder="Custom (min)"
                  className={`w-32 rounded-lg border p-2 text-xs outline-none ${
                    dark
                      ? 'border-[#34433D] bg-[#151B1A] text-[#E7F0EC]'
                      : 'border-[#D4E1EC] bg-white text-[#263746]'
                  }`}
                />

                <button
                  onClick={() => {
                    const minutes = Number(customMinutes)

                    if (Number.isFinite(minutes) && minutes >= 5 && minutes <= 180) {
                      startBreak(Math.round(minutes), 'extra')
                      setCustomMinutes('')
                    }
                  }}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${styles.button}`}
                >
                  Start
                </button>
              </div>

              <p className={`mt-2 text-xs ${styles.muted}`}>
                You return to Study Mode when the timer ends.
              </p>
            </div>
          )}

        </section>

        {/* BREAK CARD */}
        {mode === 'break' && (
          <section className={`mt-8 rounded-2xl border p-5 text-center md:p-6 ${styles.card} ${styles.border}`}>

            <h3 className="text-lg font-semibold">
              {breakKind === 'extra' ? 'Break time' : 'Classes done for today'}
            </h3>

            <p className={`mt-1 text-sm ${styles.muted}`}>
              {breakKind === 'extra'
                ? 'Take your time and recharge.'
                : 'Nice work, take a breather.'}
            </p>

            {/* data-theme makes the flip clock follow the app's light / dark theme */}
            <div className="mx-auto mt-6 max-w-md" data-theme={dark ? 'dark' : 'light'}>
              <FlipClock seconds={breakSecondsLeft} />
            </div>

            <p className="mt-6 text-xl font-semibold">
              {Math.ceil(breakSecondsLeft / 60)} min left
            </p>

            <p className={`text-xs ${styles.muted}`}>
              until study mode
            </p>

            {/* BREAK LENGTH */}
            <div className="mx-auto mt-6 max-w-md text-left">
              <p className={`text-xs font-semibold tracking-widest ${styles.muted}`}>
                BREAK LENGTH
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {BREAK_PRESETS.map(minutes => (
                  <button
                    key={minutes}
                    onClick={() => changeBreakLength(minutes)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      activeBreakLength === minutes
                        ? `${styles.button} border-transparent`
                        : `${styles.border} ${styles.surface}`
                    }`}
                  >
                    {minutes} min
                  </button>
                ))}

                <input
                  type="number"
                  min="5"
                  max="180"
                  value={customMinutes}
                  onChange={event => setCustomMinutes(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter') applyCustomBreak()
                  }}
                  placeholder="Custom"
                  className={`w-24 rounded-lg border p-2 text-xs outline-none ${
                    dark
                      ? 'border-[#34433D] bg-[#151B1A] text-[#E7F0EC]'
                      : 'border-[#D4E1EC] bg-white text-[#263746]'
                  }`}
                />

                <button
                  onClick={applyCustomBreak}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${styles.border} ${styles.surface}`}
                >
                  Set
                </button>
              </div>

              <p className={`mt-2 text-xs ${styles.muted}`}>
                {breakKind === 'extra'
                  ? 'This break only.'
                  : 'Saved as your default break. It stays until you change it.'}
              </p>
            </div>

            <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3">
              <div className={`rounded-xl border p-3 ${styles.surface}`}>
                <p className="text-xl font-semibold">{todayClasses.length}</p>
                <p className={`text-xs ${styles.muted}`}>classes attended</p>
              </div>

              <div className={`rounded-xl border p-3 ${styles.surface}`}>
                <p className="text-xl font-semibold">{pendingCount}</p>
                <p className={`text-xs ${styles.muted}`}>pending topics</p>
              </div>
            </div>

            <button
              onClick={endBreak}
              className={`mt-6 w-full max-w-md rounded-xl px-5 py-3 text-sm font-semibold transition ${styles.button}`}
            >
              Start studying →
            </button>

          </section>
        )}

        {/* TODAY'S CLASSES + FOCUS SPACE */}
        <section className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">

          {/* TODAY'S CLASSES */}
          <div className={`rounded-2xl border p-5 md:p-6 ${styles.card} ${styles.border} ${classFirst ? 'order-1' : 'order-2'}`}>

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
                todayClasses.map((course) => (
                  <button
                    key={`${course.code}-${course.slot}`}
                    onClick={() => onOpenLectureLog(course)}
                    className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition hover:-translate-y-1 ${styles.surface} ${classStatus(course) === 'Done' ? 'opacity-60' : ''}`}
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

                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`text-[10px] font-semibold tracking-wider ${
                          classStatus(course) === 'Ongoing' ? styles.accent : styles.muted
                        }`}
                      >
                        {classStatus(course).toUpperCase()}
                      </span>

                      <span className={`text-xs ${styles.accent}`}>
                        Add Topics →
                      </span>
                    </div>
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
          <div className={`rounded-2xl border p-6 ${styles.card} ${styles.border} ${classFirst ? 'order-2' : 'order-1'}`}>

            <p className={`text-sm ${styles.accent}`}>
              YOUR FOCUS SPACE
            </p>

            <h3 className="mt-4 text-2xl font-bold">
              Make time for what matters.
            </h3>

            <p className={`mt-3 text-sm leading-6 ${styles.muted}`}>
              Organize your pending topics and build a study routine that works for you.
            </p>

            <p className="mt-4 text-sm font-semibold">
              {pendingCount} pending topic{pendingCount === 1 ? '' : 's'}
            </p>

            <button
              onClick={onOpenStudyMode}
              className={`mt-6 rounded-xl px-5 py-3 text-sm font-semibold transition ${styles.button}`}
            >
              Start Studying →
            </button>

            {mode !== 'class' && (
              <div className="mt-8">
                <p className={`text-xs font-semibold tracking-widest ${styles.muted}`}>
                  PENDING TOPICS
                </p>

                {pendingGroups.length > 0 ? (
                  <div className="mt-4 space-y-4">
                    {pendingGroups.map(group => (
                      <div
                        key={group.key}
                        className={`rounded-xl border p-4 ${styles.surface}`}
                      >
                        <p className="text-sm font-semibold">
                          {group.code}
                          {group.name ? ` — ${group.name}` : ''}
                        </p>

                        <ul className="mt-3 space-y-2">
                          {group.topics.map(item => (
                            <li key={item.id} className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={item.status === 'Completed'}
                                onChange={() => onToggleTopicStatus?.(item.id)}
                                className={`h-4 w-4 shrink-0 cursor-pointer ${
                                  dark ? 'accent-[#91D9BA]' : 'accent-[#263746]'
                                }`}
                              />

                              <span className="min-w-0 flex-1 text-sm">
                                {item.topic}
                              </span>

                              <span className={`shrink-0 text-xs ${styles.muted}`}>
                                {item.date === todayKey ? 'Today' : item.date}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`mt-4 text-sm ${styles.muted}`}>
                    No pending topics. Nice work!
                  </p>
                )}
              </div>
            )}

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

        {/* CLASS REMINDERS */}
        <ReminderCard reminders={reminders} styles={styles} />

        {/* FOOTER */}
        <footer className={`mt-10 border-t pt-5 text-center text-xs ${styles.border} ${styles.muted}`}>
          ACADOVA · Your Learning. Your Rhythm. Your Growth.
        </footer>

      </main>

    </div>
  )
}

export default Dashboard
