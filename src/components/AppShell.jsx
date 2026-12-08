import { useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  NotebookPen,
  Settings,
  X,
} from 'lucide-react'
import BrandMark from './BrandMark'

export default function AppShell({
  theme,
  currentPage,
  onNavigate,
  onOpenMaterials,
  children,
}) {
  const dark = theme === 'dark'
  const themeClass = dark ? 'acadova-theme-dark' : 'acadova-theme-light'

  const isMorePage =
    currentPage === 'timetable-upload' ||
    currentPage === 'course-materials' ||
    currentPage === 'settings'

  const [desktopMoreOpen, setDesktopMoreOpen] = useState(isMorePage)
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)

  const primaryItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      Icon: LayoutDashboard,
      active: currentPage === 'dashboard',
      onSelect: () => onNavigate('dashboard'),
    },
    {
      id: 'timetable',
      label: 'Timetable',
      Icon: CalendarDays,
      active: currentPage === 'course-setup',
      onSelect: () => onNavigate('course-setup'),
    },
    {
      id: 'lecture-log',
      label: 'Lecture Log',
      Icon: NotebookPen,
      active: currentPage === 'lecture-log',
      onSelect: () => onNavigate('lecture-log'),
    },
    {
      id: 'study-mode',
      label: 'Study Mode',
      Icon: GraduationCap,
      active: currentPage === 'study-mode',
      onSelect: () => onNavigate('study-mode'),
    },
  ]

  const moreItems = [
    {
      id: 'course-setup',
      label: 'Course Setup',
      description: 'Manage enrolled courses & slots',
      Icon: BookOpen,
      active: currentPage === 'course-setup',
      onSelect: () => onNavigate('course-setup'),
    },
    {
      id: 'course-materials',
      label: 'Course Materials',
      description: 'Notes, slides & study files',
      Icon: FolderOpen,
      active: currentPage === 'course-materials',
      onSelect: () => onOpenMaterials(),
    },
    {
      id: 'timetable-upload',
      label: 'Timetable Upload',
      description: 'Manual & scanned timetable entries',
      Icon: CalendarPlus,
      active: currentPage === 'timetable-upload',
      onSelect: () => onNavigate('timetable-upload'),
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Profile, theme & account',
      Icon: Settings,
      active: currentPage === 'settings',
      onSelect: () => onNavigate('settings'),
    },
  ]

  return (
    <div
      className={`${themeClass} acadova-auth-enter min-h-screen bg-[var(--acadova-bg)] text-[var(--acadova-fg)] md:flex`}
    >
      {/* DESKTOP / LAPTOP LEFT SIDEBAR */}
      <aside
        aria-label="Primary navigation"
        className="hidden border-r border-[var(--acadova-sidebar-border)] bg-[var(--acadova-sidebar-bg)] text-[var(--acadova-sidebar-fg)] md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:overflow-y-auto md:p-6 lg:w-68"
      >
        <div className="flex items-center gap-2.5 text-2xl font-bold tracking-wider">
          <BrandMark
            size={30}
            star={dark ? '#E7F0EC' : '#EAF1F7'}
            ring={dark ? '#91D9BA' : '#9FC5DF'}
            bg="var(--acadova-sidebar-bg)"
          />
          <span>
            ACA
            <span className={dark ? 'text-[#91D9BA]' : 'text-[#9FC5DF]'}>
              DOVA
            </span>
          </span>
        </div>

        <p className="mt-2 text-xs text-[var(--acadova-sidebar-muted)] opacity-80">
          YOUR PERSONAL STUDY SPACE
        </p>

        <nav className="mt-8 flex flex-1 flex-col gap-1.5">
          {primaryItems.map(({ id, label, Icon, active, onSelect }) => (
            <button
              key={id}
              type="button"
              onClick={onSelect}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                active
                  ? 'bg-[var(--acadova-sidebar-active-bg)] font-semibold text-[var(--acadova-sidebar-active-fg)] shadow-sm'
                  : 'text-[var(--acadova-sidebar-muted)] hover:bg-white/10 hover:text-[var(--acadova-sidebar-fg)]'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.9} />
              <span className="truncate">{label}</span>
            </button>
          ))}

          {/* MORE EXPANDABLE SUBMENU */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setDesktopMoreOpen(open => !open)}
              aria-expanded={desktopMoreOpen}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                isMorePage
                  ? 'bg-[var(--acadova-sidebar-active-bg)] font-semibold text-[var(--acadova-sidebar-active-fg)] shadow-sm'
                  : 'text-[var(--acadova-sidebar-muted)] hover:bg-white/10 hover:text-[var(--acadova-sidebar-fg)]'
              }`}
            >
              <span className="flex items-center gap-3">
                <LayoutGrid className="h-5 w-5 shrink-0" strokeWidth={1.9} />
                <span>More</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  desktopMoreOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={1.9}
              />
            </button>

            {desktopMoreOpen && (
              <div className="mt-1.5 ml-3 flex flex-col gap-1 border-l border-white/15 pl-3">
                {moreItems.map(({ id, label, Icon, active, onSelect }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={onSelect}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                      active
                        ? 'bg-white/15 text-[var(--acadova-sidebar-fg)] font-semibold'
                        : 'text-[var(--acadova-sidebar-muted)] hover:bg-white/10 hover:text-[var(--acadova-sidebar-fg)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                    <span className="truncate">{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-semibold">Stay consistent.</p>
          <p className="mt-1.5 text-xs leading-5 text-[var(--acadova-sidebar-muted)] opacity-85">
            Small steps every day lead to big results.
          </p>
        </div>
      </aside>

      {/* MAIN PAGE CONTENT */}
      <div className="min-w-0 flex-1 overflow-x-hidden pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </div>

      {/* MOBILE FIXED BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--acadova-nav-border)] bg-[var(--acadova-nav-bg)] backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid grid-cols-5">
          {primaryItems.map(({ id, label, Icon, active, onSelect }) => {
            const highlighted = active && !mobileMoreOpen
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false)
                  onSelect()
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 transition ${
                  highlighted
                    ? 'text-[var(--acadova-nav-active-fg)]'
                    : 'text-[var(--acadova-nav-inactive-fg)]'
                }`}
              >
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                    highlighted ? 'bg-[var(--acadova-nav-active-bg)]' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={highlighted ? 2.2 : 1.8} />
                </span>
                <span
                  className={`max-w-full truncate text-[11px] leading-tight ${
                    highlighted ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {label}
                </span>
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen(open => !open)}
            aria-expanded={mobileMoreOpen}
            className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 transition ${
              mobileMoreOpen || isMorePage
                ? 'text-[var(--acadova-nav-active-fg)]'
                : 'text-[var(--acadova-nav-inactive-fg)]'
            }`}
          >
            <span
              className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                mobileMoreOpen || isMorePage
                  ? 'bg-[var(--acadova-nav-active-bg)]'
                  : ''
              }`}
            >
              <LayoutGrid
                className="h-5 w-5"
                strokeWidth={mobileMoreOpen || isMorePage ? 2.2 : 1.8}
              />
            </span>
            <span
              className={`max-w-full truncate text-[11px] leading-tight ${
                mobileMoreOpen || isMorePage ? 'font-semibold' : 'font-medium'
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      {/* MOBILE MORE BOTTOM SHEET */}
      {mobileMoreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
          className="fixed inset-0 z-50 flex items-end md:hidden"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMoreOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
          />

          <div
            className="acadova-sheet-up relative z-10 w-full rounded-t-3xl border-t border-[var(--acadova-border)] bg-[var(--acadova-card)] px-5 pt-3 text-[var(--acadova-fg)] shadow-2xl"
            style={{
              paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
            }}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--acadova-border)]" />

            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold">More</h2>
                <p className="text-xs text-[var(--acadova-muted)]">
                  All ACADOVA tools and settings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close More menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--acadova-border)] text-[var(--acadova-muted)] transition hover:bg-[var(--acadova-surface)]"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            <div className="space-y-2">
              {moreItems.map(({ id, label, description, Icon, active, onSelect }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false)
                    onSelect()
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition ${
                    active
                      ? 'border-[var(--acadova-accent)] bg-[var(--acadova-nav-active-bg)] text-[var(--acadova-nav-active-fg)]'
                      : 'border-[var(--acadova-border)] bg-[var(--acadova-surface)] text-[var(--acadova-fg)] hover:opacity-90'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-[var(--acadova-card)] text-[var(--acadova-nav-active-fg)]'
                        : 'bg-[var(--acadova-card)] text-[var(--acadova-muted)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block truncate text-xs text-[var(--acadova-muted)]">
                      {description}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
