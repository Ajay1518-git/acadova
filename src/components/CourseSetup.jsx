
import { useState } from 'react'
import { findCourse, courseDatabase } from '../../data/courseDatabase'
import { parseSlotInput, slotDatabase } from '../../data/slotDatabase'

function CourseSetup({
  theme,
  onBack,
  onSaveCourses,
  initialCourses = [],
}) {
  const dark = theme === 'dark'
 
  const [courseCode, setCourseCode] = useState('')
  const [slotInput, setSlotInput] = useState('')
  const [room, setRoom] = useState('')
  const [venue, setVenue] = useState('')
  const [courses, setCourses] = useState(initialCourses)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [clashes, setClashes] = useState([])

  const normalizedCode = courseCode.trim().toUpperCase()
  const courseName = normalizedCode
    ? findCourse(normalizedCode)
    : null
    const searchQuery = courseCode.trim().toLowerCase()

const matchingCourses = searchQuery
  ? Object.entries(courseDatabase)
      .filter(([code, name]) =>
        code.toLowerCase().includes(searchQuery) ||
        name.toLowerCase().includes(searchQuery)
      )
      .slice(0, 8)
  : []

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        input: 'bg-[#222E2A] border-[#34433D] text-[#E7F0EC]',
        muted: 'text-[#AABAB2]',
        button: 'bg-[#91D9BA] text-[#15211B]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        input: 'bg-[#F3F7FA] border-[#D4E1EC] text-[#263746]',
        muted: 'text-[#55758C]',
        button: 'bg-[#263746] text-white',
      }

  // RESET FORM
  const resetForm = () => {
    setCourseCode('')
    setSlotInput('')
    setRoom('')
    setVenue('')
    setEditingId(null)
    setError('')
    setClashes([])
  }

  // CHECK SLOT CLASHES AND ADD / UPDATE COURSE
  const handleCourseSubmit = () => {
    setError('')
    setClashes([])

    if (!normalizedCode) {
      setError('Please enter a course code.')
      return
    }

    if (!courseName) {
      setError('Course code not found in the catalogue.')
      return
    }

    if (!slotInput.trim()) {
      setError('Please enter at least one timetable slot.')
      return
    }

    const result = parseSlotInput(slotInput)

    if (result.invalid.length > 0) {
      setError(`Invalid slot code: ${result.invalid.join(', ')}`)
      return
    }

    if (result.duplicates.length > 0) {
      setError(`Duplicate slot code: ${result.duplicates.join(', ')}`)
      return
    }

    // CHECK DUPLICATE COURSE CODE
    const duplicateCourse = courses.find(
      course =>
        course.code === normalizedCode &&
        course.id !== editingId
    )

    if (duplicateCourse) {
      setError(
        `This course is already added: ${duplicateCourse.name}`
      )
      return
    }

    // CHECK WHETHER ANY SLOT IS RESERVED BY ANOTHER COURSE
    const conflictingCourses = courses
      .filter(course => course.id !== editingId)
      .flatMap(course =>
        result.slots
          .filter(slot => course.slots.includes(slot))
          .map(slot => ({
            slot,
            code: course.code,
            name: course.name,
            day: slotDatabase[slot]?.day,
            startTime: slotDatabase[slot]?.startTime,
            endTime: slotDatabase[slot]?.endTime,
          }))
      )

    if (conflictingCourses.length > 0) {
      setClashes(conflictingCourses)
      setError(
        'Some selected slots are already reserved by other courses.'
      )
      return
    }

    // UPDATE EXISTING COURSE
    if (editingId) {
      setCourses(previous =>
        previous.map(course =>
          course.id === editingId
            ? {
                ...course,
                code: normalizedCode,
                name: courseName,
                slots: result.slots,
                room: room.trim(),
                venue: venue.trim(),
              }
            : course
        )
      )
    } else {
      // ADD NEW COURSE
      setCourses(previous => [
        ...previous,
        {
          id: `${normalizedCode}-${Date.now()}`,
          code: normalizedCode,
          name: courseName,
          slots: result.slots,
          room: room.trim(),
          venue: venue.trim(),
        },
      ])
    }

    resetForm()
  }

  // LOAD COURSE FOR EDITING
  const handleEditCourse = course => {
    setEditingId(course.id)
    setCourseCode(course.code)
    setSlotInput(course.slots.join('+'))
    setRoom(course.room || '')
    setVenue(course.venue || '')
    setError('')
    setClashes([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // REMOVE COURSE
  const removeCourse = id => {
    setCourses(previous =>
      previous.filter(course => course.id !== id)
    )

    if (editingId === id) {
      resetForm()
    }
  }

  // SAVE ALL COURSES
  const saveCourses = () => {
    if (courses.length === 0) {
      setError('Please add at least one course.')
      return
    }

    onSaveCourses(courses)
  }

  return (
    <div className={`min-h-screen p-5 md:p-8 ${styles.page}`}>
      <div className="mx-auto max-w-3xl">

        <button
          onClick={onBack}
          className={`mb-6 text-sm font-medium ${styles.muted}`}
        >
          ← Back
        </button>

        <h1 className="text-2xl font-bold">Academic Setup</h1>

        <p className={`mt-2 text-sm ${styles.muted}`}>
          Add courses and reserve their timetable slots.
        </p>

        {/* COURSE FORM */}
        <div className={`mt-7 rounded-2xl border p-5 ${styles.card}`}>
          <h2 className="text-lg font-semibold">
            {editingId ? 'Edit Course' : 'Add a Course'}
          </h2>

          <label className="mt-5 block text-sm font-medium">
            Course Code
          </label>

          <div className="relative mt-2">
  <input
    value={courseCode}
    onChange={event => {
      setCourseCode(event.target.value.toUpperCase())
      setError('')
      setClashes([])
    }}
    placeholder="Search course code or name..."
    className={`w-full rounded-xl border p-3 outline-none ${styles.input}`}
  />

  {matchingCourses.length > 0 && !courseName && (
    <div className={`absolute left-0 right-0 top-full z-20 mt-2 max-h-64 overflow-y-auto rounded-xl border shadow-lg ${styles.card}`}>
      {matchingCourses.map(([code, name]) => (
        <button
          key={code}
          type="button"
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            setCourseCode(code)
            setError('')
            setClashes([])
          }}
          className="block w-full border-b border-gray-500/10 p-3 text-left last:border-b-0 hover:bg-gray-500/10"
        >
          <p className="font-semibold">{code}</p>
          <p className={`mt-1 text-sm ${styles.muted}`}>
            {name}
          </p>
        </button>
      ))}
    </div>
  )}
</div>

          {normalizedCode && (
            <div className="mt-3">
              {courseName ? (
                <div className="rounded-xl bg-emerald-500/10 p-3">
                  <p className="text-xs text-emerald-600">
                    Course found
                  </p>
                  <p className="mt-1 font-medium">
                    {courseName}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-red-500">
                  Course code not found.
                </p>
              )}
            </div>
          )}

          <label className="mt-5 block text-sm font-medium">
            Timetable Slots
          </label>

          <input
            value={slotInput}
            onChange={event => {
             setSlotInput(event.target.value.toUpperCase())
              setError('')
              setClashes([])
            }}
            placeholder="Example: A11+A12+A13"
            className={`mt-2 w-full rounded-xl border p-3 outline-none ${styles.input}`}
          />

          <p className={`mt-2 text-xs ${styles.muted}`}>
            Enter slots separated by commas, spaces, or +.
            Lowercase input will automatically become uppercase.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">
                Room No (optional)
              </label>

              <input
                value={room}
                onChange={event => setRoom(event.target.value)}
                placeholder="Example: 304"
                className={`mt-2 w-full rounded-xl border p-3 outline-none ${styles.input}`}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">
                Venue / Building (optional)
              </label>

              <input
                value={venue}
                onChange={event => setVenue(event.target.value)}
                placeholder="Example: AB1"
                className={`mt-2 w-full rounded-xl border p-3 outline-none ${styles.input}`}
              />
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-3">
              <p className="text-sm font-medium text-red-500">
                {error}
              </p>

              {clashes.length > 0 && (
                <div className="mt-3 space-y-3">
                  {clashes.map((clash, index) => (
                    <div
                      key={`${clash.slot}-${clash.code}-${index}`}
                      className="border-t border-red-400/20 pt-3"
                    >
                      <p className="font-semibold text-red-500">
                        {clash.slot} — {clash.day}
                      </p>

                      <p className={`mt-1 text-sm ${styles.muted}`}>
                        {clash.startTime}–{clash.endTime}
                      </p>

                      <p className="mt-1 text-sm font-medium">
                        Already reserved by:
                      </p>

                      <p className="text-sm font-semibold">
                        {clash.code} — {clash.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleCourseSubmit}
            className={`mt-5 w-full rounded-xl p-3 font-semibold ${styles.button}`}
          >
            {editingId ? 'Update Course' : '+ Add Course'}
          </button>

          {editingId && (
            <button
              onClick={resetForm}
              className={`mt-3 w-full rounded-xl border p-3 text-sm ${styles.muted}`}
            >
              Cancel Editing
            </button>
          )}
        </div>

        {/* ADDED COURSES */}
        <div className="mt-7">
          <h2 className="text-lg font-semibold">
            Added Courses ({courses.length})
          </h2>

          {courses.length === 0 ? (
            <p className={`mt-3 text-sm ${styles.muted}`}>
              No courses added yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {courses.map(course => (
                <div
                  key={course.id}
                  className={`rounded-xl border p-4 ${styles.card}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {course.code}
                      </p>

                      <p className={`mt-1 text-sm ${styles.muted}`}>
                        {course.name}
                      </p>

                      {(course.room || course.venue) && (
                        <p className={`mt-2 text-sm ${styles.muted}`}>
                          {[
                            course.room ? `Room ${course.room}` : '',
                            course.venue,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      <p className="mt-2 text-sm">
                        Reserved Slots:
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2">
                        {course.slots.map(slot => (
                          <span
                            key={slot}
                            className="rounded-lg bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-600"
                          >
                            {slot}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col gap-3">
                      <button
                        onClick={() => handleEditCourse(course)}
                        className="text-sm font-medium text-blue-500"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => removeCourse(course.id)}
                        className="text-sm text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={saveCourses}
          disabled={courses.length === 0}
          className={`mt-7 w-full rounded-xl p-4 font-semibold disabled:opacity-40 ${styles.button}`}
        >
          Save Courses
        </button>

      </div>
    </div>
  )
}

export default CourseSetup
