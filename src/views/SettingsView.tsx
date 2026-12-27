import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { UserProfile, UserSettings } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  profile: UserProfile;
  authEmail: string | null;
  isSyncing: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateSettings: (next: Partial<UserSettings>) => void;
  onUpdateProfile: (next: UserProfile) => void;
  onExportData: () => void;
  onResetAllData: () => void;
}

const TIMEZONES = [
  'America/Los_Angeles (PT)',
  'America/Denver (MT)',
  'America/Chicago (CT)',
  'America/New_York (ET)',
  'Europe/London (GMT)',
  'Asia/Kolkata (IST)',
  'Asia/Singapore (SGT)',
];

const PLAYBACK_SPEEDS: UserSettings['defaultPlaybackSpeed'][] = [
  '0.75x',
  '1x',
  '1.25x',
  '1.5x',
  '2x',
];

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  label,
  description,
  checked,
  onChange,
}) => (
  <div className="py-3.5 flex items-center justify-between gap-4">
    <label htmlFor={id} className="cursor-pointer min-w-0">
      <p className="text-[14px] leading-[20px] font-semibold text-light-on-surface">
        {label}
      </p>
      <p className="text-[13px] leading-[18px] text-light-on-surface-variant mt-0.5">
        {description}
      </p>
    </label>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 ${
        checked ? 'bg-light-secondary' : 'bg-light-surface-container-highest'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  profile,
  authEmail,
  isSyncing,
  onSignIn,
  onSignOut,
  onUpdateSettings,
  onUpdateProfile,
  onExportData,
  onResetAllData,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const flashToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const handleThemeChange = (theme: 'light' | 'dark') => {
    onUpdateSettings({ theme });
    flashToast(`Switched to ${theme === 'dark' ? 'Dark' : 'Light'} mode`);
  };

  const handleExport = () => {
    onExportData();
    flashToast('Progress archive downloaded');
  };

  const handleConfirmReset = () => {
    onResetAllData();
    setConfirmReset(false);
    flashToast('Demo progress reset to defaults');
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl animate-surface-in">
      {/* Page intro */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-headline text-[26px] sm:text-[28px] leading-[34px] tracking-[-0.3px] font-semibold text-light-on-surface">
            Workspace Preferences
          </h2>
          <p className="text-[14px] leading-[22px] text-light-on-surface-variant mt-1">
            Manage cloud sign-in, appearance, lecture playback defaults, and
            reminders.
          </p>
        </div>

        {toastMsg && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-success"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toastMsg}
          </span>
        )}
      </div>

      {/* Account & Cloud Sync */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Cloud className="w-5 h-5 text-light-secondary mt-0.5 shrink-0" />
          <div>
            <h3 className="font-headline text-[19px] leading-[26px] font-semibold text-light-on-surface">
              Account &amp; Cloud Sync
            </h3>
            <p className="text-[13px] text-light-on-surface-variant mt-0.5">
              {authEmail
                ? `Signed in as ${authEmail}${isSyncing ? ' · Syncing…' : ' · Synced to cloud'}`
                : 'Sign in with Google to persist your progress, quiz scores, assignments, and settings across devices.'}
            </p>
          </div>
        </div>
        <div className="shrink-0">
          {authEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-on-primary-container transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          )}
        </div>
      </section>

      {/* Appearance & Reading */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
        <div>
          <h3 className="font-headline text-[19px] leading-[26px] font-semibold text-light-on-surface">
            Appearance &amp; Reading
          </h3>
          <p className="text-[13px] text-light-on-surface-variant mt-0.5">
            Changes apply immediately across every screen.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant">
          <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-light-on-surface">
                Color Theme
              </p>
              <p className="text-[13px] text-light-on-surface-variant">
                Choose a crisp daylight canvas or low-glare dark workspace.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleThemeChange('light')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  settings.theme === 'light'
                    ? 'bg-light-surface text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => handleThemeChange('dark')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-[13px] font-semibold transition-colors whitespace-nowrap ${
                  settings.theme === 'dark'
                    ? 'bg-light-surface text-light-on-surface shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-light-on-surface">
                Code Snippet Font Size
              </p>
              <p className="text-[13px] text-light-on-surface-variant">
                Adjust monospace code sizing in Reading Material.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start sm:self-auto">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ codeFontSize: sz });
                    flashToast('Code font size updated');
                  }}
                  className={`px-3 py-1.5 rounded-sm text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    settings.codeFontSize === sz
                      ? 'bg-light-surface text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {sz === 'sm' ? 'Compact' : sz === 'md' ? 'Default' : 'Large'}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            id="set-reduce-motion"
            label="Reduce Interface Motion"
            description="Minimize subtle fade and slide transitions between screens."
            checked={settings.reduceMotion}
            onChange={(val) => onUpdateSettings({ reduceMotion: val })}
          />
        </div>
      </section>

      {/* Lecture & Study Defaults */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
        <div>
          <h3 className="font-headline text-[19px] leading-[26px] font-semibold text-light-on-surface">
            Lectures &amp; Study Defaults
          </h3>
          <p className="text-[13px] text-light-on-surface-variant mt-0.5">
            Synced directly with the Lecture &amp; Quiz Workspace.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant">
          <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-light-on-surface">
                Default Playback Speed
              </p>
              <p className="text-[13px] text-light-on-surface-variant">
                Used when opening recorded lectures and replays.
              </p>
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start sm:self-auto">
              {PLAYBACK_SPEEDS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ defaultPlaybackSpeed: spd });
                    flashToast(`Playback speed set to ${spd}`);
                  }}
                  className={`px-2.5 py-1 rounded-sm font-mono text-[12px] font-medium transition-colors tabular-nums ${
                    settings.defaultPlaybackSpeed === spd
                      ? 'bg-light-surface text-light-on-surface shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            id="set-auto-captions"
            label="Enable Captions Automatically"
            description="Show live transcript captions whenever you open a lecture."
            checked={settings.autoCaptions}
            onChange={(val) => onUpdateSettings({ autoCaptions: val })}
          />

          <ToggleRow
            id="set-auto-notes"
            label="Auto-Mark Notes Read After Quiz"
            description="Automatically mark a topic's reading material complete when you finish its quiz."
            checked={settings.autoMarkNotesRead}
            onChange={(val) => onUpdateSettings({ autoMarkNotesRead: val })}
          />

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label htmlFor="set-timezone" className="min-w-0">
              <p className="text-[14px] font-semibold text-light-on-surface">
                Schedule Timezone
              </p>
              <p className="text-[13px] text-light-on-surface-variant">
                Used for live session times, due dates, and mock interview slots.
              </p>
            </label>
            <select
              id="set-timezone"
              value={profile.timezone}
              onChange={(e) => {
                onUpdateProfile({ ...profile, timezone: e.target.value });
                flashToast('Timezone saved');
              }}
              className="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary shrink-0"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-3">
        <div>
          <h3 className="font-headline text-[19px] leading-[26px] font-semibold text-light-on-surface">
            Reminders &amp; Notifications
          </h3>
          <p className="text-[13px] text-light-on-surface-variant mt-0.5">
            Choose which bootcamp updates appear in your alerts.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-light-outline-variant">
          <ToggleRow
            id="set-notif-live"
            label="Live Lecture Reminders"
            description="Notify 15 minutes before Dr. Rao or Priya starts a live class."
            checked={settings.liveLectureReminders}
            onChange={(val) => onUpdateSettings({ liveLectureReminders: val })}
          />
          <ToggleRow
            id="set-notif-asg"
            label="Assignment Deadline Alerts"
            description="Remind 24 hours before weekly notebooks or SQL scripts are due."
            checked={settings.assignmentDeadlineAlerts}
            onChange={(val) =>
              onUpdateSettings({ assignmentDeadlineAlerts: val })
            }
          />
          <ToggleRow
            id="set-notif-quiz"
            label="Quiz Score & Feedback Summary"
            description="Receive a weekly breakdown of quiz mastery across your 4 tracks."
            checked={settings.quizFeedbackDigest}
            onChange={(val) => onUpdateSettings({ quizFeedbackDigest: val })}
          />
          <ToggleRow
            id="set-notif-mock"
            label="Mock Interview Prep Reminders"
            description="Send your interview checklist 48 hours before each monthly session."
            checked={settings.mockInterviewReminders}
            onChange={(val) =>
              onUpdateSettings({ mockInterviewReminders: val })
            }
          />
        </div>
      </section>

      {/* Local Data & Reset */}
      <section className="bg-light-surface border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div>
          <h3 className="font-headline text-[19px] leading-[26px] font-semibold text-light-on-surface">
            Progress Data
          </h3>
          <p className="text-[13px] text-light-on-surface-variant mt-0.5">
            All tasks, quiz scores, Q&amp;A messages, and settings are stored locally
            in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Progress JSON</span>
          </button>

          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium text-light-error">
                Reset all local progress?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-2 rounded-sm bg-light-error text-light-on-error text-[13px] font-semibold hover:opacity-90 transition-opacity"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-[13px] font-semibold text-light-on-surface"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-light-error-container text-light-on-error-container text-[13px] font-semibold hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
