import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { slotDatabase } from '../../data/slotDatabase'

// Reminders are real phone notifications, so they only exist in the Android app.
export const isNativeApp = () => Capacitor.isNativePlatform()

const CHANNEL_ID = 'acadova-reminders'
const LEAD_MINUTES = 5
const DAYS_AHEAD = 10 // reminders are planned this many days ahead each time the app opens

// Notification id ranges, so we can replace our own reminders without touching anything else.
const CLASS_ID_MIN = 100000000
const CLASS_ID_MAX = 199999999
const BREAK_END_ID = 200000000
const TEST_ID = 300000000

const hashId = text => {
  let hash = 0

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 90000000
  }

  return CLASS_ID_MIN + hash
}

const toMinutes = time => {
  const [hours, minutes] = String(time).split(':').map(Number)
  return hours * 60 + minutes
}

const dayName = date =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date)

const dateKey = date =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

const ensureChannel = async () => {
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Class reminders',
      description: 'Class, break and study time reminders',
      importance: 4,
      visibility: 1,
      vibration: true,
    })
  } catch {
    // channels only exist on Android 8+; ignore elsewhere
  }
}

// ---------- permissions ----------
export const getPermissionState = async () => {
  const status = await LocalNotifications.checkPermissions()
  return status.display
}

export const ensurePermission = async (ask = false) => {
  let state = await getPermissionState()

  if ((state === 'prompt' || state === 'prompt-with-rationale') && ask) {
    const result = await LocalNotifications.requestPermissions()
    state = result.display
  }

  return state === 'granted'
}

export const getExactAlarmAllowed = async () => {
  try {
    const result = await LocalNotifications.checkExactNotificationSetting()
    return result.exact_alarm === 'granted'
  } catch {
    return true
  }
}

export const openExactAlarmSettings = async () => {
  try {
    await LocalNotifications.changeExactNotificationSetting()
  } catch {
    // not available on this phone
  }
}

// ---------- class reminders ----------
export const cancelClassReminders = async () => {
  const pending = await LocalNotifications.getPending()

  const ids = pending.notifications
    .filter(item => item.id >= CLASS_ID_MIN && item.id <= CLASS_ID_MAX)
    .map(item => ({ id: item.id }))

  if (ids.length) {
    await LocalNotifications.cancel({ notifications: ids })
  }
}

export const scheduleClassReminders = async (courses, breakMinutes) => {
  await ensureChannel()
  await cancelClassReminders()

  const entries = []

  courses.forEach(course => {
    ;(course.slots || []).forEach(slot => {
      const details = slotDatabase[slot]

      if (details) entries.push({ course, slot, ...details })
    })
  })

  if (!entries.length) return 0

  const notifications = []
  const now = new Date()

  for (let offset = 0; offset < DAYS_AHEAD; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    const day = dayName(date)
    const dayEntries = entries.filter(entry => entry.day === day)

    if (!dayEntries.length) continue

    const add = (key, minutes, title, body) => {
      const when = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        Math.floor(minutes / 60),
        minutes % 60
      )

      if (when.getTime() <= Date.now()) return

      notifications.push({
        id: hashId(`${key}:${dateKey(date)}`),
        title,
        body,
        channelId: CHANNEL_ID,
        schedule: { at: when, allowWhileIdle: true },
      })
    }

    // 5 minutes before every class starts
    dayEntries.forEach(entry => {
      add(
        `start:${entry.slot}:${entry.course.code}`,
        toMinutes(entry.startTime) - LEAD_MINUTES,
        `${entry.course.code} starts in ${LEAD_MINUTES} min`,
        [
          entry.course.name,
          `${entry.startTime} – ${entry.endTime}`,
          entry.course.room ? `Room ${entry.course.room}` : '',
          entry.course.venue,
        ]
          .filter(Boolean)
          .join(' · ')
      )
    })

    // Weekends are plain study days, so the end and study reminders are for weekdays only.
    if (day === 'Saturday' || day === 'Sunday') continue

    const lastEnd = Math.max(...dayEntries.map(entry => toMinutes(entry.endTime)))
    const lastEntry = dayEntries.find(entry => toMinutes(entry.endTime) === lastEnd)

    // 5 minutes before the last class ends
    add(
      'last-end',
      lastEnd - LEAD_MINUTES,
      `${lastEntry.course.code} ends in ${LEAD_MINUTES} min`,
      'Your last class of the day is about to finish. A break comes next.'
    )

    // 5 minutes before Study Mode starts (after the break)
    const lead = Math.min(LEAD_MINUTES, breakMinutes)

    add(
      'study-start',
      lastEnd + breakMinutes - lead,
      `Study Mode starts in ${lead} min`,
      'Your break is almost over. Your pending topics are waiting.'
    )
  }

  if (notifications.length) {
    await LocalNotifications.schedule({ notifications })
  }

  return notifications.length
}

// ---------- break end (one-off) ----------
export const cancelBreakEnd = async () => {
  await LocalNotifications.cancel({ notifications: [{ id: BREAK_END_ID }] })
}

export const scheduleBreakEnd = async endAtMs => {
  await ensureChannel()
  await cancelBreakEnd()

  const remaining = endAtMs - Date.now()

  if (remaining <= 0) return

  const early = remaining > LEAD_MINUTES * 60000

  await LocalNotifications.schedule({
    notifications: [
      {
        id: BREAK_END_ID,
        title: early ? `Break ends in ${LEAD_MINUTES} min` : 'Break is over',
        body: early
          ? 'Study Mode starts soon.'
          : 'Time to get back to studying.',
        channelId: CHANNEL_ID,
        schedule: {
          at: new Date(early ? endAtMs - LEAD_MINUTES * 60000 : endAtMs),
          allowWhileIdle: true,
        },
      },
    ],
  })
}

// ---------- test ----------
export const sendTestNotification = async () => {
  await ensureChannel()

  await LocalNotifications.schedule({
    notifications: [
      {
        id: TEST_ID,
        title: 'ACADOVA reminders are working',
        body: 'You will get alerts like this before your classes.',
        channelId: CHANNEL_ID,
        schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
      },
    ],
  })
}
