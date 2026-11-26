import { useCallback, useEffect, useState } from 'react'
import {
  cancelBreakEnd,
  cancelClassReminders,
  ensurePermission,
  getExactAlarmAllowed,
  getPermissionState,
  isNativeApp,
  openExactAlarmSettings,
  scheduleBreakEnd,
  scheduleClassReminders,
  sendTestNotification,
} from '../lib/notifications'

const ENABLED_KEY = 'acadova-reminders-enabled'

const readEnabled = () => {
  try {
    return localStorage.getItem(ENABLED_KEY) !== 'false'
  } catch {
    return true
  }
}

export default function useReminders({ academicCourses, breakMinutes, breakEndAt }) {
  const native = isNativeApp()

  const [enabled, setEnabledState] = useState(readEnabled)
  const [permission, setPermission] = useState('unknown')
  const [exactAllowed, setExactAllowed] = useState(true)
  const [message, setMessage] = useState('')

  const signature = JSON.stringify(
    academicCourses.map(course => [
      course.code,
      course.name,
      course.room,
      course.venue,
      course.slots,
    ])
  )

  const refresh = useCallback(async () => {
    if (!native) return

    try {
      setPermission(await getPermissionState())
      setExactAllowed(await getExactAlarmAllowed())
    } catch (error) {
      console.error('Reminder status failed:', error)
    }
  }, [native])

  useEffect(() => {
    refresh()

    // The student may come back from the phone's settings screen.
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }

    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [refresh])

  // Plan the class reminders (replaces the old plan every time something changes).
  useEffect(() => {
    if (!native) return

    const run = async () => {
      try {
        if (!enabled) {
          await cancelClassReminders()
          return
        }

        const granted = await ensurePermission(true)
        setPermission(await getPermissionState())

        if (!granted) return

        await scheduleClassReminders(academicCourses, breakMinutes)
      } catch (error) {
        console.error('Scheduling reminders failed:', error)
      }
    }

    run()
    // academicCourses is tracked through "signature"
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [native, enabled, signature, breakMinutes])

  // One reminder for a break the student started by hand.
  useEffect(() => {
    if (!native) return

    const run = async () => {
      try {
        if (enabled && breakEndAt > Date.now()) {
          if (await ensurePermission(false)) await scheduleBreakEnd(breakEndAt)
        } else {
          await cancelBreakEnd()
        }
      } catch (error) {
        console.error('Break reminder failed:', error)
      }
    }

    run()
  }, [native, enabled, breakEndAt])

  const setEnabled = value => {
    setEnabledState(value)

    try {
      localStorage.setItem(ENABLED_KEY, String(value))
    } catch {
      // storage unavailable: the choice lasts until the page reloads
    }
  }

  const requestPermission = async () => {
    try {
      const granted = await ensurePermission(true)
      await refresh()

      setMessage(
        granted
          ? 'Notifications are allowed.'
          : 'Notifications are blocked. Open phone Settings, Apps, ACADOVA, Notifications and allow them.'
      )
    } catch (error) {
      console.error(error)
    }
  }

  const sendTest = async () => {
    try {
      const granted = await ensurePermission(true)
      await refresh()

      if (!granted) {
        setMessage('Allow notifications first.')
        return
      }

      await sendTestNotification()
      setMessage('A test notification arrives in 5 seconds. Close the app to see it properly.')
    } catch (error) {
      console.error(error)
      setMessage('Could not send the test notification.')
    }
  }

  return {
    native,
    enabled,
    setEnabled,
    permission,
    exactAllowed,
    message,
    requestPermission,
    openExactSettings: openExactAlarmSettings,
    sendTest,
  }
}
