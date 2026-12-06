
import { useRef, useState } from 'react'

const getToday = () => {
  const date = new Date()
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10)
}

function LectureLog({
  onBack,
  theme,
  onToggleTheme,
  selectedClass,
  topics = [],
  onAddTopic,
  onToggleTopicStatus,
  courses = [],
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
  onOpenMaterials,
  onEditTopic,
  onDeleteTopic,
}) {
  const dark = theme === 'dark'

  const [showAddCourse, setShowAddCourse] = useState(false)

  // QUICK ADD: opened from a class on the Dashboard (course + today's date preselected)
  const quickCourse =
    selectedClass &&
    typeof selectedClass.id === 'string' &&
    typeof selectedClass.name === 'string'
      ? courses.find(course => course.id === selectedClass.id) || selectedClass
      : null

  const [quickOpen, setQuickOpen] = useState(Boolean(quickCourse))
  const [quickDate, setQuickDate] = useState(getToday)
  const [quickTopic, setQuickTopic] = useState('')
  const [quickMessage, setQuickMessage] = useState('')
  const quickInputRef = useRef(null)

  const [newCourseName, setNewCourseName] = useState('')
  const [newCourseCode, setNewCourseCode] = useState('')

  const [editingCourseId, setEditingCourseId] = useState(null)
  const [editCourseName, setEditCourseName] = useState('')
  const [editCourseCode, setEditCourseCode] = useState('')
  const [courseFeedback, setCourseFeedback] = useState({ type: '', text: '' })

  const [activeTopicCourseId, setActiveTopicCourseId] = useState(null)
  const [topicDate, setTopicDate] = useState(getToday)
  const [topicText, setTopicText] = useState('')
  const [editingTopicId, setEditingTopicId] = useState(null)
  const [editTopicText, setEditTopicText] = useState('')
  const [editTopicDate, setEditTopicDate] = useState('')

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        accent: 'text-[#91D9BA]',
        border: 'border-[#34433D]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
        input: 'bg-[#151B1A] border-[#34433D] text-[#E7F0EC]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        muted: 'text-[#718497]',
        accent: 'text-[#55758C]',
        border: 'border-[#D4E1EC]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
        input: 'bg-white border-[#D4E1EC] text-[#263746]',
      }

  const handleAddCourse = () => {
    if (!newCourseName.trim()) {
      alert('Please enter a course name.')
      return
    }

    onAddCourse({
      name: newCourseName.trim(),
      code: newCourseCode.trim(),
    })

    setNewCourseName('')
    setNewCourseCode('')
    setShowAddCourse(false)
  }

  const startEditingCourse = (course) => {
    setCourseFeedback({ type: '', text: '' })
    setEditingCourseId(course.id)
    setEditCourseName(course.name)
    setEditCourseCode(course.code || '')
  }

  const saveEditedCourse = () => {
    if (!editCourseName.trim()) {
      setCourseFeedback({ type: 'error', text: 'Please enter a course name.' })
      return
    }

    const result = onEditCourse(editingCourseId, {
      name: editCourseName.trim(),
      code: editCourseCode.trim(),
    })

    if (result?.ok === false) {
      setCourseFeedback({
        type: 'error',
        text: result.error || 'Could not update course.',
      })
      return
    }

    setEditingCourseId(null)
    setCourseFeedback({
      type: 'success',
      text: result?.message || 'Course updated.',
    })
  }

  const handleAddTopic = (course) => {
    if (!topicDate || !topicText.trim()) {
      alert('Please select a date and enter a topic.')
      return
    }

    onAddTopic({
      courseId: course.id,
      date: topicDate,
      course: course.name,
      code: course.code,
      topic: topicText.trim(),
    })

    setTopicText('')
    setActiveTopicCourseId(null)
    alert('Topic added successfully!')
  }

  const handleQuickAdd = () => {
    if (!quickCourse) return

    if (!quickDate || !quickTopic.trim()) {
      setQuickMessage('Enter the topic name first.')
      return
    }

    onAddTopic({
      courseId: quickCourse.id,
      date: quickDate,
      course: quickCourse.name,
      code: quickCourse.code,
      topic: quickTopic.trim(),
    })

    setQuickTopic('')
    setQuickMessage('Topic added. You can add another one.')
    quickInputRef.current?.focus()
  }

  const handleSaveEditedTopic = () => {
    if (!editTopicText.trim() || !editTopicDate) {
      alert('Please enter topic name and date.')
      return
    }

    onEditTopic(editingTopicId, {
      topic: editTopicText,
      date: editTopicDate,
    })

    setEditingTopicId(null)
    setEditTopicText('')
    setEditTopicDate('')
  }

  return (
    <div className={`min-h-screen p-5 md:p-9 ${styles.page}`}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={onBack}
            className={`mb-6 rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}
          >
            ← Back to Dashboard
          </button>

          <p className={`text-sm ${styles.accent}`}>
            ACADOVA / ACADEMICS
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Lecture Log
          </h1>

          <p className={`mt-2 text-sm ${styles.muted}`}>
            Keep track of everything you learn in class.
          </p>
        </div>

        <button
          onClick={onToggleTheme}
          className={`rounded-xl border px-4 py-2 text-sm ${styles.border} ${styles.card}`}
        >
          {dark ? '☀ Light Mode' : '☾ Dark Mode'}
        </button>
      </header>

      {/* QUICK ADD TOPIC (from a Dashboard class) */}
      {quickCourse && quickOpen && (
        <section className={`mt-8 rounded-2xl border p-6 ${styles.card} ${styles.border}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={`text-xs font-semibold tracking-widest ${styles.accent}`}>
                ADD TOPIC FOR THIS CLASS
              </p>

              <h2 className="mt-2 text-lg font-semibold">
                {quickCourse.code ? `${quickCourse.code} — ` : ''}
                {quickCourse.name}
              </h2>

              {selectedClass?.startTime && (
                <p className={`mt-1 text-sm ${styles.muted}`}>
                  {selectedClass.slot} · {selectedClass.startTime} – {selectedClass.endTime}
                </p>
              )}
            </div>

            <button
              onClick={() => setQuickOpen(false)}
              className={`rounded-xl border px-4 py-2 text-sm ${styles.border}`}
            >
              Close
            </button>
          </div>

          <label className={`mt-5 block text-sm ${styles.muted}`}>
            Class Date
          </label>

          <input
            type="date"
            value={quickDate}
            onChange={e => setQuickDate(e.target.value)}
            className={`mt-2 w-full rounded-xl border p-3 ${styles.input}`}
          />

          <label className={`mt-4 block text-sm ${styles.muted}`}>
            Topic Name
          </label>

          <input
            ref={quickInputRef}
            autoFocus
            type="text"
            value={quickTopic}
            onChange={e => {
              setQuickTopic(e.target.value)
              setQuickMessage('')
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') handleQuickAdd()
            }}
            placeholder="Enter the topic covered..."
            className={`mt-2 w-full rounded-xl border p-3 ${styles.input}`}
          />

          {quickMessage && (
            <p className={`mt-3 text-sm ${styles.accent}`}>{quickMessage}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={handleQuickAdd}
              className={`rounded-xl px-5 py-2 text-sm font-semibold ${styles.button}`}
            >
              Save Topic
            </button>

            <button
              onClick={onBack}
              className={`rounded-xl border px-5 py-2 text-sm ${styles.border}`}
            >
              Done, back to Dashboard
            </button>
          </div>
        </section>
      )}

      {/* COURSE MANAGEMENT */}
      <section className={`mt-8 rounded-2xl border p-6 ${styles.card} ${styles.border}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              Course Management
            </h2>

            <p className={`mt-1 text-sm ${styles.muted}`}>
              Manage courses, add topics and access study materials.
            </p>
          </div>

          <button
            onClick={() => {
              setCourseFeedback({ type: '', text: '' })
              setShowAddCourse(!showAddCourse)
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${styles.button}`}
          >
            + Add Course
          </button>
        </div>

        {courseFeedback.text && (
          <div
            role={courseFeedback.type === 'error' ? 'alert' : 'status'}
            className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
              courseFeedback.type === 'error'
                ? dark
                  ? 'border-red-400/40 bg-red-500/10 text-red-300'
                  : 'border-red-300 bg-red-50 text-red-700'
                : `${styles.surface} ${styles.accent}`
            }`}
          >
            {courseFeedback.text}
          </div>
        )}

        {/* ADD COURSE FORM */}
        {showAddCourse && (
          <div className={`mt-5 rounded-xl border p-4 ${styles.surface} ${styles.border}`}>
            <h3 className="font-semibold">Add New Course</h3>

            <input
              type="text"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              placeholder="Course Name"
              className={`mt-3 w-full rounded-xl border p-3 ${styles.input}`}
            />

            <input
              type="text"
              value={newCourseCode}
              onChange={(e) => setNewCourseCode(e.target.value.toUpperCase())}
              placeholder="Course Code (Optional)"
              className={`mt-3 w-full rounded-xl border p-3 ${styles.input}`}
            />

            <div className="mt-4 flex gap-3">
              <button
                onClick={handleAddCourse}
                className={`rounded-xl px-5 py-2 text-sm ${styles.button}`}
              >
                Save Course
              </button>

              <button
                onClick={() => setShowAddCourse(false)}
                className={`rounded-xl border px-5 py-2 text-sm ${styles.border}`}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* COURSE LIST - ALWAYS VISIBLE */}
        <div className="mt-5 space-y-3">
          {courses.length === 0 ? (
            <p className={`text-sm ${styles.muted}`}>
              No courses available. Add your first course.
            </p>
          ) : (
            courses.map((course) => (
              <div
                key={course.id}
                className={`rounded-xl border p-4 ${styles.surface} ${styles.border}`}
              >
                {editingCourseId === course.id ? (
                  <>
                    <input
                      value={editCourseName}
                      onChange={(e) => setEditCourseName(e.target.value)}
                      placeholder="Course Name"
                      className={`w-full rounded-xl border p-3 ${styles.input}`}
                    />

                    <input
                      value={editCourseCode}
                      onChange={(e) => setEditCourseCode(e.target.value.toUpperCase())}
                      placeholder="Course Code"
                      className={`mt-3 w-full rounded-xl border p-3 ${styles.input}`}
                    />

                    <div className="mt-3 flex gap-3">
                      <button
                        onClick={saveEditedCourse}
                        className={`rounded-xl px-4 py-2 text-sm ${styles.button}`}
                      >
                        Save Changes
                      </button>

                      <button
                        onClick={() => setEditingCourseId(null)}
                        className={`rounded-xl border px-4 py-2 text-sm ${styles.border}`}
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {course.name}
                        </h3>

                        <p className={`mt-1 text-sm ${styles.muted}`}>
                          {course.code || 'No course code'}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            setActiveTopicCourseId(
                              activeTopicCourseId === course.id
                                ? null
                                : course.id
                            )
                            setTopicText('')
                            setTopicDate(getToday())
                          }}
                          className={`rounded-lg px-3 py-2 text-sm font-medium ${styles.button}`}
                        >
                          + Add Topics
                        </button>

                        <button
                          onClick={() => onOpenMaterials?.(course)}
                          className={`rounded-lg px-3 py-2 text-sm font-medium ${styles.button}`}
                        >
                          📁 Materials
                        </button>

                        <button
                          onClick={() => startEditingCourse(course)}
                          className={`rounded-lg border px-3 py-2 text-sm ${styles.border}`}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            const result = onDeleteCourse(course.id)
                            if (result?.ok) {
                              if (editingCourseId === course.id) setEditingCourseId(null)
                              if (activeTopicCourseId === course.id) setActiveTopicCourseId(null)
                              setCourseFeedback({
                                type: 'success',
                                text: result.message || `${course.name} deleted.`,
                              })
                            } else if (result?.error) {
                              setCourseFeedback({ type: 'error', text: result.error })
                            }
                          }}
                          className="rounded-lg border border-red-400/40 px-3 py-2 text-sm text-red-500"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* ADD TOPIC FORM FOR THIS COURSE */}
                    {activeTopicCourseId === course.id && (
                      <div className={`mt-4 rounded-xl border p-4 ${styles.card} ${styles.border}`}>
                        <h4 className="font-semibold">
                          Add Topics — {course.name}
                        </h4>

                        <label className={`mt-4 block text-sm ${styles.muted}`}>
                          Class Date
                        </label>

                        <input
                          type="date"
                          value={topicDate}
                          onChange={(e) => setTopicDate(e.target.value)}
                          className={`mt-2 w-full rounded-xl border p-3 ${styles.input}`}
                        />

                        <label className={`mt-4 block text-sm ${styles.muted}`}>
                          Topic Name
                        </label>

                        <input
                          type="text"
                          value={topicText}
                          onChange={(e) => setTopicText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleAddTopic(course)
                            }
                          }}
                          placeholder="Enter the topic covered..."
                          className={`mt-2 w-full rounded-xl border p-3 ${styles.input}`}
                        />

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            onClick={() => handleAddTopic(course)}
                            className={`rounded-xl px-5 py-2 text-sm ${styles.button}`}
                          >
                            Save Topic
                          </button>

                          <button
                            onClick={() => {
                              setActiveTopicCourseId(null)
                              setTopicText('')
                            }}
                            className={`rounded-xl border px-5 py-2 text-sm ${styles.border}`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* LECTURE HISTORY */}
      <section className={`mt-8 rounded-2xl border p-6 ${styles.card} ${styles.border}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              Your Lecture History
            </h2>

            <p className={`mt-2 text-sm ${styles.muted}`}>
              All your recorded class topics.
            </p>
          </div>

          <span className={`text-sm ${styles.accent}`}>
            {topics.length} Topics
          </span>
        </div>

        {topics.length === 0 ? (
          <p className={`mt-6 rounded-xl p-5 text-center text-sm ${styles.surface} ${styles.muted}`}>
            No topics recorded yet.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            
{[...topics]
  .sort((a, b) => {
    const aCompleted = a.status === 'Completed'
    const bCompleted = b.status === 'Completed'

    if (aCompleted !== bCompleted) {
      return aCompleted ? 1 : -1
    }

    return new Date(a.date) - new Date(b.date)
  })
    .map((item) => {
    const completed = item.status === 'Completed'

    return (
    <div
      key={item.id}
      className={`rounded-xl border p-4 ${styles.surface} ${styles.border}`}
    >
      {editingTopicId === item.id ? (
        <div className="space-y-3">
          <input
            type="text"
            value={editTopicText}
            onChange={event => setEditTopicText(event.target.value)}
            placeholder="Enter topic name"
            className={`w-full rounded-xl border p-3 outline-none ${styles.input}`}
          />

          <input
            type="date"
            value={editTopicDate}
            onChange={event => setEditTopicDate(event.target.value)}
            className={`w-full rounded-xl border p-3 outline-none ${styles.input}`}
          />

          <div className="flex gap-2">
            <button
              onClick={handleSaveEditedTopic}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white"
            >
              Save
            </button>

            <button
              onClick={() => {
                setEditingTopicId(null)
                setEditTopicText('')
                setEditTopicDate('')
              }}
              className={`rounded-lg border px-4 py-2 text-sm ${styles.border}`}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold">{item.topic}</h3>

            <p className={`mt-2 text-sm ${styles.accent}`}>
              {item.course}
            </p>

            <p className={`mt-1 text-xs ${styles.muted}`}>
              {item.code ? `${item.code} · ` : ''}
              {item.date}
            </p>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  setEditingTopicId(item.id)
                  setEditTopicText(item.topic)
                  setEditTopicDate(item.date)
                }}
                className="rounded-lg border px-3 py-1.5 text-xs"
              >
                Edit
              </button>

              <button
                onClick={() => onDeleteTopic?.(item.id)}
                className="rounded-lg border border-red-400/40 px-3 py-1.5 text-xs text-red-500"
              >
                Delete
              </button>
            </div>
          </div>

          <button
            onClick={() => onToggleTopicStatus?.(item.id)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              completed
                ? 'bg-emerald-500/10 text-emerald-600'
                : 'bg-amber-500/10 text-amber-600'
            }`}
          >
            {completed ? '✓ Completed' : 'Pending'}
          </button>
        </div>
      )}
    </div>
  )
})}
          </div>
        )}
      </section>
    </div>
  )
}

export default LectureLog