import { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import LectureLog from './pages/LectureLog'
import StudyMode from './pages/StudyMode'
import TimetableUpload from './components/TimetableUploadComponent.jsx'
import CourseSetup from './components/CourseSetup'
import CourseMaterials from './components/CourseMaterials'
import useAuth from './hooks/useAuth'
import useCloudSync from './hooks/useCloudSync'
import CloudStatusScreen from './components/CloudStatusScreen'
import AppShell from './components/AppShell'
import SyncBadge from './components/SyncBadge'
import Settings from './pages/Settings'
import AuthScreens from './components/auth/AuthScreens'
import ConfigMissing from './components/auth/ConfigMissing'
import { isSupabaseConfigured } from './lib/supabaseClient'

function AppContent({ user, onLogout }) {
  const [currentPage, setCurrentPage] = useState('dashboard')

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('acadova-theme') || 'light'
  })

  const [selectedClass, setSelectedClass] = useState(null)
  const [selectedMaterialCourse, setSelectedMaterialCourse] = useState(null)

  // LECTURE TOPICS
  const [lectureTopics, setLectureTopics] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('acadova-lecture-topics')) || []
    } catch {
      return []
    }
  })

  // MANUAL COURSES FOR LECTURE LOG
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
          course =>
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

  // ACADEMIC COURSES WITH RESERVED SLOTS
  const [academicCourses, setAcademicCourses] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('acadova-academic-courses')
      ) || []
    } catch {
      return []
    }
  })

  // OLD TIMETABLE DATA
  const [timetable, setTimetable] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('acadova-timetable')) || []
    } catch {
      return []
    }
  })

  // CLOUD SYNC (Supabase): loads this user's data and saves every change
  const cloud = useCloudSync({
    user,
    academicCourses,
    setAcademicCourses,
    manualCourses,
    setManualCourses,
    lectureTopics,
    setLectureTopics,
    timetable,
    setTimetable,
  })

  // SAVE THEME
  useEffect(() => {
    localStorage.setItem('acadova-theme', theme)
  }, [theme])

  // SAVE LECTURE TOPICS
  useEffect(() => {
    localStorage.setItem(
      'acadova-lecture-topics',
      JSON.stringify(lectureTopics)
    )
  }, [lectureTopics])

  // SAVE MANUAL COURSES
  useEffect(() => {
    localStorage.setItem(
      'acadova-courses',
      JSON.stringify(manualCourses)
    )
  }, [manualCourses])

  // SAVE ACADEMIC COURSES
  useEffect(() => {
    localStorage.setItem(
      'acadova-academic-courses',
      JSON.stringify(academicCourses)
    )
  }, [academicCourses])

  // SAVE OLD TIMETABLE
  useEffect(() => {
    localStorage.setItem(
      'acadova-timetable',
      JSON.stringify(timetable)
    )
  }, [timetable])

  const toggleTheme = () => {
    setTheme(current =>
      current === 'light' ? 'dark' : 'light'
    )
  }

  // SAVE ACADEMIC COURSES
  const handleSaveAcademicCourses = courses => {
    // Remove old timetable courses from manual list.
    // This prevents deleted timetable courses from reappearing.
    setManualCourses(current =>
      current.filter(manualCourse => {
        const matchesOldCourse = academicCourses.some(
          academicCourse =>
            (
              academicCourse.code &&
              manualCourse.code &&
              academicCourse.code.toUpperCase() ===
                manualCourse.code.toUpperCase()
            ) ||
            academicCourse.name.trim().toLowerCase() ===
              manualCourse.name.trim().toLowerCase()
        )

        const matchesNewCourse = courses.some(
          academicCourse =>
            (
              academicCourse.code &&
              manualCourse.code &&
              academicCourse.code.toUpperCase() ===
                manualCourse.code.toUpperCase()
            ) ||
            academicCourse.name.trim().toLowerCase() ===
              manualCourse.name.trim().toLowerCase()
        )

        return !matchesOldCourse && !matchesNewCourse
      })
    )

    setAcademicCourses(courses)
    setCurrentPage('dashboard')
  }

  // COMBINE TIMETABLE AND MANUAL COURSES
  const lectureLogCourses = [
    ...academicCourses,
    ...manualCourses.filter(manualCourse =>
      !academicCourses.some(academicCourse =>
        (
          academicCourse.code &&
          manualCourse.code &&
          academicCourse.code.toUpperCase() ===
            manualCourse.code.toUpperCase()
        ) ||
        academicCourse.name.trim().toLowerCase() ===
          manualCourse.name.trim().toLowerCase()
      )
    ),
  ]

  // ADD COURSE
  const handleAddCourse = ({ name, code }) => {
    const cleanName = name.trim()
    const cleanCode = code.trim().toUpperCase()

    const existsInManual = manualCourses.some(
      course =>
        course.name.toLowerCase() === cleanName.toLowerCase()
    )

    const existsInAcademic = academicCourses.some(
      course =>
        (
          cleanCode &&
          course.code &&
          course.code.toUpperCase() === cleanCode
        ) ||
        course.name.trim().toLowerCase() === cleanName.toLowerCase()
    )

    if (existsInManual || existsInAcademic) {
      alert('This course already exists.')
      return
    }

    setManualCourses(current => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        name: cleanName,
        code: cleanCode,
      },
    ])
  }

  // EDIT COURSE (academic or manual)
  const handleEditCourse = (id, updatedCourse) => {
    const academicMatch = academicCourses.find(course => course.id === id)
    const manualMatch = manualCourses.find(course => course.id === id)
    const oldCourse = academicMatch || manualMatch

    if (!oldCourse) {
      return { ok: false, error: 'Course not found.' }
    }

    const cleanName = updatedCourse.name.trim()
    const cleanCode = updatedCourse.code.trim().toUpperCase()

    if (!cleanName) {
      return { ok: false, error: 'Course name cannot be empty.' }
    }

    const conflicts = [...academicCourses, ...manualCourses].some(
      course =>
        course.id !== id &&
        ((cleanCode &&
          course.code &&
          course.code.toUpperCase() === cleanCode) ||
          course.name.trim().toLowerCase() === cleanName.toLowerCase())
    )

    if (conflicts) {
      return {
        ok: false,
        error: 'A course with this name or code already exists.',
      }
    }

    setLectureTopics(current =>
      current.map(topic => {
        const matchesOldCourse =
          topic.course === oldCourse.name &&
          (topic.code || '') === (oldCourse.code || '')

        if (
          topic.courseId === id ||
          (!topic.courseId && matchesOldCourse)
        ) {
          return {
            ...topic,
            courseId: id,
            course: cleanName,
            code: cleanCode,
          }
        }

        return topic
      })
    )

    if (academicMatch) {
      setAcademicCourses(current =>
        current.map(course =>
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

    if (manualMatch) {
      setManualCourses(current =>
        current.map(course =>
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

    if (selectedMaterialCourse?.id === id) {
      setSelectedMaterialCourse(current =>
        current ? { ...current, name: cleanName, code: cleanCode } : current
      )
    }

    if (selectedClass?.id === id) {
      setSelectedClass(current =>
        current ? { ...current, name: cleanName, code: cleanCode } : current
      )
    }

    return { ok: true, message: `${cleanName} updated.` }
  }

  // DELETE COURSE (academic or manual) AND ITS TOPICS
  const handleDeleteCourse = id => {
    const academicMatch = academicCourses.find(item => item.id === id)
    const manualMatch = manualCourses.find(item => item.id === id)
    const course = academicMatch || manualMatch

    if (!course) {
      return { ok: false, error: 'Course not found.' }
    }

    const confirmed = window.confirm(
      `Delete ${course.name} and all its recorded topics? This cannot be undone.`
    )

    if (!confirmed) {
      return { ok: false, cancelled: true }
    }

    if (academicMatch) {
      setAcademicCourses(current =>
        current.filter(item => item.id !== id)
      )
    }

    if (manualMatch) {
      setManualCourses(current =>
        current.filter(item => item.id !== id)
      )
    }

    setLectureTopics(current =>
      current.filter(topic => {
        if (topic.courseId) {
          return topic.courseId !== id
        }

        const belongsToCourse =
          topic.course === course.name &&
          (topic.code || '') === (course.code || '')

        return !belongsToCourse
      })
    )

    if (selectedMaterialCourse?.id === id) {
      setSelectedMaterialCourse(null)
    }

    if (selectedClass?.id === id) {
      setSelectedClass(null)
    }

    return { ok: true, message: `${course.name} deleted.` }
  }

  // ADD TOPIC
  const handleAddTopic = ({
    date,
    courseId,
    course,
    code,
    topic,
  }) => {
    const newTopic = {
      id: `${Date.now()}-${Math.random()}`,
      courseId,
      date,
      course,
      code,
      topic,
      status: 'Pending',
    }

    setLectureTopics(current => [newTopic, ...current])
  }

  // TOGGLE TOPIC STATUS
  const handleToggleTopicStatus = id => {
    setLectureTopics(current =>
      current.map(item =>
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

    // EDIT TOPIC
  const handleEditTopic = (id, updatedData) => {
    if (!updatedData.topic.trim()) {
      alert('Topic name cannot be empty.')
      return
    }

    setLectureTopics(current =>
      current.map(item =>
        item.id === id
          ? {
              ...item,
              topic: updatedData.topic.trim(),
              date: updatedData.date,
            }
          : item
      )
    )
  }

  // DELETE TOPIC
  const handleDeleteTopic = id => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this topic?'
    )

    if (!confirmed) return

    setLectureTopics(current =>
      current.filter(item => item.id !== id)
    )
  }

  // SAVE OLD TIMETABLE
  const handleSaveTimetable = schedule => {
    setTimetable(schedule)
  }

  // IMAGE UPLOAD
  const handleTimetableScan = file => {
    alert(
      `Timetable selected: ${file.name}\n\nAI scanning will be connected in the next step.`
    )
  }

  // WAIT FOR CLOUD DATA BEFORE SHOWING ANY PAGE
  if (cloud.status !== 'ready') {
    return (
      <CloudStatusScreen
        status={cloud.status}
        dark={theme === 'dark'}
        onRetry={cloud.retry}
        onLogout={onLogout}
      />
    )
  }

  const handleNavSelect = page => {
    if (page === 'lecture-log') setSelectedClass(null)
    setCurrentPage(page)
  }

  const handleOpenMaterialsFromNav = () => {
    if (selectedMaterialCourse) {
      setCurrentPage('course-materials')
      return
    }
    if (lectureLogCourses.length > 0) {
      setSelectedMaterialCourse(lectureLogCourses[0])
      setCurrentPage('course-materials')
      return
    }
    setSelectedClass(null)
    setCurrentPage('lecture-log')
  }

  let activePage

  // NEW COURSE SETUP
  if (currentPage === 'course-setup') {
    activePage = (
      <CourseSetup
        theme={theme}
        onBack={() => setCurrentPage('dashboard')}
        onSaveCourses={handleSaveAcademicCourses}
        initialCourses={academicCourses}
      />
    )
  } else if (currentPage === 'timetable-upload') {
    // OLD TIMETABLE PAGE
    activePage = (
      <TimetableUpload
        theme={theme}
        onBack={() => setCurrentPage('dashboard')}
        onScan={handleTimetableScan}
        timetable={timetable}
        onSaveTimetable={handleSaveTimetable}
      />
    )
  } else if (currentPage === 'course-materials' && selectedMaterialCourse) {
    // COURSE MATERIALS
    activePage = (
      <CourseMaterials
        course={selectedMaterialCourse}
        theme={theme}
        onBack={() => setCurrentPage('lecture-log')}
      />
    )
  } else if (currentPage === 'lecture-log') {
    // LECTURE LOG
    activePage = (
      <LectureLog
        onBack={() => setCurrentPage('dashboard')}
        theme={theme}
        onToggleTheme={toggleTheme}
        selectedClass={selectedClass}
        topics={lectureTopics}
        onAddTopic={handleAddTopic}
        onToggleTopicStatus={handleToggleTopicStatus}
        onEditTopic={handleEditTopic}
        onDeleteTopic={handleDeleteTopic}
        courses={lectureLogCourses}
        onAddCourse={handleAddCourse}
        onEditCourse={handleEditCourse}
        onDeleteCourse={handleDeleteCourse}
        onOpenMaterials={course => {
          setSelectedMaterialCourse(course)
          setCurrentPage('course-materials')
        }}
      />
    )
  } else if (currentPage === 'settings') {
    // SETTINGS
    activePage = (
      <Settings
        user={user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBack={() => setCurrentPage('dashboard')}
        onLogout={onLogout}
      />
    )
  } else if (currentPage === 'study-mode') {
    // STUDY MODE
    activePage = (
      <StudyMode
        onBack={() => setCurrentPage('dashboard')}
        theme={theme}
        onToggleTheme={toggleTheme}
        topics={lectureTopics}
        onToggleTopicStatus={handleToggleTopicStatus}
      />
    )
  } else {
    // DASHBOARD
    activePage = (
      <Dashboard
        onOpenLectureLog={classItem => {
          setSelectedClass(classItem || null)
          setCurrentPage('lecture-log')
        }}
        onOpenStudyMode={() => setCurrentPage('study-mode')}
        onOpenTimetableUpload={() => setCurrentPage('course-setup')}
        lectureTopics={lectureTopics}
        onToggleTopicStatus={handleToggleTopicStatus}
        academicCourses={academicCourses}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    )
  }

  return (
    <AppShell
      theme={theme}
      currentPage={currentPage}
      onNavigate={handleNavSelect}
      onOpenMaterials={handleOpenMaterialsFromNav}
    >
      {activePage}
    </AppShell>
  )
}

function App() {
  const {
    session,
    loading,
    recovery,
    authError,
    clearRecovery,
    clearAuthError,
    signOut,
  } = useAuth()

  if (!isSupabaseConfigured) return <ConfigMissing />

  if (loading) {
    const savedTheme = localStorage.getItem('acadova-theme') || 'light'
    return <CloudStatusScreen status="loading" dark={savedTheme === 'dark'} />
  }

  if (!session || recovery || authError) {
    return (
      <AuthScreens
        recovery={recovery}
        authError={authError}
        onClearAuthError={clearAuthError}
        onRecoveryDone={clearRecovery}
        onCancelRecovery={async () => {
          clearRecovery()
          await signOut()
        }}
      />
    )
  }

  return (
    <>
      <AppContent user={session.user} onLogout={signOut} />
      <SyncBadge />
    </>
  )
}

export default App
