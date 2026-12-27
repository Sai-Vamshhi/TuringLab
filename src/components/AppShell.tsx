import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  Cloud,
  Flame,
  LayoutDashboard,
  LogIn,
  Menu,
  Moon,
  PlayCircle,
  Search,
  Settings,
  Sun,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { ASSETS, getGlobalSearchResults } from '../data/curriculumData';
import { buildRouteHash } from '../hooks/useAppRouter';
import {
  CourseId,
  NotificationItem,
  UserProfile,
  ViewId,
  WorkspaceResourceTab,
} from '../types';
import { Avatar } from './Avatar';

interface AppShellProps {
  activeView: ViewId;
  onNavigate: (
    view: ViewId,
    options?: {
      courseId?: CourseId;
      topicId?: string;
      resourceTab?: WorkspaceResourceTab;
      assignmentId?: string | null;
    }
  ) => void;
  profile: UserProfile;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  authEmail: string | null;
  authPhotoUrl: string | null;
  onSignIn: () => void;
  streakDays: number;
  attendancePercent: number;
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onNotificationClick: (notification: NotificationItem) => void;
  children: React.ReactNode;
}

const VIEW_TITLES: Record<ViewId, string> = {
  dashboard: 'Student Dashboard',
  courses: 'Courses & Curriculum',
  workspace: 'Lecture & Quiz Workspace',
  assignments: 'Assignments & Mock Interviews',
  profile: 'Student Profile',
  settings: 'Settings',
};

const PRIMARY_NAV_ITEMS: Array<{
  id: ViewId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'Courses & Topics', icon: BookOpen },
  { id: 'workspace', label: 'Live & Quizzes', icon: PlayCircle },
  { id: 'assignments', label: 'Assignments & Mocks', icon: ClipboardCheck },
];

