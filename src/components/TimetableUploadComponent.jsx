
import { useEffect, useState } from 'react'

const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

function TimetableUpload({
  theme,
  onBack,
  onScan,
  timetable = [],
  onSaveTimetable,
}) {
  const dark = theme === 'dark'

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [entries, setEntries] = useState(timetable)

  const [subject, setSubject] = useState('')
  const [code, setCode] = useState('')
  const [day, setDay] = useState('Monday')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')

  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    setEntries(timetable)
  }, [timetable])

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        surface: 'bg-[#222E2A] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
        border: 'border-[#34433D]',
        input: 'bg-[#151B1A] border-[#34433D] text-[#E7F0EC]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        surface: 'bg-[#F3F7FA] border-[#D4E1EC]',
        muted: 'text-[#718497]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
        border: 'border-[#D4E1EC]',
        input: 'bg-white border-[#D4E1EC] text-[#263746]',
      }

  const resetForm = () => {
    setSubject('')
    setCode('')
    setDay('Monday')
    setStartTime('')
    setEndTime('')
    setEditingId(null)
  }

  const handleFile = (selectedFile) => {
    if (!selectedFile) return

    if (!selectedFile.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    if (preview) URL.revokeObjectURL(preview)

    setFile(selectedFile)
    setPreview(URL.createObjectURL(selectedFile))
  }

  const removeFile = () => {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null)
    setPreview('')
  }

  const handleAddEntry = () => {
    if (
      !subject.trim() ||
      !code.trim() ||
      !day ||
      !startTime ||
      !endTime
    ) {
      alert('Please fill all timetable fields.')
      return
    }

    if (startTime >= endTime) {
      alert('End time must be later than start time.')
      return
    }

    const newEntry = {
      id: editingId || `${Date.now()}-${Math.random()}`,
      subject: subject.trim(),
      code: code.trim().toUpperCase(),
      day,
      startTime,
      endTime,
    }

    if (editingId) {
      setEntries((current) =>
        current.map((item) =>
          item.id === editingId ? newEntry : item
        )
      )
    } else {
      setEntries((current) => [...current, newEntry])
    }

    resetForm()
  }

  const handleEdit = (entry) => {
    setEditingId(entry.id)
    setSubject(entry.subject)
    setCode(entry.code)
    setDay(entry.day)
    setStartTime(entry.startTime)
    setEndTime(entry.endTime)
  }

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Delete this timetable entry?'
    )

    if (!confirmed) return

    setEntries((current) =>
      current.filter((item) => item.id !== id)
    )

    if (editingId === id) resetForm()
  }

  const handleSave = () => {
    if (entries.length === 0) {
      alert('Please add at least one class.')
      return
    }

    onSaveTimetable(entries)
    alert('Timetable saved successfully!')
  }

  const inputClass =
    `mt-2 w-full rounded-xl border p-3 outline-none ${styles.input}`

  return (
    <div className={`min-h-screen p-5 md:p-9 ${styles.page}`}>
      <div className="mx-auto max-w-4xl">

        <button
          onClick={onBack}
          className={`mb-8 rounded-xl border px-4 py-2 text-sm ${styles.card} ${styles.border}`}
        >
          ← Back to Dashboard
        </button>

        <p className={`text-sm ${styles.muted}`}>
          PERSONALISE YOUR STUDY SPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Your Timetable
        </h1>

        <p className={`mt-3 text-sm leading-6 ${styles.muted}`}>
          Upload your college timetable image or enter your
          class schedule manually.
        </p>

        {/* IMAGE UPLOAD */}

        <section className={`mt-8 rounded-2xl border p-6 md:p-8 ${styles.card} ${styles.border}`}>

          <h2 className="text-lg font-semibold">
            Upload Timetable Image
          </h2>

          {!preview ? (
            <label className="mt-5 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-current/20 p-6 text-center">
              <span className="text-5xl">📄</span>

              <h3 className="mt-4 font-semibold">
                Choose Timetable Image
              </h3>

              <p className={`mt-2 text-sm ${styles.muted}`}>
                JPG, PNG or WEBP
              </p>

              <span className={`mt-4 rounded-xl px-5 py-3 text-sm font-semibold ${styles.button}`}>
                Browse Image
              </span>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div className="mt-5">
              <img
                src={preview}
                alt="Timetable preview"
                className="max-h-[400px] w-full rounded-xl border object-contain"
              />

              <p className={`mt-3 text-sm ${styles.muted}`}>
                {file?.name}
              </p>

              <div className="mt-4 flex gap-3">
                <label className={`cursor-pointer rounded-xl border px-4 py-3 text-sm ${styles.border}`}>
                  Change Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>

                <button
                  onClick={removeFile}
                  className="rounded-xl border border-red-400/40 px-4 py-3 text-sm text-red-500"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          <div className={`mt-5 rounded-xl p-4 ${dark ? 'bg-[#222E2A]' : 'bg-[#F3F7FA]'}`}>
            <p className="text-sm font-semibold">
              Image scanning
            </p>
            <p className={`mt-2 text-sm ${styles.muted}`}>
              Automatic AI timetable scanning will be connected
              in a later step. You can enter your schedule below.
            </p>
          </div>

          {file && (
            <button
              onClick={() => onScan(file)}
              className={`mt-4 w-full rounded-xl px-5 py-3 text-sm font-semibold ${styles.button}`}
            >
              Scan My Timetable →
            </button>
          )}

        </section>

        {/* MANUAL ENTRY */}

        <section className={`mt-8 rounded-2xl border p-6 md:p-8 ${styles.card} ${styles.border}`}>

          <h2 className="text-lg font-semibold">
            Add Class Schedule
          </h2>

          <p className={`mt-2 text-sm ${styles.muted}`}>
            Enter each subject and its weekly class timing.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            <div>
              <label className="text-sm font-medium">
                Subject Name
              </label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Probability"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                Subject Code
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. MAT1003"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                Class Day
              </label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className={inputClass}
              >
                {days.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">
                Start Time
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                End Time
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={inputClass}
              />
            </div>

          </div>

          <div className="mt-6 flex flex-wrap gap-3">

            <button
              onClick={handleAddEntry}
              className={`rounded-xl px-5 py-3 text-sm font-semibold ${styles.button}`}
            >
              {editingId ? 'Save Changes' : '+ Add Class'}
            </button>

            {editingId && (
              <button
                onClick={resetForm}
                className={`rounded-xl border px-5 py-3 text-sm ${styles.border}`}
              >
                Cancel Edit
              </button>
            )}

          </div>

        </section>

        {/* ADDED CLASSES */}

        <section className={`mt-8 rounded-2xl border p-6 md:p-8 ${styles.card} ${styles.border}`}>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">
                Weekly Timetable
              </h2>
              <p className={`mt-1 text-sm ${styles.muted}`}>
                {entries.length} class entries added
              </p>
            </div>
          </div>

          {entries.length === 0 ? (
            <p className={`mt-5 rounded-xl p-5 text-center text-sm ${styles.surface} ${styles.muted}`}>
              No classes added yet.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {days.map((currentDay) => {
                const dayEntries = entries
                  .filter((item) => item.day === currentDay)
                  .sort((a, b) =>
                    a.startTime.localeCompare(b.startTime)
                  )

                if (dayEntries.length === 0) return null

                return (
                  <div key={currentDay}>
                    <h3 className={`mb-3 text-sm font-semibold ${styles.accent}`}>
                      {currentDay}
                    </h3>

                    <div className="space-y-3">
                      {dayEntries.map((entry) => (
                        <div
                          key={entry.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${styles.surface} ${styles.border}`}
                        >
                          <div>
                            <h4 className="font-semibold">
                              {entry.subject}
                            </h4>
                            <p className={`mt-1 text-xs ${styles.muted}`}>
                              {entry.code}
                            </p>
                            <p className={`mt-2 text-sm ${styles.accent}`}>
                              {entry.startTime} – {entry.endTime}
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(entry)}
                              className={`rounded-lg border px-3 py-2 text-sm ${styles.border}`}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(entry.id)}
                              className="rounded-lg border border-red-400/40 px-3 py-2 text-sm text-red-500"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}''
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={entries.length === 0}
            className={`mt-7 w-full rounded-xl px-5 py-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles.button}`}
          >
            Save Timetable →
          </button>

        </section>

      </div>
    </div>
  )
}

export default TimetableUpload
