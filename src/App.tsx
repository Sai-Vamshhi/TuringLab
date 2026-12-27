import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { COURSE_TRACKS, INITIAL_STATE } from './data/curriculumData';
import { useAppRouter } from './hooks/useAppRouter';
import { auth, googleProvider } from './lib/firebase';
import {
  addQAMessageToCloud,
  loadUserPortalData,
  syncAssignmentSubmissionToCloud,
  syncMockBookingToCloud,
  syncProfileToCloud,
  syncProgressListsToCloud,
  syncQuizAttemptToCloud,
  syncSettingsToCloud,
} from './services/firestoreSync';
import {
  CourseId,
  NotificationItem,
  PortalState,
  UserProfile,
  UserSettings,
  ViewId,
  WorkspaceResourceTab,
} from './types';
import { AssignmentsView } from './views/AssignmentsView';
import { CoursesView } from './views/CoursesView';
import { DashboardView } from './views/DashboardView';
import { LectureWorkspaceView } from './views/LectureWorkspaceView';
import { ProfileView } from './views/ProfileView';
import { SettingsView } from './views/SettingsView';

const STORAGE_KEY = 'turinglab_portal_state_v1';

function loadInitialState(): PortalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: {
        ...INITIAL_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PortalState>(loadInitialState);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const latestStateRef = useRef<PortalState>(state);
  const { route, navigate } = useAppRouter();

  useEffect(() => {
    latestStateRef.current = state;
  }, [state]);

  const showNotice = (msg: string) => {
    setSyncNotice(msg);
    setTimeout(() => setSyncNotice((cur) => (cur === msg ? null : cur)), 3800);
  };

  // Persist local cache immediately so offline/guest usage is instant
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Subscribe to Firebase Auth state & hydrate cloud data once signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) return;

      setIsSyncing(true);
      try {
        const cloud = await loadUserPortalData(user, latestStateRef.current);
        setState((prev) => ({
          ...prev,
          profile: cloud.profile,
          settings: cloud.settings,
          streakDays: cloud.streakDays,
          attendanceMarkedAt: cloud.attendanceMarkedAt,
          readNotesTopicIds:
            cloud.readNotesTopicIds.length > 0
              ? cloud.readNotesTopicIds
              : prev.readNotesTopicIds,
          tasks: prev.tasks.map((t) => ({
            ...t,
            completed: cloud.completedTaskIds.includes(t.id),
          })),
          completedQuizScores: {
            ...prev.completedQuizScores,
            ...cloud.quizScores,
          },
          assignments: prev.assignments.map((asg) => {
            const sub = cloud.submissions[asg.id];
            if (!sub) return asg;
            return {
              ...asg,
              status: asg.status === 'graded' ? 'graded' : sub.status,
              submissionUrl: sub.submissionUrl || asg.submissionUrl,
              submissionNotes: sub.submissionNotes || asg.submissionNotes,
              submittedAt: sub.submittedAt || asg.submittedAt,
            };
          }),
          mockInterviews: prev.mockInterviews.map((mock) => {
            const booking = cloud.mockBookings[mock.id];
            if (!booking) return mock;
            return {
              ...mock,
              dateLabel: booking.dateLabel || mock.dateLabel,
              timeLabel: booking.timeLabel || mock.timeLabel,
              prepChecklist: (mock.prepChecklist ?? []).map((item) => ({
                ...item,
                checked: booking.checkedPrepIds.includes(item.id),
              })),
            };
          }),
          qaMessages: [
            ...INITIAL_STATE.qaMessages,
            ...cloud.qaMessages,
          ],
        }));
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('quota')) {
          showNotice('Daily database quota reached — working with local cache until reset.');
        } else {
          showNotice('Could not reach cloud sync. Working from local cache.');
        }
      } finally {
        setIsSyncing(false);
      }
    });
    return unsub;
  }, []);

  // Apply theme & reduced motion classes cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (state.settings.reduceMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
  }, [state.settings.theme, state.settings.reduceMotion]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Signed in — syncing your portal to the cloud.');
    } catch {
      showNotice('Sign-in was canceled or blocked by the browser.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showNotice('Signed out. Local demo mode is active.');
    } catch {
      showNotice('Could not sign out right now.');
    }
  };

  // Safe background sync helper
  const runCloudWrite = async (fn: (uid: string) => Promise<void>) => {
    if (!authReady || !authUser || !authUser.emailVerified) return;
    setIsSyncing(true);
    try {
      await fn(authUser.uid);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('quota')) {
        showNotice('Daily database quota reached — saved locally.');
      } else {
        showNotice('Cloud save failed — your change is stored locally.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Derived metrics matching the design baseline (86% across 14 quizzes, 4/6 assignments)
  const { quizAverage, quizzesCompletedCount } = useMemo(() => {
    const baselineCount = 14;
    const baselineSum = 14 * 86;
    const initialTopicKeys = new Set(
      Object.keys(INITIAL_STATE.completedQuizScores)
    );
    const newlyCompleted = Object.entries(state.completedQuizScores).filter(
      ([topicId]) => !initialTopicKeys.has(topicId)
    );
    const extraCount = newlyCompleted.length;
    const extraSum = newlyCompleted.reduce(
      (acc, [, s]) => acc + Math.round((s.correct / s.total) * 100),
      0
    );
    return {
      quizAverage: Math.round(
        (baselineSum + extraSum) / (baselineCount + extraCount)
      ),
      quizzesCompletedCount: baselineCount + extraCount,
    };
  }, [state.completedQuizScores]);

  const assignmentsCompletedCount = useMemo(
    () =>
      state.assignments.filter(
        (a) => a.status === 'graded' || a.status === 'submitted'
      ).length,
    [state.assignments]
  );

  const courseProgressMap = useMemo(() => {
    const map = {} as Record<CourseId, { percent: number; quizAvg: number }>;
    for (const course of COURSE_TRACKS) {
      const readBonus = course.topics.filter(
        (t) =>
          state.readNotesTopicIds.includes(t.id) &&
          !INITIAL_STATE.readNotesTopicIds.includes(t.id)
      ).length;
      const quizBonus = course.topics.filter(
        (t) =>
          Boolean(state.completedQuizScores[t.id]) &&
          !INITIAL_STATE.completedQuizScores[t.id]
      ).length;
      const percent = Math.min(
        100,
        course.progressPercent + readBonus * 4 + quizBonus * 6
      );
      map[course.id] = {
        percent,
        quizAvg: course.quizAvg,
      };
    }
    return map;
  }, [state.readNotesTopicIds, state.completedQuizScores]);

  const handleNavigate = (
    view: ViewId,
    options?: {
      courseId?: CourseId;
      topicId?: string;
      resourceTab?: WorkspaceResourceTab;
      assignmentId?: string | null;
      replace?: boolean;
    }
  ) => {
    navigate(view, options);
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      const nextTasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      const completedIds = nextTasks.filter((t) => t.completed).map((t) => t.id);
      void runCloudWrite((uid) =>
        syncProgressListsToCloud(
          uid,
          completedIds,
          prev.readNotesTopicIds,
          prev.streakDays,
          prev.attendanceMarkedAt
        )
      );
      return { ...prev, tasks: nextTasks };
    });
  };

  const handleToggleNotesRead = (topicId: string) => {
    setState((prev) => {
      const already = prev.readNotesTopicIds.includes(topicId);
      const nextRead = already
        ? prev.readNotesTopicIds.filter((id) => id !== topicId)
        : [...prev.readNotesTopicIds, topicId];
      const nextTasks = already
        ? prev.tasks
        : prev.tasks.map((task) =>
            task.type === 'lecture' && task.targetTopicId === topicId
              ? { ...task, completed: true }
              : task
          );
      void runCloudWrite((uid) =>
        syncProgressListsToCloud(
          uid,
          nextTasks.filter((t) => t.completed).map((t) => t.id),
          nextRead,
          prev.streakDays,
          prev.attendanceMarkedAt
        )
      );
      return {
        ...prev,
        readNotesTopicIds: nextRead,
        tasks: nextTasks,
      };
    });
  };

  const handleAskQuestion = (topicId: string, question: string) => {
    const cleanQ = question.trim().slice(0, 500);
    if (!cleanQ) return;
    const msgId = `qa_${Date.now()}`;
    const time = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const author = state.profile.fullName;
    setState((prev) => ({
      ...prev,
      qaMessages: [
        ...prev.qaMessages,
        {
          id: msgId,
          topicId,
          author,
          role: 'student',
          question: cleanQ,
          timestamp: time,
        },
      ],
    }));
    void runCloudWrite((uid) =>
      addQAMessageToCloud(uid, msgId, topicId, author, cleanQ, time)
    );
  };

  const handleSaveQuizScore = (
    topicId: string,
    correct: number,
    total: number
  ) => {
    setState((prev) => {
      const nextRead =
        prev.settings.autoMarkNotesRead &&
        !prev.readNotesTopicIds.includes(topicId)
          ? [...prev.readNotesTopicIds, topicId]
          : prev.readNotesTopicIds;
      const nextTasks = prev.tasks.map((task) =>
        task.type === 'quiz' && task.targetTopicId === topicId
          ? { ...task, completed: true }
          : task
      );
      void runCloudWrite(async (uid) => {
        await syncQuizAttemptToCloud(uid, topicId, correct, total);
        await syncProgressListsToCloud(
          uid,
          nextTasks.filter((t) => t.completed).map((t) => t.id),
          nextRead,
          prev.streakDays,
          prev.attendanceMarkedAt
        );
      });
      return {
        ...prev,
        completedQuizScores: {
          ...prev.completedQuizScores,
          [topicId]: { correct, total },
        },
        readNotesTopicIds: nextRead,
        tasks: nextTasks,
      };
    });
  };

  const handleSubmitAssignment = (
    assignmentId: string,
    submissionUrl: string,
    submissionNotes: string
  ) => {
    const nowLabel = 'Dec 27, 2026 • Submitted';
    setState((prev) => {
      const nextTasks = prev.tasks.map((task) =>
        task.targetAssignmentId === assignmentId
          ? { ...task, completed: true }
          : task
      );
      void runCloudWrite(async (uid) => {
        await syncAssignmentSubmissionToCloud(
          uid,
          assignmentId,
          submissionUrl,
          submissionNotes,
          nowLabel
        );
        await syncProgressListsToCloud(
          uid,
          nextTasks.filter((t) => t.completed).map((t) => t.id),
          prev.readNotesTopicIds,
          prev.streakDays,
          prev.attendanceMarkedAt
        );
      });
      return {
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === assignmentId
            ? {
                ...a,
                status: 'submitted',
                submissionUrl,
                submissionNotes,
                submittedAt: nowLabel,
              }
            : a
        ),
        tasks: nextTasks,
      };
    });
  };

  const handleTogglePrepItem = (mockId: string, prepItemId: string) => {
    setState((prev) => {
      const nextMocks = prev.mockInterviews.map((m) => {
        if (m.id !== mockId) return m;
        const nextChecklist = (m.prepChecklist ?? []).map((item) =>
          item.id === prepItemId ? { ...item, checked: !item.checked } : item
        );
        void runCloudWrite((uid) =>
          syncMockBookingToCloud(
            uid,
            mockId,
            m.dateLabel,
            m.timeLabel,
            nextChecklist.filter((i) => i.checked).map((i) => i.id)
          )
        );
        return { ...m, prepChecklist: nextChecklist };
      });
      return { ...prev, mockInterviews: nextMocks };
    });
  };

  const handleRescheduleMock = (
    mockId: string,
    dateLabel: string,
    timeLabel: string
  ) => {
    setState((prev) => {
      const nextMocks = prev.mockInterviews.map((m) => {
        if (m.id !== mockId) return m;
        void runCloudWrite((uid) =>
          syncMockBookingToCloud(
            uid,
            mockId,
            dateLabel,
            timeLabel,
            (m.prepChecklist ?? []).filter((i) => i.checked).map((i) => i.id)
          )
        );
        return { ...m, dateLabel, timeLabel };
      });
      return { ...prev, mockInterviews: nextMocks };
    });
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notification.id ? { ...n, read: true } : n
      ),
    }));
    handleNavigate(notification.targetView);
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, profile }));
    void runCloudWrite((uid) => syncProfileToCloud(uid, profile));
  };

  const handleUpdateSettings = (partial: Partial<UserSettings>) => {
    setState((prev) => {
      const nextSettings = { ...prev.settings, ...partial };
      void runCloudWrite((uid) => syncSettingsToCloud(uid, nextSettings));
      return { ...prev, settings: nextSettings };
    });
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'turinglab-progress.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleResetAllData = () => {
    setState(INITIAL_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    void runCloudWrite((uid) =>
      syncProgressListsToCloud(
        uid,
        [],
        INITIAL_STATE.readNotesTopicIds,
        INITIAL_STATE.streakDays,
        INITIAL_STATE.attendanceMarkedAt
      )
    );
  };

  const upcomingMock = state.mockInterviews.find((m) => m.status === 'upcoming');
  const studentFirstName =
    state.profile.fullName.trim().split(/\s+/)[0] || 'Student';

  return (
    <AppShell
      activeView={route.view}
      onNavigate={handleNavigate}
      profile={state.profile}
      theme={state.settings.theme}
      onToggleTheme={() =>
        handleUpdateSettings({
          theme: state.settings.theme === 'dark' ? 'light' : 'dark',
        })
      }
      authEmail={authUser?.email ?? null}
      authPhotoUrl={authUser?.photoURL ?? null}
      onSignIn={handleSignIn}
      streakDays={state.streakDays}
      attendancePercent={92}
      notifications={state.notifications}
      onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
      onNotificationClick={handleNotificationClick}
    >
      {syncNotice && (
        <div
          role="status"
          className="mb-4 px-4 py-2.5 rounded-sm bg-light-surface border border-light-outline-variant text-[13px] text-light-on-surface flex items-center justify-between gap-3 shadow-sm"
        >
          <span>{syncNotice}</span>
          <button
            type="button"
            onClick={() => setSyncNotice(null)}
            className="text-[12px] font-semibold text-light-primary hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {route.view === 'dashboard' && (
        <DashboardView
          studentFirstName={studentFirstName}
          tasks={state.tasks}
          onToggleTask={handleToggleTask}
          onNavigate={handleNavigate}
          courseProgressMap={courseProgressMap}
          attendancePercent={92}
          quizAverage={quizAverage}
          quizzesCompletedCount={quizzesCompletedCount}
          assignmentsCompletedCount={assignmentsCompletedCount}
          assignmentsTotalCount={state.assignments.length}
          upcomingMock={upcomingMock}
        />
      )}

      {route.view === 'courses' && (
        <CoursesView
          selectedCourseId={route.courseId}
          onSelectCourse={(courseId) =>
            handleNavigate('courses', { courseId })
          }
          onOpenTopic={(courseId, topicId, tab) =>
            handleNavigate('workspace', {
              courseId,
              topicId,
              resourceTab: tab ?? 'notes',
            })
          }
          readNotesTopicIds={state.readNotesTopicIds}
          completedQuizScores={state.completedQuizScores}
          courseProgressMap={courseProgressMap}
        />
      )}

      {route.view === 'workspace' && (
        <LectureWorkspaceView
          courseId={route.courseId}
          topicId={route.topicId}
          initialResourceTab={route.resourceTab}
          attendanceMarkedAt={state.attendanceMarkedAt}
          readNotesTopicIds={state.readNotesTopicIds}
          onToggleNotesRead={handleToggleNotesRead}
          qaMessages={state.qaMessages}
          onAskQuestion={handleAskQuestion}
          completedQuizScores={state.completedQuizScores}
          onSaveQuizScore={handleSaveQuizScore}
          onBackToCourse={(courseId) =>
            handleNavigate('courses', { courseId })
          }
          onSelectTopic={(courseId, topicId) =>
            handleNavigate('workspace', {
              courseId,
              topicId,
              resourceTab: 'notes',
            })
          }
          onResourceTabChange={(tab) =>
            handleNavigate('workspace', {
              courseId: route.courseId,
              topicId: route.topicId,
              resourceTab: tab,
              replace: true,
            })
          }
          settings={state.settings}
        />
      )}

      {route.view === 'assignments' && (
        <AssignmentsView
          assignments={state.assignments}
          onSubmitAssignment={handleSubmitAssignment}
          mockInterviews={state.mockInterviews}
          onTogglePrepItem={handleTogglePrepItem}
          onRescheduleMock={handleRescheduleMock}
          quizAverage={quizAverage}
          quizzesCompletedCount={quizzesCompletedCount}
          initialAssignmentId={route.assignmentId}
          onClearInitialAssignment={() =>
            handleNavigate('assignments', { assignmentId: null, replace: true })
          }
        />
      )}

      {route.view === 'profile' && (
        <ProfileView
          profile={state.profile}
          onUpdateProfile={handleUpdateProfile}
          streakDays={state.streakDays}
          attendancePercent={92}
          quizAverage={quizAverage}
          quizzesCompletedCount={quizzesCompletedCount}
          assignments={state.assignments}
          mockInterviews={state.mockInterviews}
          courseProgressMap={courseProgressMap}
          onNavigate={handleNavigate}
        />
      )}

      {route.view === 'settings' && (
        <SettingsView
          settings={state.settings}
          profile={state.profile}
          authEmail={authUser?.email ?? null}
          isSyncing={isSyncing}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onUpdateSettings={handleUpdateSettings}
          onUpdateProfile={handleUpdateProfile}
          onExportData={handleExportData}
          onResetAllData={handleResetAllData}
        />
      )}
    </AppShell>
  );
}
