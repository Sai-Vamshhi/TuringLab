import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_STATE } from '../data/curriculumData';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  PortalState,
  QAMessage,
  UserProfile,
  UserSettings,
} from '../types';

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function clampStr(value: string, max: number, fallback = ''): string {
  const s = typeof value === 'string' ? value.trim() : fallback;
  return s.slice(0, max);
}

function safeId(value: string): string {
  if (!ID_REGEX.test(value)) {
    throw new Error(`Invalid document identifier: ${value}`);
  }
  return value.slice(0, 128);
}

function clampStringList(items: string[], max: number): string[] {
  const unique = Array.from(new Set(items.filter((i) => typeof i === 'string' && i.length > 0 && i.length <= 128)));
  return unique.slice(0, max);
}

export interface LoadedCloudData {
  profile: UserProfile;
  settings: UserSettings;
  streakDays: number;
  attendanceMarkedAt: string;
  completedTaskIds: string[];
  readNotesTopicIds: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  submissions: Record<
    string,
    { submissionUrl: string; submissionNotes: string; submittedAt: string; status: 'submitted' | 'graded' }
  >;
  mockBookings: Record<
    string,
    { dateLabel: string; timeLabel: string; checkedPrepIds: string[] }
  >;
  qaMessages: QAMessage[];
}

