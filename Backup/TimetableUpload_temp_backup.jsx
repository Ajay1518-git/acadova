
import { useState } from 'react'

function TimetableUpload({ theme, onBack, onScan }) {
  const dark = theme === 'dark'

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')

  const styles = dark
    ? {
        page: 'bg-[#151B1A] text-[#E7F0EC]',
        card: 'bg-[#1D2724] border-[#34433D]',
        muted: 'text-[#9BAFA6]',
        button: 'bg-[#29483D] text-[#A9E8CB] hover:bg-[#345A4B]',
        border: 'border-[#34433D]',
      }
    : {
        page: 'bg-[#EAF1F7] text-[#263746]',
        card: 'bg-white border-[#D4E1EC]',
        muted: 'text-[#718497]',
        button: 'bg-[#263746] text-white hover:bg-[#3A5267]',
        border: 'border-[#D4E1EC]',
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

  return (
    <div className={`min-h-screen p-5 md:p-9 ${styles.page}`}>
      <div className="mx-auto max-w-3xl">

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
          Upload Your Timetable
        </h1>

        <p className={`mt-3 text-sm leading-6 ${styles.muted}`}>
          Upload a clear photo of your college timetable.
          ACADOVA will scan your subjects, class days and timings.
        </p>

        <div className={`mt-8 rounded-2xl border p-6 md:p-8 ${styles.card} ${styles.border}`}>

          {!preview ? (
            <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-current/20 p-6 text-center">
              <span className="text-5xl">📄</span>

              <h2 className="mt-5 text-lg font-semibold">
                Choose Timetable Image
              </h2>

              <p className={`mt-2 text-sm ${styles.muted}`}>
                JPG, PNG or WEBP
              </p>

              <span className={`mt-5 rounded-xl px-5 py-3 text-sm font-semibold ${styles.button}`}>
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
            <div>
              <h2 className="mb-4 font-semibold">
                Timetable Preview
              </h2>

              <img
                src={preview}
                alt="Uploaded timetable preview"
                className="max-h-[500px] w-full rounded-xl border object-contain"
              />

              <p className={`mt-4 text-sm ${styles.muted}`}>
                {file?.name}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <label className={`cursor-pointer rounded-xl border px-5 py-3 text-sm ${styles.border}`}>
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
                  className="rounded-xl border border-red-400/40 px-5 py-3 text-sm text-red-500"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          <div className={`mt-7 rounded-xl p-4 ${dark ? 'bg-[#222E2A]' : 'bg-[#F3F7FA]'}`}>
            <p className="text-sm font-semibold">
              For best scanning results
            </p>

            <ul className={`mt-3 space-y-2 text-sm ${styles.muted}`}>
              <li>• Upload a clear and readable image.</li>
              <li>• Include all weekdays and time columns.</li>
              <li>• Avoid cropped or blurry photos.</li>
            </ul>
          </div>

          <button
            disabled={!file}
            onClick={() => onScan(file)}
            className={`mt-7 w-full rounded-xl px-5 py-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles.button}`}
          >
            Scan My Timetable →
          </button>

        </div>
      </div>
    </div>
  )
}

export default TimetableUpload
