import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Flame,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { ASSETS, COURSE_TRACKS } from '../data/curriculumData';
import {
  AssignmentItem,
  CourseId,
  MockInterview,
  UserProfile,
  ViewId,
} from '../types';
import { Avatar } from '../components/Avatar';
import { buildRouteHash } from '../hooks/useAppRouter';
import { sanitizeExternalUrl } from '../lib/firebase';

interface ProfileViewProps {
  profile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  streakDays: number;
  attendancePercent: number;
  quizAverage: number;
  quizzesCompletedCount: number;
  assignments: AssignmentItem[];
  mockInterviews: MockInterview[];
  courseProgressMap: Record<CourseId, { percent: number; quizAvg: number }>;
  onNavigate: (
    view: ViewId,
    options?: {
      courseId?: CourseId;
      topicId?: string;
      assignmentId?: string;
    }
  ) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateProfile,
  streakDays,
  attendancePercent,
  quizAverage,
  quizzesCompletedCount,
  assignments,
  mockInterviews,
  courseProgressMap,
  onNavigate,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const gradedAssignments = assignments.filter((a) => a.status === 'graded');
  const completedAssignments = assignments.filter(
    (a) => a.status === 'graded' || a.status === 'submitted'
  ).length;
  const completedMock = mockInterviews.find((m) => m.status === 'completed');

  const initials = profile.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'ML';