export async function bootstrapUserWorkspace(
  user: User,
  seedState: PortalState
): Promise<void> {
  const uid = safeId(user.uid);
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  const displayName = clampStr(user.displayName || seedState.profile.fullName, 100, 'Student');
  const email = clampStr(user.email || seedState.profile.email, 254, 'student@turinglab.edu');
  const validEmail = EMAIL_REGEX.test(email) ? email : 'student@turinglab.edu';

  const completedTaskIds = clampStringList(
    seedState.tasks.filter((t) => t.completed).map((t) => t.id),
    50
  );
  const readNotesTopicIds = clampStringList(seedState.readNotesTopicIds, 50);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, userPath), {
      ownerId: uid,
      fullName: displayName,
      gradeLevel: clampStr(seedState.profile.gradeLevel, 60),
      cohort: clampStr(seedState.profile.cohort, 40),
      trackLabel: clampStr(seedState.profile.trackLabel, 60),
      bio: clampStr(seedState.profile.bio, 600),
      githubUrl: clampStr(seedState.profile.githubUrl, 200),
      timezone: clampStr(seedState.profile.timezone, 80),
      careerGoal: clampStr(seedState.profile.careerGoal, 200),
      streakDays: Math.min(3650, Math.max(0, Math.round(seedState.streakDays))),
      attendanceMarkedAt: clampStr(seedState.attendanceMarkedAt, 40),
      theme: seedState.settings.theme,
      defaultPlaybackSpeed: seedState.settings.defaultPlaybackSpeed,
      autoCaptions: Boolean(seedState.settings.autoCaptions),
      autoMarkNotesRead: Boolean(seedState.settings.autoMarkNotesRead),
      codeFontSize: seedState.settings.codeFontSize,
      reduceMotion: Boolean(seedState.settings.reduceMotion),
      liveLectureReminders: Boolean(seedState.settings.liveLectureReminders),
      assignmentDeadlineAlerts: Boolean(seedState.settings.assignmentDeadlineAlerts),
      quizFeedbackDigest: Boolean(seedState.settings.quizFeedbackDigest),
      mockInterviewReminders: Boolean(seedState.settings.mockInterviewReminders),
      completedTaskIds,
      readNotesTopicIds,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, privatePath), {
      ownerId: uid,
      email: validEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function loadUserPortalData(
  user: User,
  fallbackState: PortalState
): Promise<LoadedCloudData> {
  const uid = safeId(user.uid);
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  let userSnap;
  try {
    userSnap = await getDoc(doc(db, userPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!userSnap.exists()) {
    await bootstrapUserWorkspace(user, fallbackState);
    try {
      userSnap = await getDoc(doc(db, userPath));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }
  }

  const data = userSnap.data() ?? {};

  let privateEmail = user.email ?? INITIAL_STATE.profile.email;
  try {
    const privSnap = await getDoc(doc(db, privatePath));
    if (privSnap.exists()) {
      const pData = privSnap.data();
      if (typeof pData.email === 'string' && pData.email.trim()) {
        privateEmail = pData.email;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  const quizPath = `users/${uid}/quizAttempts`;
  const quizScores: Record<string, { correct: number; total: number }> = {};
  try {
    const q = query(
      collection(db, quizPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snaps = await getDocs(q);
    snaps.forEach((d) => {
      const row = d.data();
      if (
        typeof row.topicId === 'string' &&
        typeof row.correct === 'number' &&
        typeof row.total === 'number'
      ) {
        quizScores[row.topicId] = { correct: row.correct, total: row.total };
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, quizPath);
  }

  const subPath = `users/${uid}/assignmentSubmissions`;
  const submissions: LoadedCloudData['submissions'] = {};
  try {
    const q = query(
      collection(db, subPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snaps = await getDocs(q);
    snaps.forEach((d) => {
      const row = d.data();
      if (typeof row.assignmentId === 'string') {
        submissions[row.assignmentId] = {
          submissionUrl: String(row.submissionUrl ?? ''),
          submissionNotes: String(row.submissionNotes ?? ''),
          submittedAt: String(row.submittedAt ?? ''),
          status: row.status === 'graded' ? 'graded' : 'submitted',
        };
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, subPath);
  }

  const mockPath = `users/${uid}/mockBookings`;
  const mockBookings: LoadedCloudData['mockBookings'] = {};
  try {
    const q = query(
      collection(db, mockPath),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snaps = await getDocs(q);
    snaps.forEach((d) => {
      const row = d.data();
      if (typeof row.mockId === 'string') {
        mockBookings[row.mockId] = {
          dateLabel: String(row.dateLabel ?? ''),
          timeLabel: String(row.timeLabel ?? ''),
          checkedPrepIds: Array.isArray(row.checkedPrepIds)
            ? row.checkedPrepIds.map(String)
            : [],
        };
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, mockPath);
  }

  const qaPath = `users/${uid}/qaMessages`;
  const qaMessages: QAMessage[] = [];
  try {
    const q = query(
      collection(db, qaPath),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snaps = await getDocs(q);
    snaps.forEach((d) => {
      const row = d.data();
      if (typeof row.topicId === 'string' && typeof row.question === 'string') {
        qaMessages.push({
          id: d.id,
          topicId: row.topicId,
          author: String(row.author ?? 'Student'),
          role: 'student',
          question: row.question,
          timestamp: String(row.timestampLabel ?? ''),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, qaPath);
  }

  const profile: UserProfile = {
    fullName: String(data.fullName ?? user.displayName ?? INITIAL_STATE.profile.fullName),
    email: privateEmail,
    gradeLevel: String(data.gradeLevel ?? INITIAL_STATE.profile.gradeLevel),
    cohort: String(data.cohort ?? INITIAL_STATE.profile.cohort),
    trackLabel: String(data.trackLabel ?? INITIAL_STATE.profile.trackLabel),
    bio: String(data.bio ?? INITIAL_STATE.profile.bio),
    githubUrl: String(data.githubUrl ?? INITIAL_STATE.profile.githubUrl),
    timezone: String(data.timezone ?? INITIAL_STATE.profile.timezone),
    careerGoal: String(data.careerGoal ?? INITIAL_STATE.profile.careerGoal),
  };

  const settings: UserSettings = {
    theme: data.theme === 'dark' ? 'dark' : 'light',
    defaultPlaybackSpeed: ['0.75x', '1x', '1.25x', '1.5x', '2x'].includes(
      data.defaultPlaybackSpeed
    )
      ? data.defaultPlaybackSpeed
      : '1x',
    autoCaptions: Boolean(data.autoCaptions),
    autoMarkNotesRead: Boolean(data.autoMarkNotesRead),
    codeFontSize: ['sm', 'md', 'lg'].includes(data.codeFontSize)
      ? data.codeFontSize
      : 'md',
    reduceMotion: Boolean(data.reduceMotion),
    liveLectureReminders:
      typeof data.liveLectureReminders === 'boolean'
        ? data.liveLectureReminders
        : true,
    assignmentDeadlineAlerts:
      typeof data.assignmentDeadlineAlerts === 'boolean'
        ? data.assignmentDeadlineAlerts
        : true,
    quizFeedbackDigest:
      typeof data.quizFeedbackDigest === 'boolean'
        ? data.quizFeedbackDigest
        : true,
    mockInterviewReminders:
      typeof data.mockInterviewReminders === 'boolean'
        ? data.mockInterviewReminders
        : true,
  };

  return {
    profile,
    settings,
    streakDays:
      typeof data.streakDays === 'number'
        ? data.streakDays
        : INITIAL_STATE.streakDays,
    attendanceMarkedAt: String(
      data.attendanceMarkedAt ?? INITIAL_STATE.attendanceMarkedAt
    ),
    completedTaskIds: Array.isArray(data.completedTaskIds)
      ? data.completedTaskIds.map(String)
      : [],
    readNotesTopicIds: Array.isArray(data.readNotesTopicIds)
      ? data.readNotesTopicIds.map(String)
      : INITIAL_STATE.readNotesTopicIds,
    quizScores,
    submissions,
    mockBookings,
    qaMessages,
  };
}

export async function syncProfileToCloud(
  uid: string,
  profile: UserProfile
): Promise<void> {
  const safeUid = safeId(uid);
  const userPath = `users/${safeUid}`;
  const privatePath = `users/${safeUid}/private/info`;

  try {
    await updateDoc(doc(db, userPath), {
      fullName: clampStr(profile.fullName, 100, 'Student'),
      gradeLevel: clampStr(profile.gradeLevel, 60),
      cohort: clampStr(profile.cohort, 40),
      trackLabel: clampStr(profile.trackLabel, 60),
      bio: clampStr(profile.bio, 600),
      githubUrl: clampStr(profile.githubUrl, 200),
      timezone: clampStr(profile.timezone, 80),
      careerGoal: clampStr(profile.careerGoal, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  const cleanEmail = clampStr(profile.email, 254);
  if (EMAIL_REGEX.test(cleanEmail)) {
    try {
      await updateDoc(doc(db, privatePath), {
        email: cleanEmail,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, privatePath);
    }
  }
}

export async function syncSettingsToCloud(
  uid: string,
  settings: UserSettings
): Promise<void> {
  const safeUid = safeId(uid);
  const userPath = `users/${safeUid}`;

  try {
    await updateDoc(doc(db, userPath), {
      theme: settings.theme,
      defaultPlaybackSpeed: settings.defaultPlaybackSpeed,
      autoCaptions: Boolean(settings.autoCaptions),
      autoMarkNotesRead: Boolean(settings.autoMarkNotesRead),
      codeFontSize: settings.codeFontSize,
      reduceMotion: Boolean(settings.reduceMotion),
      liveLectureReminders: Boolean(settings.liveLectureReminders),
      assignmentDeadlineAlerts: Boolean(settings.assignmentDeadlineAlerts),
      quizFeedbackDigest: Boolean(settings.quizFeedbackDigest),
      mockInterviewReminders: Boolean(settings.mockInterviewReminders),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function syncProgressListsToCloud(
  uid: string,
  completedTaskIds: string[],
  readNotesTopicIds: string[],
  streakDays: number,
  attendanceMarkedAt: string
): Promise<void> {
  const safeUid = safeId(uid);
  const userPath = `users/${safeUid}`;

  try {
    await updateDoc(doc(db, userPath), {
      completedTaskIds: clampStringList(completedTaskIds, 50),
      readNotesTopicIds: clampStringList(readNotesTopicIds, 50),
      streakDays: Math.min(3650, Math.max(0, Math.round(streakDays))),
      attendanceMarkedAt: clampStr(attendanceMarkedAt, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function syncQuizAttemptToCloud(
  uid: string,
  topicId: string,
  correct: number,
  total: number
): Promise<void> {
  const safeUid = safeId(uid);
  const safeTopic = safeId(topicId);
  const docPath = `users/${safeUid}/quizAttempts/${safeTopic}`;
  const clampedTotal = Math.min(50, Math.max(1, Math.round(total)));
  const clampedCorrect = Math.min(clampedTotal, Math.max(0, Math.round(correct)));

  try {
    const ref = doc(db, docPath);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        correct: clampedCorrect,
        total: clampedTotal,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: safeUid,
        topicId: safeTopic,
        correct: clampedCorrect,
        total: clampedTotal,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function syncAssignmentSubmissionToCloud(
  uid: string,
  assignmentId: string,
  submissionUrl: string,
  submissionNotes: string,
  submittedAt: string
): Promise<void> {
  const safeUid = safeId(uid);
  const safeAsg = safeId(assignmentId);
  const docPath = `users/${safeUid}/assignmentSubmissions/${safeAsg}`;

  try {
    const ref = doc(db, docPath);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      if (snap.data()?.status === 'graded') return;
      await updateDoc(ref, {
        submissionUrl: clampStr(submissionUrl, 300, 'github.com/student/submission'),
        submissionNotes: clampStr(submissionNotes, 1000),
        submittedAt: clampStr(submittedAt, 60),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: safeUid,
        assignmentId: safeAsg,
        submissionUrl: clampStr(submissionUrl, 300, 'github.com/student/submission'),
        submissionNotes: clampStr(submissionNotes, 1000),
        status: 'submitted',
        submittedAt: clampStr(submittedAt, 60),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function syncMockBookingToCloud(
  uid: string,
  mockId: string,
  dateLabel: string,
  timeLabel: string,
  checkedPrepIds: string[]
): Promise<void> {
  const safeUid = safeId(uid);
  const safeMock = safeId(mockId);
  const docPath = `users/${safeUid}/mockBookings/${safeMock}`;

  try {
    const ref = doc(db, docPath);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        dateLabel: clampStr(dateLabel, 80, 'Wednesday, Dec 30, 2026'),
        timeLabel: clampStr(timeLabel, 40, '5:00 PM'),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(ref, {
        checkedPrepIds: clampStringList(checkedPrepIds, 30),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: safeUid,
        mockId: safeMock,
        dateLabel: clampStr(dateLabel, 80, 'Wednesday, Dec 30, 2026'),
        timeLabel: clampStr(timeLabel, 40, '5:00 PM'),
        checkedPrepIds: clampStringList(checkedPrepIds, 30),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function addQAMessageToCloud(
  uid: string,
  messageId: string,
  topicId: string,
  author: string,
  question: string,
  timestampLabel: string
): Promise<void> {
  const safeUid = safeId(uid);
  const safeMsg = safeId(messageId);
  const safeTopic = safeId(topicId);
  const docPath = `users/${safeUid}/qaMessages/${safeMsg}`;

  try {
    await setDoc(doc(db, docPath), {
      ownerId: safeUid,
      topicId: safeTopic,
      author: clampStr(author, 100, 'Student'),
      question: clampStr(question, 500),
      timestampLabel: clampStr(timestampLabel, 32, 'Just now'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}