const ACCOUNT_NAV_ITEMS: Array<{
  id: ViewId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  onNavigate,
  profile,
  theme,
  onToggleTheme,
  authEmail,
  authPhotoUrl,
  onSignIn,
  streakDays,
  attendancePercent,
  notifications,
  onMarkAllNotificationsRead,
  onNotificationClick,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const searchResults = getGlobalSearchResults(searchQuery);

  const initials =
    profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'ML';

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: ViewId,
    options?: {
      courseId?: CourseId;
      topicId?: string;
      assignmentId?: string;
    }
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(view, options);
    setMobileNavOpen(false);
  };

  const renderNavLink = ({
    id,
    label,
    icon: Icon,
  }: {
    id: ViewId;
    label: string;
    icon: React.FC<{ className?: string }>;
  }) => {
    const active = activeView === id;
    return (
      <a
        key={id}
        href={buildRouteHash({ view: id })}
        aria-current={active ? 'page' : undefined}
        onClick={(e) => handleLinkClick(e, id)}
        className={`w-full flex items-center gap-2.5 px-3.5 py-2 rounded-sm font-body text-[14px] leading-[20px] font-medium transition-colors duration-150 whitespace-nowrap ${
          active
            ? 'bg-light-primary-container text-light-on-primary-container font-semibold'
            : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
        }`}
      >
        <Icon
          className={`w-[18px] h-[18px] shrink-0 ${
            active
              ? 'text-light-on-primary-container'
              : 'text-light-on-surface-variant'
          }`}
        />
        <span>{label}</span>
      </a>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-5">
      <div className="flex flex-col gap-7">
        {/* Brand */}
        <div className="flex items-center justify-between px-1">
          <a
            href={buildRouteHash({ view: 'dashboard' })}
            onClick={(e) => handleLinkClick(e, 'dashboard')}
            className="flex items-center gap-2.5 text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-primary text-light-on-primary shrink-0">
              <Terminal className="w-[18px] h-[18px]" strokeWidth={2.2} />
            </span>
            <span className="font-headline text-[20px] leading-[24px] tracking-[-0.3px] font-semibold text-light-on-surface whitespace-nowrap">
              TuringLab
            </span>
          </a>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Learning Navigation */}
        <div className="flex flex-col gap-5">
          <nav aria-label="Primary navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV_ITEMS.map(renderNavLink)}
          </nav>

          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-1">
            <span className="px-3.5 pb-1 text-[11px] font-semibold text-light-outline tracking-wider uppercase">
              Account
            </span>
            <nav aria-label="Account navigation" className="flex flex-col gap-1">
              {ACCOUNT_NAV_ITEMS.map(renderNavLink)}
            </nav>
          </div>
        </div>
      </div>

      {/* Student Cohort & Clickable Profile */}
      <div className="flex flex-col gap-3.5 pt-4 border-t border-light-outline-variant">
        <div className="px-2.5 py-2 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Flame className="w-4 h-4 text-light-primary fill-light-primary shrink-0" />
            <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface whitespace-nowrap">
              {streakDays}d Streak
            </span>
          </div>
          <span className="font-mono text-[12px] leading-[16px] font-medium text-light-secondary tabular-nums whitespace-nowrap">
            {profile.cohort}
          </span>
        </div>

        {authEmail ? (
          <div className="px-2.5 py-1.5 rounded-sm bg-light-secondary-container/40 flex items-center gap-1.5 text-[11px] font-semibold text-light-on-secondary-container">
            <Cloud className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Cloud sync active</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              onSignIn();
              setMobileNavOpen(false);
            }}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-light-primary text-light-on-primary text-[12px] font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
          >
            <LogIn className="w-3.5 h-3.5 shrink-0" />
            <span>Sign in to Sync</span>
          </button>
        )}

        <a
          href={buildRouteHash({ view: 'profile' })}
          onClick={(e) => handleLinkClick(e, 'profile')}
          className="flex items-center gap-2.5 p-1.5 -mx-1.5 rounded-sm hover:bg-light-surface-container transition-colors"
        >
          <Avatar
            src={authPhotoUrl || ASSETS.mayaAvatar}
            alt={profile.fullName}
            initials={initials}
            sizeClass="w-9 h-9"
          />
          <div className="min-w-0">
            <p className="font-body text-[14px] leading-[18px] font-semibold text-light-on-surface truncate">
              {profile.fullName}
            </p>
            <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant truncate">
              {profile.gradeLevel} · {profile.trackLabel}
            </p>
          </div>
        </a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-background text-light-on-background">
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen bg-light-surface border-r border-light-outline-variant flex-col sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-light-surface border-r border-light-outline-variant flex flex-col">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Shared Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-light-surface border-b border-light-outline-variant px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-sm border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-[20px] sm:text-[23px] leading-[30px] tracking-[-0.3px] font-semibold text-light-on-surface truncate">
              {VIEW_TITLES[activeView]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Search */}
            <div ref={searchRef} className="relative hidden md:block w-64 lg:w-72">
              <Search className="w-4 h-4 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                aria-label="Search courses, topics, assignments, or pages"
                placeholder="Search courses, topics, quizzes..."
                className="w-full pl-9 pr-3 py-1.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant text-[13px] leading-[18px] text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-primary focus:border-light-primary"
              />

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 left-0 top-full mt-2 bg-light-surface border border-light-outline-variant rounded-md shadow-lg overflow-hidden z-40">
                  {searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-[13px] text-light-on-surface-variant">
                      No matches for &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    <ul className="divide-y divide-light-outline-variant max-h-80 overflow-y-auto">
                      {searchResults.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigate(item.view, {
                                courseId: item.courseId,
                                topicId: item.topicId,
                                assignmentId: item.assignmentId ?? null,
                              });
                              setSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-light-surface-container-low transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-light-on-surface truncate">
                                {item.title}
                              </span>
                              <span className="text-[11px] font-mono text-light-secondary shrink-0">
                                {item.kind}
                              </span>
                            </div>
                            <p className="text-[12px] text-light-on-surface-variant truncate mt-0.5">
                              {item.subtitle}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Attendance indicator */}
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-[12px] leading-[16px] font-medium tabular-nums whitespace-nowrap shrink-0">
              <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{attendancePercent}% Attendance</span>
            </span>

            {/* Quick theme switch */}
            <button
              type="button"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span
                    role="status"
                    aria-label={`${unreadCount} unread notifications`}
                    className="absolute top-1.5 right-1.5 inline-block w-2 h-2 rounded-full bg-light-primary"
                  />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] bg-light-surface border border-light-outline-variant rounded-md shadow-lg overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-light-on-surface">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllNotificationsRead}
                        className="text-[12px] font-semibold text-light-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <ul className="divide-y divide-light-outline-variant max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onNotificationClick(n);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-light-surface-container-low transition-colors ${
                            !n.read ? 'bg-light-primary-container/20' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[13px] font-semibold text-light-on-surface">
                              {n.title}
                            </p>
                            <span className="text-[11px] font-mono text-light-outline shrink-0 tabular-nums">
                              {n.timeAgo}
                            </span>
                          </div>
                          <p className="text-[12px] text-light-on-surface-variant mt-0.5 leading-[17px]">
                            {n.detail}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="px-4 py-2.5 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between text-[12px]">
                    <a
                      href={buildRouteHash({ view: 'profile' })}
                      onClick={(e) => {
                        handleLinkClick(e, 'profile');
                        setNotifOpen(false);
                      }}
                      className="font-semibold text-light-on-surface-variant hover:text-light-primary"
                    >
                      View Profile
                    </a>
                    <a
                      href={buildRouteHash({ view: 'settings' })}
                      onClick={(e) => {
                        handleLinkClick(e, 'settings');
                        setNotifOpen(false);
                      }}
                      className="font-semibold text-light-on-surface-variant hover:text-light-primary"
                    >
                      Alert Settings
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
