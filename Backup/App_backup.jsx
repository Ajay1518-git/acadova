
import { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import LectureLog from './pages/LectureLog'
import StudyMode from './pages/StudyMode'
import TimetableUpload from './components/TimetableUploadComponent.jsx'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('acadova-theme') || 'light'
  })

  const [selectedClass, setSelectedClass] = useState(null)

  const [lectureTopics, setLectureTopics] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('acadova-lecture-topics')) || []
    } catch {
      return []
    }
  })

  const [manualCourses, setManualCourses] = useState(() => {
    try {
      const savedCourses = localStorage.getItem('acadova-courses')

      if (savedCourses) {
        return JSON.parse(savedCourses)
      }

      const savedTopics =
        JSON.parse(localStorage.getItem('acadova-lecture-topics')) || []

      return savedTopics.reduce((courses, topic) => {
        const exists = courses.some(
          (course) =>
            course.code === topic.code &&
            course.name === topic.course
        )

        if (!exists && topic.course) {
          courses.push({
            id: `${topic.code}-${topic.course}`,
            name: topic.course,
            code: topic.code || '',
          })
        }

        return courses
      }, [])
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('acadova-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(
      'acadova-lecture-topics',
      JSON.stringify(lectureTopics)
    )
  }, [lectureTopics])

  useEffect(() => {
    localStorage.setItem(
      'acadova-courses',
      JSON.stringify(manualCourses)
    )
  }, [manualCourses])

  const toggleTheme = () => {
    setTheme((current) =>
      current === 'light' ? 'dark' : 'light'
    )
  }

  // ADD COURSE
  const handleAddCourse = ({ name, code }) => {
    const cleanName = name.trim()

    const exists = manualCourses.some(
      (course) =>
        course.name.toLowerCase() === cleanName.toLowerCase()
    )

    if (exists) {
      alert('This course already exists.')
      return
    }

    setManualCourses((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        name: cleanName,
        code: code.trim().toUpperCase(),
      },
    ])
  }

  // EDIT COURSE
  const handleEditCourse = (id, updatedCourse) => {
    const oldCourse = manualCourses.find(
      (course) => course.id === id
    )

    const cleanName = updatedCourse.name.trim()
    const cleanCode = updatedCourse.code.trim().toUpperCase()

    if (!cleanName) {
      alert('Course name cannot be empty.')
      return
    }

    const exists = manualCourses.some(
      (course) =>
        course.id !== id &&
        course.name.toLowerCase() === cleanName.toLowerCase()
    )

    if (exists) {
      alert('A course with this name already exists.')
      return
    }

    // Link older topics to this course before updating its details
    if (oldCourse) {
      setLectureTopics((current) =>
        current.map((topic) => {
          const matchesOldCourse =
            topic.course === oldCourse.name &&
            (topic.code || '') === (oldCourse.code || '')

          if (topic.courseId === id || (!topic.courseId && matchesOldCourse)) {
            return { ...topic, courseId: id }
          }

          return topic
        })
      )
    }

    setManualCourses((current) =>
      current.map((course) =>
        course.id === id
          ? {
              ...course,
              name: cleanName,
              code: cleanCode,
            }
          : course
      )
    )
  }

  // DELETE COURSE AND ITS TOPICS
  const handleDeleteCourse = (id) => {
    const course = manualCourses.find(
      (item) => item.id === id
    )

    if (!course) return

    const confirmed = window.confirm(
      `Delete ${course.name} and all its recorded topics? This cannot be undone.`
    )

    if (!confirmed) return

    setManualCourses((current) =>
      current.filter((item) => item.id !== id)
    )

    setLectureTopics((current) =>
      current.filter((topic) => {
        if (topic.courseId) {
          return topic.courseId !== id
        }

        // Also remove older topics saved before course IDs were added
        const belongsToCourse =
          topic.course === course.name &&
          (topic.code || '') === (course.code || '')

        return !belongsToCourse
      })
    )
  }

  // ADD TOPIC
  const handleAddTopic = ({ date, courseId, course, code, topic }) => {
    const newTopic = {
      id: `${Date.now()}-${Math.random()}`,
      courseId,
      date,
      course,
      code,
      topic,
      status: 'Pending',
    }

    setLectureTopics((current) => [newTopic, ...current])
  }

  // TOGGLE TOPIC STATUS
  const handleToggleTopicStatus = (id) => {
    setLectureTopics((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === 'Completed'
                  ? 'Pending'
                  : 'Completed',
            }
          : item
      )
    )
  }

  const handleTimetableScan = (file) => {
    alert(
      `Timetable selected: ${file.name}\n\nAI scanning will be connected in the next step.`
    )
  }

  if (currentPage === 'timetable-upload') {
    return (
      <TimetableUpload
        theme={theme}
        onBack={() => setCurrentPage('dashboard')}
        onScan={handleTimetableScan}
      />
    )
  }

  if (currentPage === 'lecture-log') {
    return (
      <LectureLog
        onBack={() => setCurrentPage('dashboard')}
        theme={theme}
        onToggleTheme={toggleTheme}
        selectedClass={selectedClass}
        topics={lectureTopics}
        onAddTopic={handleAddTopic}
        onToggleTopicStatus={handleToggleTopicStatus}
        courses={manualCourses}
        onAddCourse={handleAddCourse}
        onEditCourse={handleEditCourse}
        onDeleteCourse={handleDeleteCourse}
      />
    )
  }

  if (currentPage === 'study-mode') {
    return (
      <StudyMode
        onBack={() => setCurrentPage('dashboard')}
        theme={theme}
        onToggleTheme={toggleTheme}
        topics={lectureTopics}
        onToggleTopicStatus={handleToggleTopicStatus}
      />
    )
  }

  return (
    <Dashboard
      onOpenLectureLog={(classItem) => {
        setSelectedClass(classItem || null)
        setCurrentPage('lecture-log')
      }}
      onOpenStudyMode={() => setCurrentPage('study-mode')}
      onOpenTimetableUpload={() => setCurrentPage('timetable-upload')}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  )
}

export default App
