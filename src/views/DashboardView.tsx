import React, { useState } from 'react';
import { ArrowRight, Mic, Video } from 'lucide-react';
import {
  ASSETS,
  COURSE_TRACKS,
  RECENT_ATTENDANCE,
} from '../data/curriculumData';
import {
  CourseId,
  MockInterview,
  PendingTask,
  TaskType,
  ViewId,
  WorkspaceResourceTab,
} from '../types';
import { Avatar } from '../components/Avatar';

interface DashboardViewProps {
  studentFirstName: string;
  tasks: PendingTask[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (
    view: ViewId,
    options?: {
      courseId?: CourseId;
      topicId?: string;
      resourceTab?: WorkspaceResourceTab;
      assignmentId?: string;
    }
  ) => void;
  courseProgressMap: Record<CourseId, { percent: number; quizAvg: number }>;
  attendancePercent: number;
  quizAverage: number;
  quizzesCompletedCount: number;
  assignmentsCompletedCount: number;
  assignmentsTotalCount: number;
  upcomingMock: MockInterview | undefined;
}

const FILTER_OPTIONS: Array<{ id: 'all' | TaskType; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'assignment', label: 'Assignments' },
  { id: 'lecture', label: 'Lectures' },
  { id: 'quiz', label: 'Quizzes' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  studentFirstName,
  tasks,
  onToggleTask,
  onNavigate,
  courseProgressMap,
  attendancePercent,
  quizAverage,
  quizzesCompletedCount,
  assignmentsCompletedCount,
  assignmentsTotalCount,
  upcomingMock,
}) => {
  const [taskFilter, setTaskFilter] = useState<'all' | TaskType>('all');
  const [hoveredSession, setHoveredSession] = useState<string | null>(null);

  const remainingCount = tasks.filter((t) => !t.completed).length;
  const visibleTasks =
    taskFilter === 'all' ? tasks : tasks.filter((t) => t.type === taskFilter);

  const activeSession = RECENT_ATTENDANCE.find((s) => s.id === hoveredSession);

  return (
    <div className="flex flex-col gap-6 animate-surface-in">
      {/* Welcome Line */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
            Sunday, Dec 27, 2026 · Week 6 of 12
          </p>
          <h2 className="font-headline text-[26px] sm:text-[32px] leading-[34px] sm:leading-[40px] tracking-[-0.4px] font-semibold text-light-on-surface text-balance">
            Welcome back, {studentFirstName}. You have {remainingCount} pending{' '}
            {remainingCount === 1 ? 'task' : 'tasks'} this week.
          </h2>
        </div>
        <a
          href="#/courses/preprocessing"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('courses');
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[14px] leading-[20px] font-semibold hover:bg-light-surface-container-low transition-colors shrink-0 whitespace-nowrap self-start sm:self-auto"
        >
          <span>Browse All Courses</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </section>

      {/* Asymmetric 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Featured Live Lecture Card */}
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
            <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-body text-[12px] leading-[16px] font-semibold"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-light-primary"
                      aria-hidden="true"
                    />
                    <span>LIVE NOW</span>
                  </span>
                  <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
                    Data Preprocessing • Topic 2
                  </span>
                </div>
                <h3 className="font-headline text-[21px] sm:text-[22px] leading-[30px] tracking-[-0.2px] font-semibold text-light-on-surface text-balance">
                  Handling Missing Values &amp; Feature Scaling in Pandas
                </h3>
              </div>
              <span className="font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums shrink-0 whitespace-nowrap">
                4:30 – 5:30 PM
              </span>
            </header>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-light-outline-variant">
              <div className="flex items-center gap-2.5">
                <Avatar
                  src={ASSETS.arjunAvatar}
                  alt="Dr. Arjun Rao"
                  initials="AR"
                  sizeClass="w-8 h-8"
                />
                <div>
                  <p className="font-body text-[14px] leading-[20px] font-semibold text-light-on-surface">
                    Dr. Arjun Rao
                  </p>
                  <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant tabular-nums">
                    38 students in session • Quiz opens after class
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('workspace', {
                      courseId: 'preprocessing',
                      topicId: 'prep-t2',
                      resourceTab: 'notes',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[14px] leading-[20px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                >
                  Read Material
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('workspace', {
                      courseId: 'preprocessing',
                      topicId: 'prep-t2',
                      resourceTab: 'notes',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] leading-[20px] font-semibold hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors whitespace-nowrap"
                >
                  <Video className="w-4 h-4 shrink-0" />
                  <span>Join Live Lecture</span>
                </button>
              </div>
            </div>
          </article>

          {/* Pending Tasks */}
          <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h3 className="font-headline text-[20px] leading-[26px] tracking-[-0.2px] font-semibold text-light-on-surface">
                  Pending Tasks
                </h3>
                <span
                  role="status"
                  className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-mono text-[12px] font-semibold tabular-nums"
                >
                  {remainingCount}
                </span>
              </div>

              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter pending tasks"
                className="flex flex-wrap items-center gap-1"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = taskFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTaskFilter(opt.id)}
                      className={`px-2.5 py-1 rounded-full font-body text-[12px] leading-[16px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-light-on-surface text-light-surface'
                          : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-light-outline-variant">
              {visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="mt-1 h-4 w-4 rounded-xs border-light-outline accent-light-secondary focus:ring-light-secondary shrink-0"
                    />
                    <div className="min-w-0">
                      <p
                        className={`font-body text-[14px] leading-[20px] font-semibold transition-colors ${
                          task.completed
                            ? 'line-through text-light-outline'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant tabular-nums">
                        {task.subtitle}
                      </p>
                    </div>
                  </label>

                  <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
                    {task.dueBadge && !task.completed && (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-body text-[12px] font-semibold whitespace-nowrap"
                      >
                        {task.dueBadge}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(task.targetView, {
                          courseId: task.targetCourseId,
                          topicId: task.targetTopicId,
                          resourceTab: task.targetResourceTab,
                          assignmentId: task.targetAssignmentId,
                        })
                      }
                      className={`px-3 py-1 rounded-sm font-body text-[12px] leading-[16px] font-semibold transition-colors whitespace-nowrap ${
                        task.actionStyle === 'primary'
                          ? 'bg-light-primary text-light-on-primary hover:bg-light-on-primary-container'
                          : 'bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      {task.actionLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Active Courses Progress */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[20px] leading-[26px] tracking-[-0.2px] font-semibold text-light-on-surface">
                Active Courses &amp; Mastery
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="font-body text-[14px] leading-[20px] font-semibold text-light-primary hover:underline whitespace-nowrap"
              >
                View all 4 tracks
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {COURSE_TRACKS.map((course) => {
                const stats = courseProgressMap[course.id];
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() =>
                      onNavigate('courses', { courseId: course.id })
                    }
                    className="h-full text-left bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div>
                        <p className="font-body text-[11px] leading-[14px] font-semibold text-light-secondary uppercase tracking-wider">
                          {course.trackKicker}
                        </p>
                        <h4 className="font-headline text-[18px] leading-[24px] tracking-[-0.15px] font-semibold text-light-on-surface mt-0.5">
                          {course.dashboardTitle}
                        </h4>
                      </div>
                      <span className="font-mono text-[13px] leading-[20px] font-medium text-light-on-surface tabular-nums shrink-0">
                        {stats.percent}%
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5 w-full">
                      <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className="h-full bg-light-secondary rounded-full transition-all duration-300"
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                      <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant tabular-nums">
                        {course.id === 'preprocessing'
                          ? `${course.completedTopics}/${course.totalTopics} Topics • Live class now`
                          : `${course.completedTopics}/${course.totalTopics} Topics • Quiz avg ${stats.quizAvg}%`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Secondary Column (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Attendance Summary Card */}
          <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[18px] leading-[24px] tracking-[-0.15px] font-semibold text-light-on-surface">
                Live Lecture Attendance
              </h3>
              <span className="font-mono text-[22px] leading-[30px] font-semibold text-light-secondary tabular-nums">
                {attendancePercent}%
              </span>
            </div>
            <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant tabular-nums">
              23 of 25 live sessions attended this term. Minimum required: 80%.
            </p>

            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="font-body text-[12px] leading-[14px] font-semibold text-light-on-surface-variant">
                  Recent 10 Sessions
                </span>
                {activeSession && (
                  <span className="font-body text-[11px] font-medium text-light-on-surface truncate max-w-[160px]">
                    {activeSession.date}: {activeSession.status}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-10 gap-1.5">
                {RECENT_ATTENDANCE.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    aria-label={`${session.date} — ${session.topic} (${session.status})`}
                    title={`${session.date}: ${session.topic} (${
                      session.status === 'live'
                        ? 'Live Now'
                        : session.status === 'attended'
                        ? 'Attended'
                        : 'Missed'
                    })`}
                    onMouseEnter={() => setHoveredSession(session.id)}
                    onMouseLeave={() => setHoveredSession(null)}
                    onFocus={() => setHoveredSession(session.id)}
                    onBlur={() => setHoveredSession(null)}
                    className={`h-6 rounded-xs transition-transform hover:scale-105 ${
                      session.status === 'attended'
                        ? 'bg-light-secondary'
                        : session.status === 'live'
                        ? 'bg-light-primary'
                        : 'bg-light-error-container border border-light-error'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-[12px] font-semibold text-light-on-surface-variant pt-1">
                <span>Dec 10</span>
                <span>Today</span>
              </div>
            </div>
          </section>

          {/* Overall Progress */}
          <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h3 className="font-headline text-[18px] leading-[24px] tracking-[-0.15px] font-semibold text-light-on-surface">
              Overall Progress
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                <p className="font-mono text-[22px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
                  {quizAverage}%
                </p>
                <p className="font-body text-[12px] leading-[15px] font-semibold text-light-on-surface-variant mt-0.5 tabular-nums">
                  Quiz Avg ({quizzesCompletedCount} done)
                </p>
              </div>
              <div className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
                <p className="font-mono text-[22px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
                  {assignmentsCompletedCount}/{assignmentsTotalCount}
                </p>
                <p className="font-body text-[12px] leading-[15px] font-semibold text-light-on-surface-variant mt-0.5">
                  Weekly Assignments
                </p>
              </div>
            </div>
          </section>

          {/* Monthly Mock Interview Card */}
          <article className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <header className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <span
                  role="status"
                  className="self-start inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-body text-[12px] font-semibold"
                >
                  Confirmed
                </span>
                <h3 className="font-headline text-[18px] leading-[24px] tracking-[-0.15px] font-semibold text-light-on-surface">
                  Monthly Mock Interview
                </h3>
              </div>
              <Mic className="w-[18px] h-[18px] text-light-secondary shrink-0 mt-1" />
            </header>
            <div className="flex flex-col gap-1">
              <p className="font-body text-[13px] leading-[18px] text-light-on-surface tabular-nums">
                {upcomingMock
                  ? `${upcomingMock.dateLabel.replace('Wednesday, ', '')} • ${upcomingMock.timeLabel} (${upcomingMock.durationLabel})`
                  : 'Dec 30, 2026 • 5:00 PM (45 min)'}
              </p>
              <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
                1-on-1 with Mentor Priya Nair covering Python data structures and
                SQL joins.
              </p>
            </div>
            <footer className="pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => onNavigate('assignments')}
                className="w-full inline-flex items-center justify-center px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[14px] leading-[20px] font-semibold hover:bg-light-surface-container-low transition-colors"
              >
                Open Interview Prep
              </button>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
};