  const handleEditOpen = () => {
    setDraft(profile);
    setEditing(true);
    setSavedNotice(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.fullName.trim()) return;
    onUpdateProfile({
      ...draft,
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      bio: draft.bio.trim(),
      githubUrl: draft.githubUrl.trim(),
      careerGoal: draft.careerGoal.trim(),
    });
    setEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const overallCourseAvg = Math.round(
    COURSE_TRACKS.reduce(
      (sum, c) => sum + (courseProgressMap[c.id]?.percent ?? c.progressPercent),
      0
    ) / COURSE_TRACKS.length
  );

  return (
    <div className="flex flex-col gap-6 animate-surface-in">
      {/* Hero Student Header */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 min-w-0">
            <Avatar
              src={ASSETS.mayaAvatar}
              alt={profile.fullName}
              initials={initials}
              sizeClass="w-20 h-20"
            />
            <div className="min-w-0 flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-semibold text-light-secondary">
                <span>{profile.gradeLevel}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.trackLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{profile.cohort}</span>
              </div>
              <h2 className="font-headline text-[28px] sm:text-[32px] leading-[36px] tracking-[-0.4px] font-semibold text-light-on-surface">
                {profile.fullName}
              </h2>
              <p className="text-[13px] text-light-on-surface-variant">
                {profile.email}
                <span aria-hidden="true" className="mx-2">·</span>
                <span>{profile.timezone}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {savedNotice && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-success"
              >
                <CheckCircle2 className="w-4 h-4" />
                Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-3.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
            >
              Preferences
            </button>
            <button
              type="button"
              onClick={editing ? () => setEditing(false) : handleEditOpen}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
            >
              {editing ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </>
              ) : (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </>
              )}
            </button>
          </div>
        </div>

        {editing ? (
          <form
            onSubmit={handleSave}
            className="pt-5 border-t border-light-outline-variant grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Full Name
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={draft.fullName}
                onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Email Address
              </span>
              <input
                type="email"
                required
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Grade / Standing
              </span>
              <input
                type="text"
                maxLength={60}
                value={draft.gradeLevel}
                onChange={(e) =>
                  setDraft({ ...draft, gradeLevel: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                GitHub Handle or URL
              </span>
              <input
                type="text"
                maxLength={200}
                value={draft.githubUrl}
                onChange={(e) =>
                  setDraft({ ...draft, githubUrl: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Learning Goal
              </span>
              <input
                type="text"
                maxLength={200}
                value={draft.careerGoal}
                onChange={(e) =>
                  setDraft({ ...draft, careerGoal: e.target.value })
                }
                className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className="text-[12px] font-semibold text-light-on-surface-variant">
                Bio
              </span>
              <textarea
                rows={3}
                maxLength={600}
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary resize-none"
              />
            </label>
            <div className="md:col-span-2 flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[13px] font-semibold text-light-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-on-primary-container"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="pt-5 border-t border-light-outline-variant grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 flex flex-col gap-2">
              <p className="text-[12px] font-semibold text-light-on-surface-variant">
                About
              </p>
              <p className="text-[14px] leading-[22px] text-light-on-surface max-w-prose">
                {profile.bio}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-[12px] font-semibold text-light-on-surface-variant">
                  Learning Goal
                </p>
                <p className="text-[14px] leading-[20px] text-light-on-surface mt-0.5">
                  {profile.careerGoal}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-light-on-surface-variant">
                  Portfolio &amp; Code
                </p>
                {(() => {
                  const safeHref = sanitizeExternalUrl(profile.githubUrl);
                  return safeHref ? (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[13px] font-mono text-light-primary hover:underline mt-0.5"
                    >
                      <span>{profile.githubUrl}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-[13px] font-mono text-light-on-surface-variant mt-0.5">
                      {profile.githubUrl || 'Not added yet'}
                    </p>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Summary Stats Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Learning Streak
          </span>
          <div className="flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-light-primary fill-light-primary shrink-0" />
            <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
              {streakDays}d
            </span>
          </div>
        </div>
        <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Overall Mastery
          </span>
          <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-secondary tabular-nums">
            {overallCourseAvg}%
          </span>
        </div>
        <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Quiz Average
          </span>
          <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
            {quizAverage}%
          </span>
          <span className="text-[12px] text-light-on-surface-variant tabular-nums">
            {quizzesCompletedCount} completed
          </span>
        </div>
        <div className="bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Attendance &amp; Work
          </span>
          <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-on-surface tabular-nums">
            {attendancePercent}%
          </span>
          <span className="text-[12px] text-light-on-surface-variant tabular-nums">
            {completedAssignments}/{assignments.length} assignments done
          </span>
        </div>
      </section>

      {/* Track Progress + Recent Graded Work */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Track Mastery */}
        <section className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-light-on-surface">
              Track Mastery
            </h3>
            <a
              href={buildRouteHash({ view: 'courses' })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('courses');
              }}
              className="text-[13px] font-semibold text-light-primary hover:underline"
            >
              Open Curriculum
            </a>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {COURSE_TRACKS.map((course) => {
              const stats = courseProgressMap[course.id];
              return (
                <a
                  key={course.id}
                  href={buildRouteHash({ view: 'courses', courseId: course.id })}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('courses', { courseId: course.id });
                  }}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col gap-2 group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-headline text-[16px] leading-[22px] font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                        {course.title}
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant tabular-nums">
                        {course.trackKicker} · {course.completedTopics}/{course.totalTopics} topics · Quiz avg {stats.quizAvg}%
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[13px] font-semibold text-light-secondary tabular-nums">
                        {stats.percent}%
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-light-outline group-hover:text-light-primary transition-colors" />
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                    <div
                      className="h-full bg-light-secondary rounded-full transition-all duration-300"
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Recent Graded Work */}
        <section className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-headline text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-light-on-surface">
              Evaluated Work
            </h3>
            <a
              href={buildRouteHash({ view: 'assignments' })}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('assignments');
              }}
              className="text-[13px] font-semibold text-light-primary hover:underline"
            >
              View All
            </a>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {completedMock && (
              <a
                href={buildRouteHash({ view: 'assignments' })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('assignments');
                }}
                className="py-3 first:pt-1 flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Award className="w-4 h-4 text-light-secondary mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-light-on-surface group-hover:text-light-primary transition-colors truncate">
                      {completedMock.title}
                    </p>
                    <p className="text-[12px] text-light-on-surface-variant">
                      Mock Interview · {completedMock.dateLabel}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[13px] font-semibold text-success tabular-nums shrink-0">
                  {completedMock.score}/{completedMock.maxScore}
                </span>
              </a>
            )}
            {gradedAssignments.map((asg) => (
              <a
                key={asg.id}
                href={buildRouteHash({
                  view: 'assignments',
                  assignmentId: asg.id,
                })}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('assignments', { assignmentId: asg.id });
                }}
                className="py-3 last:pb-1 flex items-start justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-light-on-surface group-hover:text-light-primary transition-colors truncate">
                    {asg.title}
                  </p>
                  <p className="text-[12px] text-light-on-surface-variant">
                    {asg.course} · {asg.dueDate}
                  </p>
                </div>
                <span className="font-mono text-[13px] font-semibold text-success tabular-nums shrink-0">
                  {asg.score}/{asg.maxScore}
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
