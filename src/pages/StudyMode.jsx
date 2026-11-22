
function StudyMode({
  onBack,
  theme,
  onToggleTheme,
  topics,
  onToggleTopicStatus,
}) {
  const dark = theme === 'dark'

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        accent: 'text-[#91D9BA]',
        border: 'border-[#34433D]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        muted: 'text-[#718497]',
        accent: 'text-[#55758C]',
        border: 'border-[#D4E1EC]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
      }

  const pendingTopics = topics.filter(
    (item) => item.status === 'Pending'
  )

  const completedTopics = topics.filter(
    (item) => item.status === 'Completed'
  )

  const groupedTopics = pendingTopics.reduce((groups, item) => {
    if (!groups[item.code]) {
      groups[item.code] = {
        course: item.course,
        code: item.code,
        topics: [],
      }
    }

    groups[item.code].topics.push(item)
    return groups
  }, {})

  return (
    <div className={`min-h-screen p-5 md:p-9 ${styles.page}`}>

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <button
            onClick={onBack}
            className={`mb-6 rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}
          >
            ← Back to Dashboard
          </button>

          <p className={`text-sm ${styles.accent}`}>
            ACADOVA / LEARNING
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Study Mode
          </h1>

          <p className={`mt-2 text-sm ${styles.muted}`}>
            Focus on your pending topics and complete your learning.
          </p>
        </div>

        <button
          onClick={onToggleTheme}
          className={`rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}
        >
          {dark ? '☀ Light Mode' : '☾ Dark Mode'}
        </button>

      </header>

      {/* SUMMARY */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2">

        <div className={`rounded-2xl border p-5 ${styles.card} ${styles.border}`}>
          <p className={`text-sm ${styles.muted}`}>
            Pending Topics
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {pendingTopics.length}
          </h2>

          <p className={`mt-2 text-xs ${styles.accent}`}>
            Topics waiting to be studied
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${styles.card} ${styles.border}`}>
          <p className={`text-sm ${styles.muted}`}>
            Completed Topics
          </p>

          <h2 className="mt-3 text-3xl font-bold">
            {completedTopics.length}
          </h2>

          <p className={`mt-2 text-xs ${styles.accent}`}>
            Topics you have finished studying
          </p>
        </div>

      </section>

      {/* PENDING TOPICS */}
      <section className="mt-9">

        <div>
          <h2 className="text-xl font-bold">
            Pending Topics
          </h2>

          <p className={`mt-1 text-sm ${styles.muted}`}>
            Study these topics and mark them complete.
          </p>
        </div>

        {Object.keys(groupedTopics).length === 0 ? (
          <div className={`mt-5 rounded-2xl border p-8 text-center ${styles.card} ${styles.border}`}>
            <h3 className="font-semibold">
              All caught up!
            </h3>

            <p className={`mt-2 text-sm ${styles.muted}`}>
              No pending topics right now. Add topics through Lecture Log.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-5">

            {Object.values(groupedTopics).map((group) => (
              <div
                key={group.code}
                className={`rounded-2xl border p-5 ${styles.card} ${styles.border}`}
              >

                <div className="mb-4">
                  <h3 className="font-semibold">
                    {group.course}
                  </h3>

                  <p className={`mt-1 text-xs ${styles.muted}`}>
                    {group.code} · {group.topics.length} pending topics
                  </p>
                </div>

                <div className="space-y-3">

                  {group.topics.map((item) => (
                    <div
                      key={item.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${styles.surface} ${styles.border}`}
                    >

                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-medium">
                          {item.topic}
                        </h4>

                        <p className={`mt-1 text-xs ${styles.muted}`}>
                          Lecture date: {item.date}
                        </p>
                      </div>

                      <button
                        onClick={() => onToggleTopicStatus(item.id)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold ${styles.button}`}
                      >
                        Mark as Done ✓
                      </button>

                    </div>
                  ))}

                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* COMPLETED TOPICS */}
      <section className="mt-10">

        <h2 className="text-xl font-bold">
          Completed Topics
        </h2>

        <p className={`mt-1 text-sm ${styles.muted}`}>
          Your previously completed topics.
        </p>

        <div className={`mt-5 rounded-2xl border p-5 ${styles.card} ${styles.border}`}>

          {completedTopics.length === 0 ? (
            <p className={`py-4 text-center text-sm ${styles.muted}`}>
              No completed topics yet.
            </p>
          ) : (
            <div className="space-y-3">

              {completedTopics.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${styles.surface} ${styles.border}`}
                >

                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-medium line-through opacity-70">
                      {item.topic}
                    </h4>

                    <p className={`mt-1 text-xs ${styles.muted}`}>
                      {item.course} · {item.code}
                    </p>
                  </div>

                  <button
                    onClick={() => onToggleTopicStatus(item.id)}
                    className={`rounded-lg border px-4 py-2 text-xs ${styles.border}`}
                  >
                    Move to Pending ↩
                  </button>

                </div>
              ))}

            </div>
          )}

        </div>

      </section>

    </div>
  )
}

export default StudyMode
