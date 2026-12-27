import React from 'react';
import {
  ArrowRight,
  BarChart3,
  ChevronRight,
  Clock,
  Code2,
  Database,
  FileText,
  HelpCircle,
  Lock,
  Play,
  Sparkles,
  Video,
} from 'lucide-react';
import { COURSE_TRACKS } from '../data/curriculumData';
import { CourseId, WorkspaceResourceTab } from '../types';

interface CoursesViewProps {
  selectedCourseId: CourseId;
  onSelectCourse: (courseId: CourseId) => void;
  onOpenTopic: (
    courseId: CourseId,
    topicId: string,
    tab?: WorkspaceResourceTab
  ) => void;
  readNotesTopicIds: string[];
  completedQuizScores: Record<string, { correct: number; total: number }>;
  courseProgressMap: Record<CourseId, { percent: number; quizAvg: number }>;
}

const COURSE_ICONS: Record<CourseId, React.FC<{ className?: string }>> = {
  preprocessing: Sparkles,
  python: Code2,
  sql: Database,
  viz: BarChart3,
};

export const CoursesView: React.FC<CoursesViewProps> = ({
  selectedCourseId,
  onSelectCourse,
  onOpenTopic,
  readNotesTopicIds,
  completedQuizScores,
  courseProgressMap,
}) => {
  const course =
    COURSE_TRACKS.find((c) => c.id === selectedCourseId) ?? COURSE_TRACKS[0];
  const stats = courseProgressMap[course.id];

  const resumeTopic =
    course.topics.find((t) => t.status === 'live') ?? course.topics[0];

  return (
    <div className="w-full flex flex-col gap-6 animate-surface-in">
      {/* Course Selector Tabs */}
      <div
        role="tablist"
        aria-label="Course tracks"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start"
      >
        {COURSE_TRACKS.map((track) => {
          const active = track.id === course.id;
          const Icon = COURSE_ICONS[track.id];
          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectCourse(track.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm font-body text-[14px] leading-[20px] font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-light-surface text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-light-primary' : 'text-light-on-surface-variant'
                }`}
              />
              <span>{track.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Course Overview Banner */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-[12px] font-semibold whitespace-nowrap">
              {course.trackKicker}
            </span>
            <span className="font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums">
              {course.totalTopics} Topics • {course.liveLecturesCount} Live Lectures •{' '}
              {course.quizzesCount} Quizzes
            </span>
          </div>
          <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface text-balance">
            {course.title}
          </h2>
          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
            {course.description}
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="lg:text-right">
            <p className="font-mono text-[22px] leading-[30px] font-semibold text-light-secondary tabular-nums">
              {stats.percent}%
            </p>
            <p className="font-body text-[12px] leading-[14px] font-semibold text-light-on-surface-variant">
              Course Progress
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTopic(course.id, resumeTopic.id, 'notes')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] leading-[20px] font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span>Resume Topic {course.resumeTopicNumber}</span>
          </button>
        </div>
      </section>

      {/* Topics List */}
      <section className="flex flex-col gap-4">
        <h3 className="font-headline text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-light-on-surface">
          Course Topics (Live Lectures, Reading &amp; Quizzes)
        </h3>

        {course.topics.map((topic) => {
          const isCompleted = topic.status === 'completed';
          const isLive = topic.status === 'live';
          const notesRead = readNotesTopicIds.includes(topic.id);
          const quizScore = completedQuizScores[topic.id] ?? topic.quizScore;
          const pct = quizScore
            ? Math.round((quizScore.correct / quizScore.total) * 100)
            : null;

          return (
            <article
              key={topic.id}
              className={`bg-light-surface rounded-md p-6 flex flex-col gap-4 ${
                isLive
                  ? 'border border-light-primary shadow-sm'
                  : 'border border-light-outline-variant'
              }`}
            >
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-[12px] font-semibold tabular-nums shrink-0 ${
                      isCompleted
                        ? 'bg-success-container text-on-success-container'
                        : isLive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {topic.number}
                  </span>
                  <div>
                    <h4 className="font-headline text-[18px] leading-[24px] tracking-[-0.15px] font-semibold text-light-on-surface">
                      {topic.title}
                    </h4>
                    <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant mt-0.5">
                      {topic.description}
                    </p>
                  </div>
                </div>

                {isCompleted && (
                  <span
                    role="status"
                    className="self-start sm:self-auto inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-body text-[12px] font-semibold whitespace-nowrap"
                  >
                    Completed
                  </span>
                )}
                {isLive && (
                  <span
                    role="status"
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-body text-[12px] font-semibold whitespace-nowrap"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-light-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {topic.id === 'prep-t2' ? 'LIVE NOW' : 'IN PROGRESS'}
                    </span>
                  </span>
                )}
                {topic.status === 'upcoming' && (
                  <span className="self-start sm:self-auto font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums whitespace-nowrap">
                    {topic.scheduleLabel}
                  </span>
                )}
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-3 border-t border-light-outline-variant">
                {/* Lecture Tile */}
                {topic.status === 'upcoming' ? (
                  <div className="p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center gap-2.5">
                    <Clock className="w-[18px] h-[18px] text-light-outline shrink-0" />
                    <div className="min-w-0">
                      <p className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface truncate">
                        {topic.lectureTitle}
                      </p>
                      <p className="font-body text-[12px] leading-[14px] font-semibold text-light-on-surface-variant tabular-nums truncate">
                        {topic.lectureMeta}
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenTopic(course.id, topic.id, 'notes')}
                    className={`p-2.5 rounded-sm border flex items-center justify-between gap-2 text-left transition-colors ${
                      isLive && topic.id === 'prep-t2'
                        ? 'bg-light-primary-container/40 border-light-primary'
                        : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-secondary'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Video
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isLive && topic.id === 'prep-t2'
                            ? 'text-light-primary'
                            : 'text-light-secondary'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface truncate">
                          {topic.lectureTitle}
                        </p>
                        <p
                          className={`font-body text-[12px] leading-[14px] font-semibold tabular-nums truncate ${
                            isLive && topic.id === 'prep-t2'
                              ? 'text-light-primary'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {topic.lectureMeta}
                        </p>
                      </div>
                    </div>
                    {isLive && topic.id === 'prep-t2' ? (
                      <ArrowRight className="w-4 h-4 text-light-primary shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-light-outline shrink-0" />
                    )}
                  </button>
                )}

                {/* Reading Material Tile */}
                <button
                  type="button"
                  onClick={() => onOpenTopic(course.id, topic.id, 'notes')}
                  className="p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2 text-left hover:border-light-secondary transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText
                      className={`w-[18px] h-[18px] shrink-0 ${
                        notesRead
                          ? 'text-light-secondary'
                          : 'text-light-on-surface-variant'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface truncate">
                        {topic.readingTitle}
                      </p>
                      <p className="font-body text-[12px] leading-[14px] font-semibold text-light-on-surface-variant tabular-nums truncate">
                        {notesRead
                          ? `Read • ${topic.readingMinutes} min`
                          : topic.status === 'upcoming'
                          ? `Available now • ${topic.readingMinutes} min`
                          : `${topic.readingMinutes} min read`}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-light-outline shrink-0" />
                </button>

                {/* Quiz Tile */}
                {topic.quizLocked ? (
                  <div className="p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center gap-2.5">
                    <Lock className="w-[18px] h-[18px] text-light-outline shrink-0" />
                    <div className="min-w-0">
                      <p className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant truncate">
                        {topic.quizTitle}
                      </p>
                      <p className="font-body text-[12px] leading-[14px] font-semibold text-light-on-surface-variant truncate">
                        Unlocks after lecture
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenTopic(course.id, topic.id, 'notes')}
                    className="p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2 text-left hover:border-light-primary transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <HelpCircle
                        className={`w-[18px] h-[18px] shrink-0 ${
                          quizScore ? 'text-success' : 'text-warning'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface truncate">
                          {topic.quizTitle}
                        </p>
                        {quizScore ? (
                          <p className="font-mono text-[12px] leading-[16px] font-medium text-success tabular-nums truncate">
                            Score: {quizScore.correct}/{quizScore.total} ({pct}%)
                          </p>
                        ) : (
                          <p className="font-body text-[12px] leading-[14px] font-semibold text-light-on-surface-variant tabular-nums truncate">
                            {topic.quizQuestions.length} Questions • Pending
                          </p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-light-outline shrink-0" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
