import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { sanitizeExternalUrl } from '../lib/firebase';
import { AssignmentItem, MockInterview } from '../types';

interface AssignmentsViewProps {
  assignments: AssignmentItem[];
  onSubmitAssignment: (
    assignmentId: string,
    submissionUrl: string,
    submissionNotes: string
  ) => void;
  mockInterviews: MockInterview[];
  onTogglePrepItem: (mockId: string, prepItemId: string) => void;
  onRescheduleMock: (mockId: string, dateLabel: string, timeLabel: string) => void;
  quizAverage: number;
  quizzesCompletedCount: number;
  initialAssignmentId?: string | null;
  onClearInitialAssignment?: () => void;
}

const RESCHEDULE_SLOTS = [
  { dateLabel: 'Wednesday, Dec 30, 2026', timeLabel: '5:00 PM' },
  { dateLabel: 'Thursday, Dec 31, 2026', timeLabel: '4:00 PM' },
  { dateLabel: 'Saturday, Jan 2, 2027', timeLabel: '11:00 AM' },
  { dateLabel: 'Monday, Jan 4, 2027', timeLabel: '5:30 PM' },
];

export const AssignmentsView: React.FC<AssignmentsViewProps> = ({
  assignments,
  onSubmitAssignment,
  mockInterviews,
  onTogglePrepItem,
  onRescheduleMock,
  quizAverage,
  quizzesCompletedCount,
  initialAssignmentId,
  onClearInitialAssignment,
}) => {
  const [selectedAssignment, setSelectedAssignment] =
    useState<AssignmentItem | null>(null);
  const [assignmentModalMode, setAssignmentModalMode] = useState<
    'brief' | 'submit' | 'feedback' | null
  >(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const [activeMockModal, setActiveMockModal] = useState<{
    mock: MockInterview;
    mode: 'prep' | 'reschedule' | 'rubric';
  } | null>(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);

  // Sync live mock object inside modal when checklist changes
  const activeMock = activeMockModal
    ? mockInterviews.find((m) => m.id === activeMockModal.mock.id) ??
      activeMockModal.mock
    : null;

  useEffect(() => {
    if (!initialAssignmentId) return;
    const found = assignments.find((a) => a.id === initialAssignmentId);
    if (found) {
      setSelectedAssignment(found);
      setAssignmentModalMode(
        found.status === 'due_tomorrow'
          ? 'submit'
          : found.status === 'graded'
          ? 'feedback'
          : 'brief'
      );
      setSubmissionUrl(found.submissionUrl ?? '');
      setSubmissionNotes(found.submissionNotes ?? '');
    }
    onClearInitialAssignment?.();
  }, [initialAssignmentId, assignments, onClearInitialAssignment]);

  const completedCount = assignments.filter(
    (a) => a.status === 'graded' || a.status === 'submitted'
  ).length;
  const dueTomorrowCount = assignments.filter(
    (a) => a.status === 'due_tomorrow'
  ).length;
  const upcomingMock = mockInterviews.find((m) => m.status === 'upcoming');

  const openAssignmentModal = (
    item: AssignmentItem,
    mode: 'brief' | 'submit' | 'feedback'
  ) => {
    setSelectedAssignment(item);
    setAssignmentModalMode(mode);
    setSubmissionUrl(item.submissionUrl ?? '');
    setSubmissionNotes(item.submissionNotes ?? '');
    setSubmissionError(null);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    const safeUrl = sanitizeExternalUrl(submissionUrl);
    if (!safeUrl) {
      setSubmissionError('Please enter a valid http(s) repository or notebook URL.');
      return;
    }
    setSubmissionError(null);
    onSubmitAssignment(
      selectedAssignment.id,
      safeUrl,
      submissionNotes.trim()
    );
    setAssignmentModalMode(null);
    setSelectedAssignment(null);
  };

  const handleConfirmReschedule = () => {
    if (!activeMock) return;
    const slot = RESCHEDULE_SLOTS[selectedSlotIdx];
    onRescheduleMock(activeMock.id, slot.dateLabel, slot.timeLabel);
    setActiveMockModal(null);
  };

  return (
    <div className="flex flex-col gap-6 animate-surface-in">
      {/* Top 3 Summary Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <div className="h-full bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-1.5">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Weekly Assignments
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
              {completedCount} / {assignments.length}
            </span>
            <span
              className={`font-body text-[12px] font-semibold tabular-nums ${
                dueTomorrowCount > 0
                  ? 'text-warning'
                  : 'text-success'
              }`}
            >
              {dueTomorrowCount > 0
                ? `${dueTomorrowCount} due tomorrow`
                : 'All current work submitted'}
            </span>
          </div>
        </div>

        <div className="h-full bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-1.5">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Lecture Quiz Average
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[28px] leading-[36px] font-semibold text-light-secondary tabular-nums">
              {quizAverage}%
            </span>
            <span className="font-body text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
              {quizzesCompletedCount} quizzes completed
            </span>
          </div>
        </div>

        <div className="h-full bg-light-surface border border-light-outline-variant rounded-md p-4 flex flex-col justify-between gap-1.5">
          <span className="font-body text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            Monthly Mock Interview
          </span>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[28px] leading-[36px] font-semibold text-light-primary tabular-nums">
              {upcomingMock
                ? upcomingMock.dateLabel
                    .replace(/^[A-Za-z]+,\s*/, '')
                    .replace(', 2026', '')
                    .replace(', 2027', '')
                : 'Dec 30'}
            </span>
            <span className="font-body text-[12px] font-semibold text-success whitespace-nowrap">
              {upcomingMock ? upcomingMock.timeLabel : '5:00 PM'} • Confirmed
            </span>
          </div>
        </div>
      </section>

      {/* Weekly Assignments Table */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md overflow-hidden">
        <div className="px-6 py-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-headline text-[21px] sm:text-[22px] leading-[30px] tracking-[-0.2px] font-semibold text-light-on-surface">
            Weekly Assignments
          </h2>
          <span className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
            Submit Jupyter notebooks or SQL scripts before Sunday 11:59 PM
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-[11px] leading-[14px] text-light-on-surface-variant uppercase tracking-wider">
                <th className="py-2.5 px-6 font-semibold">Week &amp; Title</th>
                <th className="py-2.5 px-4 font-semibold">Course</th>
                <th className="py-2.5 px-4 font-semibold whitespace-nowrap">
                  Due Date
                </th>
                <th className="py-2.5 px-4 font-semibold min-w-[160px]">
                  Status
                </th>
                <th className="py-2.5 px-6 font-semibold text-right whitespace-nowrap">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-[13px] leading-[18px]">
              {assignments.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-light-surface-container-low/50 transition-colors"
                >
                  <td className="py-4 px-6">
                    <p className="text-[14px] leading-[20px] font-semibold text-light-on-surface">
                      {item.title}
                    </p>
                    <p className="text-light-on-surface-variant mt-0.5">
                      {item.description}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-light-on-surface-variant whitespace-nowrap">
                    {item.course}
                  </td>
                  <td
                    className={`py-4 px-4 font-mono tabular-nums whitespace-nowrap ${
                      item.status === 'due_tomorrow'
                        ? 'text-light-on-surface font-medium'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {item.dueDate}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    {item.status === 'upcoming' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-body text-[12px] font-semibold">
                        Upcoming
                      </span>
                    )}
                    {item.status === 'due_tomorrow' && (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-body text-[12px] font-semibold"
                      >
                        Due Tomorrow
                      </span>
                    )}
                    {item.status === 'submitted' && (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-body text-[12px] font-semibold"
                      >
                        Submitted • Under Review
                      </span>
                    )}
                    {item.status === 'graded' && (
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-body text-[12px] font-semibold tabular-nums"
                      >
                        Graded • {item.score}/{item.maxScore}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    {item.status === 'upcoming' && (
                      <button
                        type="button"
                        onClick={() => openAssignmentModal(item, 'brief')}
                        className="px-3 py-1 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors"
                      >
                        View Brief
                      </button>
                    )}
                    {item.status === 'due_tomorrow' && (
                      <button
                        type="button"
                        onClick={() => openAssignmentModal(item, 'submit')}
                        className="px-3 py-1 rounded-sm bg-light-primary text-light-on-primary font-body text-[12px] font-semibold hover:bg-light-on-primary-container transition-colors"
                      >
                        Submit Work
                      </button>
                    )}
                    {item.status === 'submitted' && (
                      <button
                        type="button"
                        onClick={() => openAssignmentModal(item, 'brief')}
                        className="px-3 py-1 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors"
                      >
                        View Receipt
                      </button>
                    )}
                    {item.status === 'graded' && (
                      <button
                        type="button"
                        onClick={() => openAssignmentModal(item, 'feedback')}
                        className="px-3 py-1 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[12px] font-semibold hover:bg-light-surface-container-low transition-colors"
                      >
                        View Feedback
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Monthly Mock Interviews */}
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-[21px] sm:text-[22px] leading-[30px] tracking-[-0.2px] font-semibold text-light-on-surface">
          Monthly Mock Interviews
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {mockInterviews.map((mock) => {
            const isUpcoming = mock.status === 'upcoming';
            return (
              <article
                key={mock.id}
                className={`h-full bg-light-surface rounded-md p-6 flex flex-col justify-between gap-4 ${
                  isUpcoming
                    ? 'border border-light-primary shadow-sm'
                    : 'border border-light-outline-variant'
                }`}
              >
                <header className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1.5">
                    <span
                      role="status"
                      className={`self-start inline-flex items-center px-2.5 py-0.5 rounded-full font-body text-[12px] font-semibold tabular-nums ${
                        isUpcoming
                          ? 'bg-light-primary-container text-light-on-primary-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {mock.badgeLabel}
                    </span>
                    <h3 className="font-headline text-[20px] leading-[26px] tracking-[-0.2px] font-semibold text-light-on-surface">
                      {mock.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums shrink-0 whitespace-nowrap">
                    {isUpcoming
                      ? mock.durationLabel
                      : mock.dateLabel}
                  </span>
                </header>

                <div className="flex flex-col gap-1.5">
                  {isUpcoming && (
                    <p className="font-body text-[14px] leading-[22px] text-light-on-surface tabular-nums">
                      {mock.dateLabel} • {mock.timeLabel}
                    </p>
                  )}
                  <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant">
                    {mock.summary}
                  </p>
                </div>

                <footer className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                  {isUpcoming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const matchIdx = RESCHEDULE_SLOTS.findIndex(
                            (s) =>
                              s.dateLabel === mock.dateLabel &&
                              s.timeLabel === mock.timeLabel
                          );
                          setSelectedSlotIdx(matchIdx >= 0 ? matchIdx : 0);
                          setActiveMockModal({ mock, mode: 'reschedule' });
                        }}
                        className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMockModal({ mock, mode: 'prep' })
                        }
                        className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary font-body text-[14px] font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
                      >
                        Open Prep Sheet
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMockModal({ mock, mode: 'rubric' })
                      }
                      className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                    >
                      View Rubric &amp; Notes
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Assignment Modal */}
      {selectedAssignment && assignmentModalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/45"
          onClick={() => setAssignmentModalMode(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-light-surface border border-light-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4 animate-surface-in"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-light-secondary">
                  {selectedAssignment.course} • Due {selectedAssignment.dueDate}
                </p>
                <h3 className="font-headline text-[20px] font-semibold text-light-on-surface mt-0.5">
                  {selectedAssignment.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setAssignmentModalMode(null)}
                className="p-1 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {assignmentModalMode === 'brief' && (
              <div className="flex flex-col gap-3">
                <p className="text-[13px] text-light-on-surface-variant">
                  Deliverable: <strong className="text-light-on-surface">{selectedAssignment.deliverableType}</strong>
                </p>
                {selectedAssignment.submittedAt && (
                  <div className="p-3 rounded-sm bg-success-container text-on-success-container text-[13px] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Submitted {selectedAssignment.submittedAt} —{' '}
                      {selectedAssignment.submissionUrl}
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <h4 className="text-[13px] font-semibold text-light-on-surface">
                    Requirements
                  </h4>
                  <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[13px] leading-[19px] text-light-on-surface-variant">
                    {selectedAssignment.briefInstructions.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex justify-end pt-3 border-t border-light-outline-variant gap-2">
                  <button
                    type="button"
                    onClick={() => setAssignmentModalMode(null)}
                    className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low"
                  >
                    Close
                  </button>
                  {selectedAssignment.status !== 'submitted' &&
                    selectedAssignment.status !== 'graded' && (
                      <button
                        type="button"
                        onClick={() => setAssignmentModalMode('submit')}
                        className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-on-primary-container"
                      >
                        Submit Now
                      </button>
                    )}
                </div>
              </div>
            )}

            {assignmentModalMode === 'submit' && (
              <form onSubmit={handleSubmitForm} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="sub-url"
                    className="text-[13px] font-semibold text-light-on-surface"
                  >
                    Notebook / Repository Link
                  </label>
                  <input
                    id="sub-url"
                    type="text"
                    required
                    maxLength={300}
                    value={submissionUrl}
                    onChange={(e) => {
                      setSubmissionUrl(e.target.value);
                      if (submissionError) setSubmissionError(null);
                    }}
                    placeholder="https://github.com/mayalin/week4-sql-queries"
                    className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  {submissionError && (
                    <p role="alert" className="text-[12px] text-light-error font-medium">
                      {submissionError}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="sub-notes"
                    className="text-[13px] font-semibold text-light-on-surface"
                  >
                    Summary Notes for Reviewer (Optional)
                  </label>
                  <textarea
                    id="sub-notes"
                    rows={3}
                    maxLength={1000}
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    placeholder="Highlight assumptions, edge cases checked, or questions..."
                    className="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary resize-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setAssignmentModalMode(null)}
                    className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] font-semibold text-light-on-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-on-primary-container"
                  >
                    Confirm Submission
                  </button>
                </div>
              </form>
            )}

            {assignmentModalMode === 'feedback' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between p-3 rounded-sm bg-success-container text-on-success-container">
                  <span className="text-[13px] font-semibold">Final Score</span>
                  <span className="font-mono text-[18px] font-semibold tabular-nums">
                    {selectedAssignment.score} / {selectedAssignment.maxScore}
                  </span>
                </div>
                <p className="text-[13px] leading-[20px] text-light-on-surface-variant">
                  {selectedAssignment.feedbackSummary}
                </p>
                {selectedAssignment.rubric && (
                  <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-sm">
                    {selectedAssignment.rubric.map((row, idx) => (
                      <div key={idx} className="p-3 flex flex-col gap-0.5">
                        <div className="flex items-center justify-between text-[13px] font-semibold text-light-on-surface">
                          <span>{row.criterion}</span>
                          <span className="font-mono text-light-secondary tabular-nums">
                            {row.points}
                          </span>
                        </div>
                        <p className="text-[12px] text-light-on-surface-variant">
                          {row.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setAssignmentModalMode(null)}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-on-primary-container"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mock Interview Modal */}
      {activeMock && activeMockModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-inverse-surface/45"
          onClick={() => setActiveMockModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-light-surface border border-light-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4 animate-surface-in"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-light-secondary">
                  {activeMock.interviewer} • {activeMock.interviewerRole}
                </p>
                <h3 className="font-headline text-[20px] font-semibold text-light-on-surface mt-0.5">
                  {activeMockModal.mode === 'prep'
                    ? 'Interview Prep Sheet'
                    : activeMockModal.mode === 'reschedule'
                    ? 'Reschedule Session'
                    : 'Mock Interview Rubric & Notes'}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setActiveMockModal(null)}
                className="p-1 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeMockModal.mode === 'prep' && (
              <div className="flex flex-col gap-3">
                <p className="text-[13px] text-light-on-surface-variant">
                  {activeMock.dateLabel} at {activeMock.timeLabel} (
                  {activeMock.durationLabel})
                </p>
                <div className="flex flex-col divide-y divide-light-outline-variant border border-light-outline-variant rounded-sm">
                  {(activeMock.prepChecklist ?? []).map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-2.5 p-3 cursor-pointer hover:bg-light-surface-container-low"
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onTogglePrepItem(activeMock.id, item.id)}
                        className="mt-0.5 h-4 w-4 rounded-xs accent-light-secondary shrink-0"
                      />
                      <span
                        className={`text-[13px] leading-[19px] ${
                          item.checked
                            ? 'line-through text-light-outline'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveMockModal(null)}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold"
                  >
                    Save Progress
                  </button>
                </div>
              </div>
            )}

            {activeMockModal.mode === 'reschedule' && (
              <div className="flex flex-col gap-4">
                <p className="text-[13px] text-light-on-surface-variant">
                  Choose an available 45-minute slot with {activeMock.interviewer}:
                </p>
                <div className="flex flex-col gap-2">
                  {RESCHEDULE_SLOTS.map((slot, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedSlotIdx(idx)}
                      className={`text-left px-3.5 py-2.5 rounded-sm border text-[13px] font-medium flex items-center justify-between transition-colors ${
                        selectedSlotIdx === idx
                          ? 'border-2 border-light-primary bg-light-primary-container/30 text-light-on-surface'
                          : 'border-light-outline-variant bg-light-surface hover:border-light-primary text-light-on-surface-variant'
                      }`}
                    >
                      <span>{slot.dateLabel}</span>
                      <span className="font-mono tabular-nums">
                        {slot.timeLabel}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setActiveMockModal(null)}
                    className="px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[14px] font-semibold text-light-on-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReschedule}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold"
                  >
                    Confirm Slot
                  </button>
                </div>
              </div>
            )}

            {activeMockModal.mode === 'rubric' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between p-3 rounded-sm bg-success-container text-on-success-container">
                  <span className="text-[13px] font-semibold">Overall Score</span>
                  <span className="font-mono text-[18px] font-semibold tabular-nums">
                    {activeMock.score} / {activeMock.maxScore}
                  </span>
                </div>
                <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-sm">
                  {(activeMock.rubric ?? []).map((row, idx) => (
                    <div key={idx} className="p-3 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between text-[13px] font-semibold text-light-on-surface">
                        <span>{row.area}</span>
                        <span className="font-mono text-light-secondary tabular-nums">
                          {row.score}
                        </span>
                      </div>
                      <p className="text-[12px] text-light-on-surface-variant">
                        {row.note}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveMockModal(null)}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[14px] font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
