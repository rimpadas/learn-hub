'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import type { Course } from './types'
import { courses as initialCourses } from './data'

interface CourseContextType {
  courses: Course[]
  addCourse: (course: Omit<Course, 'id' | 'createdAt' | 'students' | 'rating'>) => void
  updateCourse: (id: string, data: Partial<Course>) => void
  deleteCourse: (id: string) => void
  getCourse: (id: string) => Course | undefined
}

const CourseContext = createContext<CourseContextType | undefined>(undefined)

const STORAGE_KEY = 'learn-hub-courses'

function getStoredCourses(): Course[] {
  if (typeof window === 'undefined') {
    return initialCourses
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return initialCourses
    }

    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : initialCourses
  } catch {
    return initialCourses
  }
}

export function CourseProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[]>(getStoredCourses)

  const syncCoursesFromStorage = useCallback(() => {
    setCourses(getStoredCourses())
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    syncCoursesFromStorage()

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        syncCoursesFromStorage()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [syncCoursesFromStorage])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
    } catch {
      // Ignore storage write errors
    }
  }, [courses])

  const addCourse = useCallback(
    (course: Omit<Course, 'id' | 'createdAt' | 'students' | 'rating'>) => {
      const newCourse: Course = {
        ...course,
        id: `c${Date.now()}`,
        students: 0,
        rating: 0,
        createdAt: new Date().toISOString().split('T')[0],
      }
      setCourses((prev) => [...prev, newCourse])
    },
    []
  )

  const updateCourse = useCallback((id: string, data: Partial<Course>) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)))
  }, [])

  const deleteCourse = useCallback((id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const getCourse = useCallback(
    (id: string) => {
      return courses.find((c) => c.id === id)
    },
    [courses]
  )

  return (
    <CourseContext.Provider value={{ courses, addCourse, updateCourse, deleteCourse, getCourse }}>
      {children}
    </CourseContext.Provider>
  )
}

export function useCourses() {
  const context = useContext(CourseContext)
  if (context === undefined) {
    throw new Error('useCourses must be used within a CourseProvider')
  }
  return context
}
