import { useCallback, useEffect, useState } from 'react';
import { COURSE_TRACKS } from '../data/curriculumData';
import { CourseId, ViewId, WorkspaceResourceTab } from '../types';

export interface RouteState {
  view: ViewId;
  courseId: CourseId;
  topicId: string;
  resourceTab: WorkspaceResourceTab;
  assignmentId: string | null;
}

const DEFAULT_ROUTE: RouteState = {
  view: 'dashboard',
  courseId: 'preprocessing',
  topicId: 'prep-t2',
  resourceTab: 'notes',
  assignmentId: null,
};

function isValidCourseId(value: string | undefined): value is CourseId {
  return COURSE_TRACKS.some((c) => c.id === value);
}

export function buildRouteHash(route: Partial<RouteState> & { view: ViewId }): string {
  switch (route.view) {
    case 'dashboard':
      return '#/dashboard';
    case 'courses': {
      const cid = route.courseId ?? 'preprocessing';
      return `#/courses/${cid}`;
    }
    case 'workspace': {
      const cid = route.courseId ?? 'preprocessing';
      const course = COURSE_TRACKS.find((c) => c.id === cid) ?? COURSE_TRACKS[0];
      const tid =
        route.topicId ??
        course.topics.find((t) => t.status === 'live')?.id ??
        course.topics[0].id;
      const tabQuery = route.resourceTab === 'qa' ? '?tab=qa' : '';
      return `#/workspace/${cid}/${tid}${tabQuery}`;
    }
    case 'assignments': {
      const q = route.assignmentId
        ? `?assignment=${encodeURIComponent(route.assignmentId)}`
        : '';
      return `#/assignments${q}`;
    }
    case 'profile':
      return '#/profile';
    case 'settings':
      return '#/settings';
    default:
      return '#/dashboard';
  }
}

export function parseRouteHash(rawHash: string): RouteState {
  const cleaned = rawHash.replace(/^#\/?/, '');
  if (!cleaned) return DEFAULT_ROUTE;

  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart);
  const root = segments[0];

  if (root === 'courses') {
    const cid = isValidCourseId(segments[1]) ? segments[1] : 'preprocessing';
    const course = COURSE_TRACKS.find((c) => c.id === cid) ?? COURSE_TRACKS[0];
    const defaultTopic =
      course.topics.find((t) => t.status === 'live') ?? course.topics[0];
    return {
      view: 'courses',
      courseId: cid,
      topicId: defaultTopic.id,
      resourceTab: 'notes',
      assignmentId: null,
    };
  }

  if (root === 'workspace') {
    const cid = isValidCourseId(segments[1]) ? segments[1] : 'preprocessing';
    const course = COURSE_TRACKS.find((c) => c.id === cid) ?? COURSE_TRACKS[0];
    const matchedTopic =
      course.topics.find((t) => t.id === segments[2]) ??
      course.topics.find((t) => t.status === 'live') ??
      course.topics[0];
    const tabParam = params.get('tab') === 'qa' ? 'qa' : 'notes';
    return {
      view: 'workspace',
      courseId: cid,
      topicId: matchedTopic.id,
      resourceTab: tabParam,
      assignmentId: null,
    };
  }

  if (root === 'assignments') {
    return {
      ...DEFAULT_ROUTE,
      view: 'assignments',
      assignmentId: params.get('assignment'),
    };
  }

  if (root === 'profile') {
    return { ...DEFAULT_ROUTE, view: 'profile' };
  }

  if (root === 'settings') {
    return { ...DEFAULT_ROUTE, view: 'settings' };
  }

  return DEFAULT_ROUTE;
}

export function useAppRouter() {
  const [route, setRoute] = useState<RouteState>(() => {
    if (typeof window === 'undefined') return DEFAULT_ROUTE;
    return parseRouteHash(window.location.hash);
  });

  useEffect(() => {
    // Normalize empty hash on boot so browser back/forward stays predictable
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/dashboard');
    }
    const handleHashChange = () => {
      setRoute(parseRouteHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback(
    (
      view: ViewId,
      options?: {
        courseId?: CourseId;
        topicId?: string;
        resourceTab?: WorkspaceResourceTab;
        assignmentId?: string | null;
        replace?: boolean;
      }
    ) => {
      const nextHash = buildRouteHash({
        view,
        courseId: options?.courseId ?? route.courseId,
        topicId: options?.topicId ?? (view === 'workspace' ? route.topicId : undefined),
        resourceTab: options?.resourceTab ?? 'notes',
        assignmentId: options?.assignmentId ?? null,
      });

      const nextRoute = parseRouteHash(nextHash);
      if (options?.replace) {
        window.history.replaceState(null, '', nextHash);
      } else if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setRoute(nextRoute);
      if (!options?.replace) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [route.courseId, route.topicId]
  );

  return { route, navigate };
}
