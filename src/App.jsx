
import { useState } from 'react'
import Dashboard from './pages/Dashboard'
import LectureLog from './pages/LectureLog'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')

  return (
    <>
      {currentPage === 'dashboard' ? (
        <Dashboard onOpenLectureLog={() => setCurrentPage('lecture-log')} />
      ) : (
        <LectureLog onBack={() => setCurrentPage('dashboard')} />
      )}
    </>
  )
}

export default App
