export default function ReminderCard({ reminders, styles }) {
  const { native, enabled, permission, exactAllowed, message } = reminders

  return (
    <section className={`mt-8 rounded-2xl border p-5 md:p-6 ${styles.card} ${styles.border}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Class reminders</h3>

          <p className={`mt-1 text-xs leading-5 ${styles.muted}`}>
            A notification 5 min before every class, 5 min before your last
            class ends, and 5 min before Study Mode starts.
          </p>
        </div>

        {native && (
          <button
            onClick={() => reminders.setEnabled(!enabled)}
            className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
              enabled ? `${styles.button} border-transparent` : `${styles.border} ${styles.surface}`
            }`}
          >
            {enabled ? 'On' : 'Off'}
          </button>
        )}
      </div>

      {!native ? (
        <p className={`mt-4 text-sm ${styles.muted}`}>
          Reminders work in the ACADOVA Android app. Install the app on your
          phone to turn them on.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {permission === 'denied' && (
            <div className={`rounded-xl border p-3 ${styles.surface}`}>
              <p className="text-sm">Notifications are blocked for ACADOVA.</p>

              <button
                onClick={reminders.requestPermission}
                className={`mt-2 text-xs font-semibold ${styles.accent}`}
              >
                Allow notifications
              </button>
            </div>
          )}

          {!exactAllowed && (
            <div className={`rounded-xl border p-3 ${styles.surface}`}>
              <p className="text-sm">
                Allow &quot;Alarms &amp; reminders&quot; so alerts arrive exactly on time.
              </p>

              <button
                onClick={reminders.openExactSettings}
                className={`mt-2 text-xs font-semibold ${styles.accent}`}
              >
                Open settings
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={reminders.sendTest}
              className={`rounded-xl border px-4 py-2 text-xs font-semibold ${styles.border} ${styles.surface}`}
            >
              Send test notification
            </button>

            {message && (
              <p className={`text-xs ${styles.muted}`}>{message}</p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
