import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS, findCourseAndTopic } from '../data/curriculumData';
import { buildRouteHash } from '../hooks/useAppRouter';
import {
  CourseId,
  QAMessage,
  UserSettings,
  WorkspaceResourceTab,
} from '../types';

interface LectureWorkspaceViewProps {
  courseId: CourseId;
  topicId: string;
  initialResourceTab: WorkspaceResourceTab;
  attendanceMarkedAt: string;
  readNotesTopicIds: string[];
  onToggleNotesRead: (topicId: string) => void;
  qaMessages: QAMessage[];
  onAskQuestion: (topicId: string, question: string) => void;
  completedQuizScores: Record<string, { correct: number; total: number }>;
  onSaveQuizScore: (topicId: string, correct: number, total: number) => void;
  onBackToCourse: (courseId: CourseId) => void;
  onSelectTopic: (courseId: CourseId, topicId: string) => void;
  onResourceTabChange: (tab: WorkspaceResourceTab) => void;
  settings: UserSettings;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const SPEED_OPTIONS: UserSettings['defaultPlaybackSpeed'][] = [
  '0.75x',
  '1x',
  '1.25x',
  '1.5x',
  '2x',
];

export const LectureWorkspaceView: React.FC<LectureWorkspaceViewProps> = ({
  courseId,
  topicId,
  initialResourceTab,
  attendanceMarkedAt,
  readNotesTopicIds,
  onToggleNotesRead,
  qaMessages,
  onAskQuestion,
  completedQuizScores,
  onSaveQuizScore,
  onBackToCourse,
  onSelectTopic,
  onResourceTabChange,
  settings,
}) => {
  const { course, topic } = findCourseAndTopic(courseId, topicId);
  const currentTopicIndex = course.topics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentTopicIndex > 0 ? course.topics[currentTopicIndex - 1] : null;
  const nextTopic =
    currentTopicIndex >= 0 && currentTopicIndex < course.topics.length - 1
      ? course.topics[currentTopicIndex + 1]
      : null;

  const [resourceTab, setResourceTab] =
    useState<WorkspaceResourceTab>(initialResourceTab);

  // Video player state initialized from user settings
  const [isPlaying, setIsPlaying] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(settings.autoCaptions);
  const [playbackSpeed, setPlaybackSpeed] = useState(
    settings.defaultPlaybackSpeed
  );
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);

  // Q&A input state
  const [questionDraft, setQuestionDraft] = useState('');

