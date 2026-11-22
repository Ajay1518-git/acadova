import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// Remembers which account the browser's local data belongs to, so a second
// person logging in on the same browser never inherits the first person's data.
const OWNER_KEY = 'acadova-data-owner'

const emitSync = state =>
  window.dispatchEvent(new CustomEvent('acadova-sync', { detail: state }))

const dateOrNull = value =>
  /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? value : null

const dedupe = rows => [...new Map(rows.map(row => [row.id, row])).values()]

const buildCourseRows = (userId, academic, manual) =>
  dedupe([
    ...academic.map((course, index) => ({
      user_id: userId,
      id: String(course.id),
      kind: 'academic',
      code: course.code || '',
      name: course.name || '',
      slots: Array.isArray(course.slots) ? course.slots : [],
      room: course.room || '',
      venue: course.venue || '',
      position: index,
    })),
    ...manual.map((course, index) => ({
      user_id: userId,
      id: String(course.id),
      kind: 'manual',
      code: course.code || '',
      name: course.name || '',
      slots: [],
      room: '',
      venue: '',
      position: index,
    })),
  ])

const buildTopicRows = (userId, topics) =>
  dedupe(
    topics.map((item, index) => ({
      user_id: userId,
      id: String(item.id),
      course_id: item.courseId ? String(item.courseId) : null,
      course: item.course || '',
      code: item.code || '',
      topic: item.topic || '',
      date: dateOrNull(item.date),
      status: item.status === 'Completed' ? 'Completed' : 'Pending',
      // Newest topics sit at the front of the array, so they get the highest position.
      position: topics.length - index,
    }))
  )

const toMap = rows => new Map(rows.map(row => [row.id, JSON.stringify(row)]))

export default function useCloudSync({
  user,
  academicCourses,
  setAcademicCourses,
  manualCourses,
  setManualCourses,
  lectureTopics,
  setLectureTopics,
  timetable,
  setTimetable,
}) {
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)

  const latest = useRef({})
  latest.current = { academicCourses, manualCourses, lectureTopics, timetable }

  const lastSynced = useRef({
    courses: new Map(),
    topics: new Map(),
    timetable: '[]',
  })
  const chain = useRef(Promise.resolve())

  // LOAD FROM CLOUD (runs once after login)
  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setStatus('loading')

      const [coursesResult, topicsResult, timetableResult] = await Promise.all([
        supabase.from('courses').select('*').order('position', { ascending: true }),
        supabase.from('lecture_topics').select('*').order('position', { ascending: false }),
        supabase.from('timetables').select('schedule_data').maybeSingle(),
      ])

      if (cancelled) return

      const failed =
        coursesResult.error || topicsResult.error || timetableResult.error

      if (failed) {
        console.error('ACADOVA cloud load failed:', failed)
        setStatus('error')
        return
      }

      const courseRows = coursesResult.data || []
      const topicRows = topicsResult.data || []
      const schedule = timetableResult.data?.schedule_data || []

      const cloudHasData =
        courseRows.length > 0 || topicRows.length > 0 || schedule.length > 0

      if (cloudHasData) {
        // Cloud is the source of truth.
        const academic = courseRows
          .filter(row => row.kind === 'academic')
          .map(row => ({
            id: row.id,
            code: row.code,
            name: row.name,
            slots: row.slots || [],
            room: row.room || '',
            venue: row.venue || '',
          }))
        const manual = courseRows
          .filter(row => row.kind === 'manual')
          .map(row => ({ id: row.id, name: row.name, code: row.code }))
        const topics = topicRows.map(row => {
          const item = {
            id: row.id,
            date: row.date || '',
            course: row.course,
            code: row.code,
            topic: row.topic,
            status: row.status,
          }
          if (row.course_id) item.courseId = row.course_id
          return item
        })

        setAcademicCourses(academic)
        setManualCourses(manual)
        setLectureTopics(topics)
        setTimetable(schedule)

        lastSynced.current = {
          courses: toMap(buildCourseRows(user.id, academic, manual)),
          topics: toMap(buildTopicRows(user.id, topics)),
          timetable: JSON.stringify(schedule),
        }
      } else {
        const owner = localStorage.getItem(OWNER_KEY)

        if (owner && owner !== user.id) {
          // Local data belongs to a different account: do not import it.
          setAcademicCourses([])
          setManualCourses([])
          setLectureTopics([])
          setTimetable([])
        }
        // Otherwise the existing local data is this user's: the sync below uploads it.

        lastSynced.current = { courses: new Map(), topics: new Map(), timetable: '[]' }
      }

      localStorage.setItem(OWNER_KEY, user.id)
      setStatus('ready')
    }

    load()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, attempt])

  const syncTable = async (table, rows, last) => {
    const next = toMap(rows)
    const changed = rows.filter(row => last.get(row.id) !== next.get(row.id))
    const removed = [...last.keys()].filter(id => !next.has(id))

    if (changed.length) {
      const { error } = await supabase
        .from(table)
        .upsert(changed, { onConflict: 'user_id,id' })
      if (error) throw error
    }

    if (removed.length) {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('user_id', user.id)
        .in('id', removed)
      if (error) throw error
    }

    return next
  }

  const doSync = async () => {
    const data = latest.current
    emitSync('saving')

    try {
      const courses = await syncTable(
        'courses',
        buildCourseRows(user.id, data.academicCourses, data.manualCourses),
        lastSynced.current.courses
      )
      lastSynced.current.courses = courses

      const topics = await syncTable(
        'lecture_topics',
        buildTopicRows(user.id, data.lectureTopics),
        lastSynced.current.topics
      )
      lastSynced.current.topics = topics

      const scheduleJson = JSON.stringify(data.timetable)
      if (scheduleJson !== lastSynced.current.timetable) {
        const { error } = await supabase.from('timetables').upsert(
          {
            user_id: user.id,
            schedule_data: data.timetable,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        )
        if (error) throw error
        lastSynced.current.timetable = scheduleJson
      }

      emitSync('saved')
    } catch (error) {
      console.error('ACADOVA cloud save failed:', error)
      emitSync('error')
    }
  }

  const enqueue = () => {
    chain.current = chain.current.then(doSync)
  }

  // SAVE TO CLOUD (a moment after every change)
  useEffect(() => {
    if (status !== 'ready') return undefined

    const timer = setTimeout(enqueue, 600)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, academicCourses, manualCourses, lectureTopics, timetable])

  // Try again automatically when the internet comes back
  useEffect(() => {
    if (status !== 'ready') return undefined

    window.addEventListener('online', enqueue)
    return () => window.removeEventListener('online', enqueue)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const retry = useCallback(() => setAttempt(value => value + 1), [])

  return { status, retry }
}
