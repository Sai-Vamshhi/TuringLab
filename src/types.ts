export type ViewId = 'dashboard' | 'courses' | 'workspace' | 'assignments' | 'profile' | 'settings';

export type CourseId = 'preprocessing' | 'python' | 'sql' | 'viz';

export type TaskType = 'assignment' | 'lecture' | 'quiz';

export type WorkspaceResourceTab = 'notes' | 'qa';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicItem {
  id: string;
  courseId: CourseId;
  number: number;
  title: string;
  description: string;
  status: 'completed' | 'live' | 'upcoming';
  scheduleLabel?: string;
  lectureTitle: string;
  lectureMeta: string;
  lectureStatusLabel: string;
  instructor: string;
  viewers?: number;
  readingTitle: string;
  readingMinutes: number;
  readingBody: string[];
  codeSnippet: string;
  codeLanguage: string;
  quizTitle: string;
  quizScore?: { correct: number; total: number };
  quizLocked?: boolean;
  quizQuestions: QuizQuestion[];
}

export interface CourseTrack {
  id: CourseId;
  shortLabel: string;
  trackKicker: string;
  title: string;
  dashboardTitle: string;
  description: string;
  totalTopics: number;
  completedTopics: number;
  liveLecturesCount: number;
  quizzesCount: number;
  progressPercent: number;
  quizAvg: number;
  resumeTopicNumber: number;
  dashboardSubtext: string;
  topics: TopicItem[];
}

export interface PendingTask {
  id: string;
  type: TaskType;
  title: string;
  subtitle: string;
  dueBadge?: string;
  actionLabel: string;
  actionStyle: 'primary' | 'secondary';
  completed: boolean;
  targetView: ViewId;
  targetCourseId?: CourseId;
  targetTopicId?: string;
  targetResourceTab?: WorkspaceResourceTab;
  targetAssignmentId?: string;
}

export interface AttendanceSession {
  id: string;
  date: string;
  topic: string;
  status: 'attended' | 'missed' | 'live';
}

export interface QAMessage {
  id: string;
  topicId: string;
  author: string;
  role: 'student' | 'instructor';
  question: string;
  answer?: string;
  timestamp: string;
}

export type AssignmentStatus = 'upcoming' | 'due_tomorrow' | 'submitted' | 'graded';

export interface AssignmentItem {
  id: string;
  weekLabel: string;
  title: string;
  description: string;
  course: string;
  dueDate: string;
  status: AssignmentStatus;
  score?: number;
  maxScore: number;
  briefInstructions: string[];
  deliverableType: string;
  submissionUrl?: string;
  submissionNotes?: string;
  submittedAt?: string;
  feedbackSummary?: string;
  rubric?: { criterion: string; points: string; comment: string }[];
}

export interface PrepItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface MockInterview {
  id: string;
  badgeLabel: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  durationLabel: string;
  interviewer: string;
  interviewerRole: string;
  summary: string;
  status: 'upcoming' | 'completed';
  score?: number;
  maxScore?: number;
  strengths?: string;
  nextFocus?: string;
  rubric?: { area: string; score: string; note: string }[];
  prepChecklist?: PrepItem[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  read: boolean;
  targetView: ViewId;
}

export interface QuizAttemptState {
  currentIndex: number;
  selectedOption: number | null;
  checked: boolean;
  correctCount: number;
  answeredCount: number;
  finished: boolean;
  answers: Record<number, number>;
}

export interface UserProfile {
  fullName: string;
  email: string;
  gradeLevel: string;
  cohort: string;
  trackLabel: string;
  bio: string;
  githubUrl: string;
  timezone: string;
  careerGoal: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  defaultPlaybackSpeed: '0.75x' | '1x' | '1.25x' | '1.5x' | '2x';
  autoCaptions: boolean;
  autoMarkNotesRead: boolean;
  codeFontSize: 'sm' | 'md' | 'lg';
  reduceMotion: boolean;
  liveLectureReminders: boolean;
  assignmentDeadlineAlerts: boolean;
  quizFeedbackDigest: boolean;
  mockInterviewReminders: boolean;
}

export interface PortalState {
  tasks: PendingTask[];
  readNotesTopicIds: string[];
  completedQuizScores: Record<string, { correct: number; total: number }>;
  qaMessages: QAMessage[];
  assignments: AssignmentItem[];
  mockInterviews: MockInterview[];
  notifications: NotificationItem[];
  attendanceMarkedAt: string;
  streakDays: number;
  profile: UserProfile;
  settings: UserSettings;
}