  // Quiz state (reset whenever topic changes)
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setResourceTab(initialResourceTab);
  }, [initialResourceTab, topicId]);

  useEffect(() => {
    setCaptionsOn(settings.autoCaptions);
  }, [settings.autoCaptions]);

  useEffect(() => {
    setPlaybackSpeed(settings.defaultPlaybackSpeed);
  }, [settings.defaultPlaybackSpeed]);

  useEffect(() => {
    setQIndex(0);
    setSelectedIdx(null);
    setChecked(false);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
  }, [topic.id]);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (!document.fullscreenElement) {
      playerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackSpeed);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackSpeed(next);
  };

  const handleTabSwitch = (tab: WorkspaceResourceTab) => {
    setResourceTab(tab);
    onResourceTabChange(tab);
  };

  const topicQA = qaMessages.filter((m) => m.topicId === topic.id);
  const displayedQA =
    topicQA.length > 0
      ? topicQA
      : [
          {
            id: `fallback-${topic.id}`,
            topicId: topic.id,
            author: 'Maya Lin',
            role: 'student' as const,
            question: `Any tips for practicing ${topic.title.toLowerCase()}?`,
            answer: `${topic.instructor}: Start with the code snippet in Reading Material, then verify edge cases with the quiz on the right.`,
            timestamp: '4:38 PM',
          },
        ];

  const isNotesRead = readNotesTopicIds.includes(topic.id);
  const questions = topic.quizQuestions;
  const currentQuestion = questions[qIndex] ?? questions[0];
  const savedScore = completedQuizScores[topic.id];
  const progressPercent = Math.round(((qIndex + 1) / questions.length) * 100);

  const codeSizeClass =
    settings.codeFontSize === 'sm'
      ? 'text-[11px] leading-[17px]'
      : settings.codeFontSize === 'lg'
      ? 'text-[14px] leading-[22px]'
      : 'text-[12px] leading-[19px]';

  const handleCheckAnswer = () => {
    if (selectedIdx === null || checked) return;
    setChecked(true);
    const isCorrect = selectedIdx === currentQuestion.correctIndex;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    const nextAnswered = answeredCount + 1;
    setCorrectCount(nextCorrect);
    setAnsweredCount(nextAnswered);
    if (qIndex === questions.length - 1) {
      onSaveQuizScore(topic.id, nextCorrect, questions.length);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex < questions.length - 1) {
      setQIndex((prev) => prev + 1);
      setSelectedIdx(null);
      setChecked(false);
    } else {
      setFinished(true);
    }
  };

  const handleRetakeQuiz = () => {
    setQIndex(0);
    setSelectedIdx(null);
    setChecked(false);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionDraft.trim();
    if (!trimmed) return;
    onAskQuestion(topic.id, trimmed);
    setQuestionDraft('');
  };

  return (
    <div className="flex flex-col gap-6 animate-surface-in">
      {/* Context Breadcrumb, Prev/Next Topic Nav & Attendance Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] leading-[18px] text-light-on-surface-variant">
          <a
            href={buildRouteHash({ view: 'courses', courseId: course.id })}
            onClick={(e) => {
              e.preventDefault();
              onBackToCourse(course.id);
            }}
            className="hover:text-light-primary transition-colors font-medium"
          >
            {course.shortLabel}
          </a>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span>
            Topic {topic.number}: {topic.title.split('&')[0].trim()}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span className="text-light-on-surface font-semibold">
            {topic.lectureTitle}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={!prevTopic}
              onClick={() => prevTopic && onSelectTopic(course.id, prevTopic.id)}
              aria-label="Previous topic"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-surface border border-light-outline-variant text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={!nextTopic}
              onClick={() => nextTopic && onSelectTopic(course.id, nextTopic.id)}
              aria-label="Next topic"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-surface border border-light-outline-variant text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-body text-[12px] font-semibold tabular-nums whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Attendance Marked · {attendanceMarkedAt}</span>
          </span>
        </div>
      </div>

      {/* Split Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Stream + Reading Material (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Video Player Card */}
          <section
            ref={playerRef}
            className="bg-light-surface border border-light-outline-variant rounded-md overflow-hidden shadow-sm"
          >
            <div className="aspect-video bg-light-inverse-surface relative overflow-hidden">
              {imageFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-light-inverse-surface to-light-tertiary text-light-inverse-on-surface p-6 text-center">
                  <p className="font-headline text-[20px] font-semibold">
                    {topic.lectureTitle}
                  </p>
                  <p className="text-[13px] text-light-inverse-on-surface/80 mt-1">
                    {topic.title}
                  </p>
                </div>
              ) : (
                <img
                  src={ASSETS.lectureFrame}
                  alt="Live lecture whiteboard showing Python data preprocessing"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className={`w-full h-full object-cover transition-opacity duration-200 ${
                    isPlaying ? 'opacity-100' : 'opacity-70'
                  }`}
                />
              )}

              {/* Captions overlay */}
              {captionsOn && (
                <div className="absolute inset-x-4 bottom-4 flex justify-center pointer-events-none">
                  <p className="bg-light-inverse-surface/85 text-light-inverse-on-surface px-3.5 py-1.5 rounded-sm text-[13px] leading-[19px] max-w-lg text-center">
                    &ldquo;When a column has skewed outliers like household
                    income, prefer median imputation over the arithmetic mean.&rdquo;
                  </p>
                </div>
              )}

              {/* Paused scrim */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-light-inverse-surface/30">
                  <button
                    type="button"
                    aria-label="Resume lecture"
                    onClick={() => setIsPlaying(true)}
                    className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shadow-lg hover:bg-light-on-primary-container transition-colors"
                  >
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="px-4 py-2.5 bg-light-inverse-surface text-light-inverse-on-surface flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  aria-label={isPlaying ? 'Pause stream' : 'Play stream'}
                  onClick={() => setIsPlaying((p) => !p)}
                  className="p-1 rounded-sm hover:bg-light-tertiary text-light-inverse-on-surface transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-body text-[11px] font-semibold whitespace-nowrap">
                  {topic.status === 'live' && topic.id === 'prep-t2'
                    ? 'LIVE'
                    : 'REPLAY'}
                </span>
                <span className="font-body text-[12px] font-semibold truncate">
                  {topic.instructor} · {topic.viewers ?? 28} watching
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Change playback speed"
                  onClick={handleCycleSpeed}
                  className="px-2 py-1 rounded-sm font-mono text-[11px] font-medium hover:bg-light-tertiary text-light-inverse-on-surface transition-colors tabular-nums"
                >
                  {playbackSpeed}
                </button>
                <button
                  type="button"
                  aria-label="Toggle captions"
                  aria-pressed={captionsOn}
                  onClick={() => setCaptionsOn((c) => !c)}
                  className={`p-1.5 rounded-sm transition-colors ${
                    captionsOn
                      ? 'bg-light-primary text-light-on-primary'
                      : 'hover:bg-light-tertiary text-light-inverse-on-surface'
                  }`}
                >
                  <Subtitles className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Toggle audio"
                  aria-pressed={muted}
                  onClick={() => setMuted((m) => !m)}
                  className={`p-1.5 rounded-sm transition-colors ${
                    muted
                      ? 'bg-light-tertiary text-light-inverse-primary'
                      : 'hover:bg-light-tertiary text-light-inverse-on-surface'
                  }`}
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded-sm hover:bg-light-tertiary text-light-inverse-on-surface transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Reading Material & Live Q&A Tabs */}
          <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div
              role="tablist"
              aria-label="Lecture resources"
              className="flex items-center gap-6 border-b border-light-outline-variant"
            >
              <button
                type="button"
                role="tab"
                aria-selected={resourceTab === 'notes'}
                onClick={() => handleTabSwitch('notes')}
                className={`pb-2.5 border-b-2 font-body text-[14px] leading-[20px] font-semibold transition-colors whitespace-nowrap ${
                  resourceTab === 'notes'
                    ? 'border-light-primary text-light-primary'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Reading Material
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={resourceTab === 'qa'}
                onClick={() => handleTabSwitch('qa')}
                className={`pb-2.5 border-b-2 font-body text-[14px] leading-[20px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  resourceTab === 'qa'
                    ? 'border-light-primary text-light-primary'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Live Q&amp;A ({displayedQA.length})
              </button>
            </div>

            {resourceTab === 'notes' ? (
              <div className="flex flex-col gap-4 max-w-prose">
                <h2 className="font-headline text-[22px] sm:text-[24px] leading-[30px] tracking-[-0.25px] font-semibold text-light-on-surface">
                  {topic.id === 'prep-t2'
                    ? 'Choosing Between Dropping and Imputing Missing Values'
                    : topic.title}
                </h2>
                {topic.readingBody.map((para, idx) => (
                  <p
                    key={idx}
                    className="font-body text-[14px] leading-[23px] text-light-on-surface-variant"
                  >
                    {para}
                  </p>
                ))}

                <div
                  className={`rounded-sm bg-light-surface-container-low border border-light-outline-variant p-4 font-mono text-light-on-surface overflow-x-auto ${codeSizeClass}`}
                >
                  <pre className="whitespace-pre-wrap">{topic.codeSnippet}</pre>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                  <span className="font-body text-[13px] leading-[18px] text-light-on-surface-variant tabular-nums">
                    Estimated read: {topic.readingMinutes} min · Code example
                    included
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleNotesRead(topic.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-body text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      isNotesRead
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-secondary-container text-light-on-secondary-container hover:opacity-90'
                    }`}
                  >
                    {isNotesRead && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>
                      {isNotesRead ? 'Notes Marked as Read' : 'Mark Notes as Read'}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                  {displayedQA.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-sm bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-body text-[14px] leading-[20px] font-semibold text-light-on-surface">
                          {item.question}
                        </p>
                        <span className="font-mono text-[11px] text-light-outline tabular-nums shrink-0">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
                        {item.answer ??
                          `Sent to instructor queue — ${topic.instructor} typically replies during Q&A breaks.`}
                      </p>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleQuestionSubmit}
                  className="flex items-center gap-2 pt-2 border-t border-light-outline-variant"
                >
                  <input
                    type="text"
                    value={questionDraft}
                    onChange={(e) => setQuestionDraft(e.target.value)}
                    placeholder={`Ask ${topic.instructor} a question...`}
                    aria-label="Ask a question in live Q&A"
                    className="flex-1 min-w-0 px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-[13px] text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <button
                    type="submit"
                    disabled={!questionDraft.trim()}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] font-semibold hover:bg-light-on-primary-container disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>

        {/* Right: Interactive Lecture Quiz (5 cols) */}
        <aside className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-body text-[11px] leading-[14px] font-semibold text-light-primary uppercase tracking-wider">
                {topic.quizTitle}
              </p>
              <h2 className="font-headline text-[22px] leading-[28px] tracking-[-0.25px] font-semibold text-light-on-surface mt-0.5">
                Check Your Understanding
              </h2>
            </div>
            <span className="font-mono text-[12px] leading-[16px] font-medium px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums shrink-0 whitespace-nowrap">
              Score:{' '}
              {answeredCount > 0
                ? `${correctCount}/${answeredCount}`
                : savedScore
                ? `${savedScore.correct}/${savedScore.total}`
                : '0/0'}
            </span>
          </div>

          {finished ? (
            <div className="flex flex-col gap-4 pt-3 border-t border-light-outline-variant">
              <div className="p-5 rounded-sm bg-success-container text-on-success-container flex flex-col items-center text-center gap-1.5">
                <CheckCircle2 className="w-8 h-8" />
                <p className="font-headline text-[24px] font-semibold tabular-nums">
                  {correctCount} / {questions.length} Correct
                </p>
                <p className="font-body text-[13px]">
                  {Math.round((correctCount / questions.length) * 100)}% mastery
                  recorded toward {course.shortLabel}.
                </p>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRetakeQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => onBackToCourse(course.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] font-semibold hover:bg-light-on-primary-container transition-colors"
                >
                  <span>Back to Track</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Progress Bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[12px] text-light-on-surface-variant tabular-nums">
                  <span className="font-semibold">
                    Question {qIndex + 1} of {questions.length}
                  </span>
                  <span className="font-mono font-medium">
                    {progressPercent}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className="h-full bg-light-secondary rounded-full transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Question Body */}
              <div className="flex flex-col gap-4 pt-3 border-t border-light-outline-variant">
                <p className="font-headline text-[18px] leading-[25px] font-medium text-light-on-surface">
                  {currentQuestion.prompt}
                </p>

                <div
                  className="flex flex-col gap-2"
                  role="radiogroup"
                  aria-label="Quiz answer options"
                >
                  {currentQuestion.options.map((optText, idx) => {
                    const isSelected = selectedIdx === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let stateClasses =
                      'border border-light-outline-variant bg-light-surface hover:border-light-primary text-light-on-surface';

                    if (checked) {
                      if (isCorrect) {
                        stateClasses =
                          'border-2 border-success bg-success-container/60 text-on-success-container';
                      } else if (isSelected && !isCorrect) {
                        stateClasses =
                          'border-2 border-light-error bg-light-error-container/60 text-light-on-error-container';
                      }
                    } else if (isSelected) {
                      stateClasses =
                        'border-2 border-light-primary bg-light-primary-container/30 text-light-on-surface';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={checked}
                        onClick={() => setSelectedIdx(idx)}
                        className={`text-left px-3 py-2.5 rounded-sm font-body text-[14px] leading-[20px] transition-colors ${stateClasses}`}
                      >
                        <span className="font-mono text-[12px] font-semibold mr-2">
                          {OPTION_LETTERS[idx]}.
                        </span>
                        {optText}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Banner */}
                {checked && (
                  <div
                    role="status"
                    className={`p-3 rounded-sm text-[13px] leading-[19px] ${
                      selectedIdx === currentQuestion.correctIndex
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    <strong className="font-semibold">
                      {selectedIdx === currentQuestion.correctIndex
                        ? 'Correct! '
                        : 'Not quite — '}
                    </strong>
                    {currentQuestion.explanation}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
                    Tracks toward {course.shortLabel} mastery
                  </span>
                  {checked ? (
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
                    >
                      {qIndex < questions.length - 1
                        ? 'Next Question'
                        : 'Finish Quiz'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={selectedIdx === null}
                      onClick={handleCheckAnswer}
                      className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] font-semibold hover:bg-light-on-primary-container disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      Check Answer
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
