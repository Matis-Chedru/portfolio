import {
  Activity,
  BarChart3,
  Globe,
  MonitorSmartphone,
  RefreshCw,
  Users,
} from 'lucide-react';
import { formatDateFr } from '../adminFormatters';

const EVENT_LABELS = {
  pageview: 'Page vue',
  cv_print: 'Export CV PDF',
  outbound_github: 'Clic GitHub',
  outbound_linkedin: 'Clic LinkedIn',
  game_start_iut_guessr: 'Partie IUT Guessr',
  game_start_blackjack: 'Partie Blackjack',
};

const DEVICE_LABELS = {
  desktop: 'Ordinateur',
  mobile: 'Mobile',
  tablet: 'Tablette',
};

function DailyChart({ daily }) {
  if (!Array.isArray(daily) || daily.length === 0) return null;

  const maxVal = Math.max(1, ...daily.map((d) => d.pageviews));
  const W = 720;
  const H = 180;
  const padL = 32;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const barGap = daily.length > 35 ? 1 : 3;
  const barW = Math.max(2, (innerW / daily.length) - barGap);

  const labelStep = Math.max(1, Math.ceil(daily.length / 8));

  return (
    <div className="surface-card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display font-bold text-base sm:text-lg text-inkPrimary flex items-center gap-2">
          <BarChart3 size={18} className="text-accentGreen" />
          Activité quotidienne
        </h3>
        <div className="flex items-center gap-4 text-[11px] font-mono text-inkMuted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-accentGreen/80" />
            Pages vues
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-accentPink" />
            Visiteurs uniques
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[460px] h-auto block" role="img" aria-label="Graphique des pages vues et visiteurs uniques par jour">
          {[0, 0.5, 1].map((ratio) => {
            const y = padT + (1 - ratio) * innerH;
            return (
              <g key={ratio}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 6}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill="var(--text-muted)"
                >
                  {Math.round(maxVal * ratio)}
                </text>
              </g>
            );
          })}

          {daily.map((d, i) => {
            const slotW = innerW / daily.length;
            const x = padL + i * slotW + (slotW - barW) / 2;
            const pvH = (d.pageviews / maxVal) * innerH;
            const uvH = (d.visitors / maxVal) * innerH;
            const shortDay = `${d.day.slice(8, 10)}/${d.day.slice(5, 7)}`;

            return (
              <g key={d.day}>
                <title>{`${shortDay} : ${d.pageviews} vues, ${d.visitors} visiteurs`}</title>
                <rect
                  x={x}
                  y={padT + innerH - pvH}
                  width={barW}
                  height={Math.max(pvH, d.pageviews > 0 ? 2 : 0)}
                  rx="2"
                  fill="var(--accent-green)"
                  fillOpacity="0.45"
                />
                <rect
                  x={x}
                  y={padT + innerH - uvH}
                  width={barW}
                  height={Math.max(uvH, d.visitors > 0 ? 2 : 0)}
                  rx="2"
                  fill="var(--accent-pink)"
                />
                {i % labelStep === 0 && (
                  <text
                    x={x + barW / 2}
                    y={H - 8}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fill="var(--text-muted)"
                  >
                    {shortDay}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function BreakdownCard({ title, rows, emptyLabel, formatLabel = (v) => v, colorVar = 'var(--accent-green)' }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="surface-card p-5 space-y-3">
      <h3 className="font-display font-bold text-base text-inkPrimary">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-xs text-inkMuted">{emptyLabel}</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((row) => (
            <li key={row.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-inkPrimary truncate">{formatLabel(row.label)}</span>
                <span className="font-mono text-inkSecondary shrink-0">
                  {row.value}
                  {row.extra ? <span className="text-inkMuted ml-1">({row.extra})</span> : null}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-bgElevated overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(4, Math.round((row.value / max) * 100))}%`,
                    backgroundColor: colorVar,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminAnalyticsTab({
  data,
  days,
  loading,
  error,
  onChangeDays,
  onRefresh,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-inkPrimary">
            Statistiques de visites (sans cookie)
          </h2>
          <p className="text-xs text-inkSecondary">
            Données agrégées dans SQLite. Tes visites admin et les robots connus sont ignorés.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-borderSubtle bg-bgElevated/70 p-0.5" role="group" aria-label="Période">
            {[7, 30, 90].map((val) => (
              <button
                key={val}
                type="button"
                aria-pressed={days === val}
                onClick={() => onChangeDays(val)}
                className={`px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                  days === val
                    ? 'bg-inkPrimary text-bgBase font-semibold'
                    : 'text-inkSecondary hover:text-inkPrimary'
                }`}
              >
                {val}j
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderStrong text-xs font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            Actualiser
          </button>
        </div>
      </div>

      {error && (
        <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="surface-card p-5 space-y-1">
              <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
                <Activity size={13} className="text-accentGreen" />
                Pages vues
              </p>
              <p className="font-display text-3xl font-bold text-inkPrimary">
                {data.totals.pageviews}
              </p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
                <Users size={13} className="text-accentPink" />
                Visiteurs uniques
              </p>
              <p className="font-display text-3xl font-bold text-inkPrimary">
                {data.totals.uniqueVisitors}
              </p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
                <Globe size={13} className="text-accentGreen" />
                Événements clés
              </p>
              <p className="font-display text-3xl font-bold text-inkPrimary">
                {data.totals.events}
              </p>
            </div>
            <div className="surface-card p-5 space-y-1">
              <p className="text-xs font-mono uppercase text-inkMuted flex items-center gap-1.5">
                <MonitorSmartphone size={13} className="text-accentPink" />
                Part mobile
              </p>
              <p className="font-display text-3xl font-bold text-inkPrimary">
                {data.totals.mobileShare} %
              </p>
            </div>
          </div>

          <DailyChart daily={data.daily} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BreakdownCard
              title="Pages les plus visitées"
              emptyLabel="Aucune page vue enregistrée sur cette période."
              colorVar="var(--accent-green)"
              rows={data.topPages.map((p) => ({
                label: p.path,
                value: p.views,
                extra: `${p.visitors} uniq.`,
              }))}
            />
            <BreakdownCard
              title="Provenance (Referrer)"
              emptyLabel="Aucune provenance enregistrée."
              colorVar="var(--accent-pink)"
              rows={data.topReferrers.map((r) => ({
                label: r.referrer === 'direct' ? 'Accès direct' : r.referrer,
                value: r.views,
              }))}
            />
            <BreakdownCard
              title="Pays (Cloudflare)"
              emptyLabel="Aucun pays détecté."
              colorVar="var(--accent-green)"
              rows={data.countries.map((c) => ({
                label: c.country === 'XX' ? 'Local / inconnu' : c.country,
                value: c.views,
              }))}
            />
            <BreakdownCard
              title="Actions & événements"
              emptyLabel="Aucun événement enregistré pour l’instant."
              colorVar="var(--accent-pink)"
              formatLabel={(label) => EVENT_LABELS[label] || label}
              rows={data.events.map((ev) => ({
                label: ev.eventType,
                value: ev.count,
              }))}
            />
            <BreakdownCard
              title="Appareils"
              emptyLabel="Aucune donnée."
              colorVar="var(--accent-green)"
              formatLabel={(label) => DEVICE_LABELS[label] || label}
              rows={data.devices.map((d) => ({
                label: d.device,
                value: d.views,
              }))}
            />
            <BreakdownCard
              title="Navigateurs"
              emptyLabel="Aucune donnée."
              colorVar="var(--accent-pink)"
              rows={data.browsers.map((b) => ({
                label: b.browser,
                value: b.views,
              }))}
            />
          </div>

          <div className="surface-card p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-inkPrimary">
              Dernières visites
            </h3>
            {data.recent.length === 0 ? (
              <p className="text-xs text-inkMuted">Aucune visite récente enregistrée.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-borderSubtle text-inkMuted uppercase text-[10px]">
                      <th className="py-2 pr-3">Date</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Page</th>
                      <th className="py-2 pr-3">Source</th>
                      <th className="py-2 pr-3">Pays</th>
                      <th className="py-2">Appareil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderSubtle text-inkSecondary">
                    {data.recent.map((hit, idx) => (
                      <tr key={`${hit.created_at}-${idx}`}>
                        <td className="py-2 pr-3 whitespace-nowrap text-inkMuted">
                          {formatDateFr(new Date(hit.created_at).toISOString())}
                        </td>
                        <td className="py-2 pr-3 whitespace-nowrap text-accentPink">
                          {EVENT_LABELS[hit.event_type] || hit.event_type}
                        </td>
                        <td className="py-2 pr-3 text-inkPrimary">{hit.path}</td>
                        <td className="py-2 pr-3">{hit.referrer_host === 'direct' ? 'direct' : hit.referrer_host}</td>
                        <td className="py-2 pr-3">{hit.country}</td>
                        <td className="py-2">{DEVICE_LABELS[hit.device] || hit.device} · {hit.browser}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
