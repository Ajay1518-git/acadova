
function LectureLog({ onBack }) {
  return (
    <div className="min-h-screen bg-[#0B0B12] p-5 text-white md:p-9">
      <header>
        <button
  onClick={onBack}
  className="mb-6 rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-white/5"
>
  ← Back to Dashboard
</button>
        <p className="text-sm text-purple-300">ACADOVA / ACADEMICS</p>
        <h1 className="mt-2 text-3xl font-bold">Lecture Log</h1>
        <p className="mt-2 text-sm text-gray-400">
          Keep track of everything you learn in class.
        </p>
      </header>

      <section className="mt-8 rounded-2xl border border-white/10 bg-[#12121D] p-6">
        <h2 className="text-lg font-semibold">Record Class Topics</h2>
        <p className="mt-2 text-sm text-gray-400">
          Add topics covered in today's or previous classes.
        </p>

        <div className="mt-6">
          <label className="text-sm text-gray-300">Select Date</label>
          <input
            type="date"
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0B12] p-3 text-white"
          />
        </div>

        <div className="mt-5">
          <label className="text-sm text-gray-300">Select Course</label>
          <select className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0B12] p-3 text-white">
            <option value="">Choose a course</option>
            <option>Electric Circuits (EEE1001)</option>
            <option>Probability (MAT1003)</option>
            <option>Object Oriented Programming (CSE2001)</option>
          </select>
        </div>

        <div className="mt-5">
          <label className="text-sm text-gray-300">Topic Name</label>
          <input
            type="text"
            placeholder="Enter the topic covered..."
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B0B12] p-3 text-white placeholder:text-gray-600"
          />
        </div>

        <button className="mt-6 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold hover:bg-purple-500">
          + Add Topic
        </button>
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-[#12121D] p-6">
        <h2 className="text-lg font-semibold">Your Lecture History</h2>
        <p className="mt-2 text-sm text-gray-500">
          Your recorded class topics will appear here.
        </p>
      </section>
    </div>
  )
}

export default LectureLog
