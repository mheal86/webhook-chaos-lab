import { NavLink, Outlet } from 'react-router-dom';
import { isDemoModeActive } from '../api/client';
import { useRuns, useScenarios, useSelectedRun } from '../api/hooks';
import { useLang, type Lang } from '../i18n';
import { useStories } from './explain';
import { StatusBadge, fmtDateTime, shortId } from './ui';

const REPO_URL = 'https://github.com/mheal86/webhook-chaos-lab';

const NAV: Array<{ to: string; label: [string, string]; end?: boolean }> = [
  { to: '/', label: ['Overview', 'Tổng quan'], end: true },
  { to: '/runner', label: ['Scenario Runner', 'Chạy kịch bản'] },
  { to: '/events', label: ['Events', 'Events'] },
  { to: '/dead-letters', label: ['Dead Letters', 'Dead letters'] },
  { to: '/receiver', label: ['Receiver Inspector', 'Phía receiver'] },
  { to: '/how-it-works', label: ['How it works', 'Cách hoạt động'] },
];

const STATUS_MARK: Record<string, string> = { passed: '✓', failed: '✕', running: '…' };

function RunSelector() {
  const runs = useRuns();
  const scenarios = useScenarios();
  const { runId, setRunId } = useSelectedRun();
  const { t } = useLang();
  const stories = useStories();
  const title = (type: string) =>
    stories.title(type, scenarios.data?.scenarios.find((s) => s.type === type)?.title ?? type);
  return (
    <label className="flex w-full min-w-0 items-center gap-2 text-sm sm:w-auto">
      <span className="shrink-0 text-muted">{t('Run', 'Lần chạy')}</span>
      <select
        aria-label={t('Selected run', 'Lần chạy đang xem')}
        className="min-w-0 flex-1 truncate rounded-md border border-line bg-bg px-2.5 py-1.5 text-xs text-slate-100 sm:w-auto sm:max-w-[26rem] sm:flex-initial sm:text-sm"
        value={runId ?? ''}
        onChange={(e) => setRunId(e.target.value)}
        disabled={!runs.data?.length}
      >
        {!runs.data?.length && (
          <option value="">
            {runs.isPending ? t('Loading runs…', 'Đang tải…') : t('No runs yet', 'Chưa có lần chạy')}
          </option>
        )}
        {runs.data?.map((r) => (
          <option key={r.id} value={r.id}>
            {STATUS_MARK[r.status] ?? '○'} {stories.story(r.type)?.icon ?? ''} {title(r.type)} (
            {shortId(r.id)}) · {fmtDateTime(r.createdAt)}
          </option>
        ))}
      </select>
    </label>
  );
}

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  const options: Array<[Lang, string]> = [
    ['en', 'EN'],
    ['vi', 'VI'],
  ];
  return (
    <div
      role="group"
      aria-label={t('Language', 'Ngôn ngữ')}
      className="inline-flex rounded-md border border-line bg-bg p-0.5 text-xs font-semibold"
    >
      {options.map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={lang === value}
          onClick={() => setLang(value)}
          data-testid={`lang-${value}`}
          className={`rounded px-2 py-1 ${
            lang === value ? 'bg-sky-600 text-white' : 'text-muted hover:text-slate-200'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function Layout() {
  const runs = useRuns();
  const { runId } = useSelectedRun();
  const { t } = useLang();
  const selected = runs.data?.find((r) => r.id === runId);
  const demoMode = isDemoModeActive();
  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:rounded focus:bg-sky-600 focus:px-3 focus:py-2"
      >
        {t('Skip to content', 'Bỏ qua tới nội dung')}
      </a>
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="text-xl">
              ⚡
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold leading-tight text-white">
                  Webhook Chaos Lab
                </span>
                {demoMode && (
                  <span
                    title={t(
                      'Interactive client-side simulation. Full NestJS + PostgreSQL + Redis + Docker stack is in the GitHub repo.',
                      'Chạy mô phỏng tương tác trên trình duyệt. Bản NestJS + PostgreSQL + Redis + Docker đầy đủ nằm trên GitHub.',
                    )}
                    className="rounded-full border border-sky-500/40 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300"
                  >
                    {t('Interactive Demo', 'Bản Demo')}
                  </span>
                )}
              </div>
              <span className="block text-xs text-muted">
                {t(
                  'inject failures · watch retries · prove exactly-once effects',
                  'gây lỗi có chủ đích · xem hệ thống thử lại · chứng minh effect đúng 1 lần',
                )}
              </span>
            </div>
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
            {selected && <StatusBadge value={selected.status} />}
            <RunSelector />
            <div className="flex items-center gap-2">
              <LangSwitch />
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-bg px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400 hover:text-white"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-7xl flex-wrap gap-x-1 gap-y-0.5 px-3 sm:flex-nowrap sm:overflow-x-auto"
        >
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-2.5 py-2 text-xs font-medium sm:px-3 sm:text-sm ${
                  isActive
                    ? 'border-sky-400 text-white'
                    : 'border-transparent text-muted hover:text-slate-200'
                }`
              }
            >
              {t(...n.label)}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
