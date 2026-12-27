import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  ExternalLink,
  Layers,
  LayoutList,
  Printer,
  Table2,
} from 'lucide-react';
import { competenciesData, getCompetencyByCode, levelMeta } from '../data/learningPortfolio';
import { getProjectBySlug, projectsData } from '../data/projects';
import { profileData } from '../data/profile';
import useDocumentTitle from '../hooks/useDocumentTitle';

const LEVEL_FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'maitrise', label: 'Maîtrisé' },
  { id: 'acquis', label: 'Acquis' },
  { id: 'en_cours', label: 'En cours' },
];

const SHORT_PROJECT_LABELS = {
  'sae-alumni-prea': 'Alumni PREA',
  'dominion-seaside': 'Dominion',
  'portfolio-auto-heberge': 'Portfolio & RPi',
  'party-on-the-deathfloor': 'Game Jam',
  'village-numerique-resistant': 'Nuit Info',
  'blackjack-java-engine': 'Blackjack',
};

function LevelBadge({ level, compact = false }) {
  const meta = levelMeta[level] || levelMeta.acquis;

  if (level === 'maitrise') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-accentGreen bg-accentGreen text-onAccentGreen font-mono font-semibold shrink-0 ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
        {meta.short}
      </span>
    );
  }

  if (level === 'acquis') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border border-accentGreen/60 text-accentGreen bg-bgBase font-mono shrink-0 ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full border border-accentGreen" aria-hidden="true" />
        {meta.short}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-accentPink/60 text-accentPink bg-bgBase font-mono shrink-0 ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-accentPink/75" aria-hidden="true" />
      {meta.short}
    </span>
  );
}

function PrintLevelTag({ level }) {
  if (level === 'maitrise') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-semibold bg-[#277e16] text-white">
        Maîtrisé
      </span>
    );
  }
  if (level === 'acquis') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[9.5px] font-mono border border-[#277e16] text-[#277e16]">
        Acquis
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-full text-[9.5px] font-mono border border-[#c43384] text-[#c43384]">
      En cours
    </span>
  );
}

export default function LearningPortfolio() {
  useDocumentTitle("Portfolio d'apprentissage");

  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [viewMode, setViewMode] = useState('detailed');
  const [levelFilter, setLevelFilter] = useState('all');

  const hashId = location.hash ? location.hash.replace('#', '') : '';

  const activeCode = useMemo(() => {
    if (hashId) {
      const owner = competenciesData.find((c) =>
        c.criticalLearnings.some((ac) => ac.id === hashId)
      );
      if (owner) return owner.code;
    }
    const paramComp = searchParams.get('comp');
    return getCompetencyByCode(paramComp || 'C3').code;
  }, [hashId, searchParams]);

  const activeComp = useMemo(() => getCompetencyByCode(activeCode), [activeCode]);

  const ceTextMap = useMemo(() => {
    const map = {};
    for (const comp of competenciesData) {
      for (const ce of comp.essentialComponents) {
        map[ce.code] = ce.text;
      }
    }
    return map;
  }, []);

  const [openMap, setOpenMap] = useState(() => {
    const initial = {};
    if (hashId) initial[hashId] = true;
    else {
      const firstId = activeComp.criticalLearnings[0]?.id;
      if (firstId) initial[firstId] = true;
    }
    return initial;
  });

  const level2Group = useMemo(
    () => competenciesData.filter((c) => c.group === 'niveau2_racdv'),
    []
  );
  const majeuresGroup = useMemo(
    () => competenciesData.filter((c) => c.group === 'majeures_racdv'),
    []
  );

  useEffect(() => {
    if (!hashId) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(hashId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
    return () => clearTimeout(timer);
  }, [hashId]);

  const handleSelectComp = (code) => {
    setSearchParams({ comp: code }, { replace: true });
    const target = getCompetencyByCode(code);
    const firstId = target.criticalLearnings[0]?.id;
    setOpenMap(firstId ? { [firstId]: true } : {});
  };

  const handleJumpToAC = (compCode, acId) => {
    setViewMode('detailed');
    setLevelFilter('all');
    setSearchParams({ comp: compCode }, { replace: true });
    setOpenMap({ [acId]: true });
    setTimeout(() => {
      const el = document.getElementById(acId);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  const toggleAC = (id) => {
    setOpenMap((prev) => {
      const currentlyOpen = prev[id] !== undefined ? prev[id] : id === hashId;
      return { ...prev, [id]: !currentlyOpen };
    });
  };

  const isACOpen = (id) => (openMap[id] !== undefined ? openMap[id] : id === hashId);

  const visibleACs = useMemo(() => {
    if (levelFilter === 'all') return activeComp.criticalLearnings;
    return activeComp.criticalLearnings.filter((ac) => ac.level === levelFilter);
  }, [activeComp, levelFilter]);

  const allOpen = visibleACs.length > 0 && visibleACs.every((ac) => isACOpen(ac.id));

  const toggleAll = () => {
    const next = { ...openMap };
    for (const ac of visibleACs) {
      next[ac.id] = !allOpen;
    }
    setOpenMap(next);
  };

  const globalStats = useMemo(() => {
    const allACs = competenciesData.flatMap((c) => c.criticalLearnings);
    return {
      total: allACs.length,
      maitrise: allACs.filter((a) => a.level === 'maitrise').length,
      acquis: allACs.filter((a) => a.level === 'acquis').length,
      en_cours: allACs.filter((a) => a.level === 'en_cours').length,
    };
  }, []);

  const matrixRows = useMemo(() => {
    const rows = [];
    for (const comp of competenciesData) {
      for (const ac of comp.criticalLearnings) {
        if (levelFilter === 'all' || ac.level === levelFilter) {
          rows.push({ comp, ac });
        }
      }
    }
    return rows;
  }, [levelFilter]);

  const filterCount = (id) => {
    if (id === 'all') return globalStats.total;
    return globalStats[id] ?? 0;
  };

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 print:p-0 print:m-0 print:max-w-none flex flex-col gap-10 print:gap-0">
      {/* Interactive screen experience */}
      <div className="print:hidden flex flex-col gap-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4 border-l-2 border-accentPink pl-5 sm:pl-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
              BUT 2 Informatique · Parcours RACDV · Préparation S4
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-xs sm:text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Printer size={15} />
              Exporter en PDF (dossier complet)
            </button>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
            Portfolio d’apprentissage
          </h1>
          <p className="max-w-3xl text-inkSecondary text-sm sm:text-base leading-relaxed">
            Suivi des <strong>Composantes Essentielles (CE)</strong> et des{' '}
            <strong>Apprentissages Critiques (AC)</strong> de niveau 2 du BUT Informatique, en priorité sur les 3 compétences qui s’arrêtent au niveau 2 en RACDV (C3 Administrer, C4 Gérer, C5 Conduire). Pour chaque point, je renvoie vers mes projets et j’indique franchement ce qu’il me reste à travailler.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-full bg-bgElevated border border-borderSubtle text-inkSecondary">
              {globalStats.total} AC documentés
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accentGreen bg-accentGreen text-onAccentGreen font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
              {globalStats.maitrise} Maîtrisés
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accentGreen/60 text-accentGreen bg-bgBase">
              <span className="w-1.5 h-1.5 rounded-full border border-accentGreen" aria-hidden="true" />
              {globalStats.acquis} Acquis
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accentPink/60 text-accentPink bg-bgBase">
              <span className="w-1.5 h-1.5 rounded-full bg-accentPink/75" aria-hidden="true" />
              {globalStats.en_cours} En cours d’acquisition
            </span>
          </div>
        </motion.div>

        {/* Controls: View mode + Level filter */}
        <section
          className="surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          aria-label="Options d'affichage et filtres"
        >
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Mode de vue">
            <button
              type="button"
              aria-pressed={viewMode === 'detailed'}
              onClick={() => setViewMode('detailed')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                viewMode === 'detailed'
                  ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                  : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary'
              }`}
            >
              <LayoutList size={15} />
              Vue détaillée
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'matrix'}
              onClick={() => setViewMode('matrix')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                  : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary'
              }`}
            >
              <Table2 size={15} />
              Vue Matrice ({globalStats.total} AC × {projectsData.length} projets)
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filtrer par niveau d'acquisition"
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-inkMuted mr-1">
              Niveau :
            </span>
            {LEVEL_FILTERS.map((flt) => {
              const active = levelFilter === flt.id;
              return (
                <button
                  key={flt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLevelFilter(flt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    active
                      ? 'bg-inkPrimary text-bgBase border-inkPrimary font-semibold'
                      : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary hover:border-borderStrong'
                  }`}
                >
                  {flt.label}{' '}
                  <span className={active ? 'opacity-80' : 'text-inkMuted'}>
                    ({filterCount(flt.id)})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {viewMode === 'matrix' ? (
          <section className="surface-card p-5 sm:p-6 space-y-4" aria-label="Matrice des compétences et projets">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-inkPrimary">
                  Matrice AC × Projets
                </h2>
                <p className="text-sm text-inkSecondary mt-0.5">
                  Cliquez sur un AC pour ouvrir sa réflexion détaillée, ou sur un point vert pour consulter la fiche projet associée.
                </p>
              </div>
              <span className="font-mono text-xs text-inkMuted">
                {matrixRows.length} / {globalStats.total} AC affichés
              </span>
            </div>

            {matrixRows.length === 0 ? (
              <div className="p-8 text-center space-y-3 border border-borderSubtle rounded-xl bg-bgElevated/40">
                <p className="text-sm text-inkSecondary">
                  Aucun AC ne correspond au filtre sélectionné.
                </p>
                <button
                  type="button"
                  onClick={() => setLevelFilter('all')}
                  className="px-3.5 py-2 rounded-lg bg-inkPrimary text-bgBase text-xs font-semibold cursor-pointer"
                >
                  Réinitialiser le filtre
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-borderStrong text-[11px] font-mono uppercase tracking-wider text-inkMuted">
                      <th className="py-3 pr-4">Compétence & AC</th>
                      <th className="py-3 px-3">Niveau</th>
                      {projectsData.map((proj) => (
                        <th key={proj.slug} className="py-3 px-2 text-center font-normal">
                          <Link
                            to={`/projets/${proj.slug}`}
                            className="inline-block text-inkSecondary hover:text-accentPink transition-colors font-semibold normal-case tracking-normal"
                            title={proj.title}
                          >
                            {SHORT_PROJECT_LABELS[proj.slug] || proj.title}
                          </Link>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderSubtle text-sm">
                    {matrixRows.map(({ comp, ac }) => (
                      <tr key={ac.id} className="hover:bg-bgElevated/45 transition-colors">
                        <td className="py-3 pr-4 align-top">
                          <button
                            type="button"
                            onClick={() => handleJumpToAC(comp.code, ac.id)}
                            className="text-left group cursor-pointer space-y-1"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-1.5 py-0.5 rounded font-mono text-[10px] border ${
                                  comp.stopsAtLevel2
                                    ? 'border-accentGreen/45 text-accentGreen'
                                    : 'border-accentPink/45 text-accentPink'
                                }`}
                              >
                                {comp.code}
                              </span>
                              <span className="font-mono text-xs font-semibold text-inkPrimary group-hover:text-accentPink transition-colors">
                                {ac.code}
                              </span>
                              {ac.ceCodes?.map((ce) => (
                                <span
                                  key={ce}
                                  title={ceTextMap[ce] || ce}
                                  className="px-1.5 py-0.5 rounded bg-bgElevated border border-borderSubtle font-mono text-[10px] text-inkMuted"
                                >
                                  {ce}
                                </span>
                              ))}
                            </div>
                            <p className="text-xs sm:text-[13px] text-inkSecondary group-hover:text-inkPrimary transition-colors leading-snug max-w-md">
                              {ac.title}
                            </p>
                          </button>
                        </td>
                        <td className="py-3 px-3 align-middle">
                          <LevelBadge level={ac.level} compact />
                        </td>
                        {projectsData.map((proj) => {
                          const linked = ac.projectSlugs.includes(proj.slug);
                          return (
                            <td key={proj.slug} className="py-3 px-2 text-center align-middle">
                              {linked ? (
                                <Link
                                  to={`/projets/${proj.slug}`}
                                  aria-label={`${ac.id} illustré par ${proj.title}`}
                                  title={`Voir ${proj.title}`}
                                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-accentGreen/15 border border-accentGreen/50 text-accentGreen hover:bg-accentGreen hover:text-onAccentGreen transition-colors"
                                >
                                  <Check size={14} strokeWidth={2.5} />
                                </Link>
                              ) : (
                                <span className="text-inkMuted/35 font-mono text-xs" aria-hidden="true">
                                  ·
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="space-y-5" aria-label="Sélection des compétences">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="surface-card p-4 space-y-2.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-accentGreen flex items-center gap-1.5">
                    <Compass size={13} />
                    3 compétences évaluées au Niveau 2 (RACDV)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {level2Group.map((comp) => {
                      const active = comp.code === activeCode;
                      return (
                        <button
                          key={comp.code}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectComp(comp.code)}
                          className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                              : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary hover:border-borderStrong'
                          }`}
                        >
                          <span className="block font-mono text-[11px] opacity-80">{comp.code}</span>
                          <span className="block font-display font-bold text-sm">
                            {comp.shortTitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="surface-card p-4 space-y-2.5">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-accentPink flex items-center gap-1.5">
                    <Layers size={13} />
                    3 majeures RACDV (continuent au Niveau 3)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {majeuresGroup.map((comp) => {
                      const active = comp.code === activeCode;
                      return (
                        <button
                          key={comp.code}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectComp(comp.code)}
                          className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                              : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary hover:border-borderStrong'
                          }`}
                        >
                          <span className="block font-mono text-[11px] opacity-80">{comp.code}</span>
                          <span className="block font-display font-bold text-sm">
                            {comp.shortTitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            <AnimatePresence mode="wait">
              <motion.section
                key={activeComp.code}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <div className="surface-card p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-bgElevated border border-borderStrong font-mono text-xs font-semibold text-inkPrimary">
                          {activeComp.code}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] border ${
                            activeComp.stopsAtLevel2
                              ? 'border-accentGreen/40 text-accentGreen'
                              : 'border-accentPink/40 text-accentPink'
                          }`}
                        >
                          {activeComp.stopsAtLevel2 ? 'Fin au Niveau 2 (RACDV)' : 'Majeure RACDV (→ Niv. 3)'}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-inkPrimary">
                        {activeComp.fullTitle}
                      </h2>
                      <p className="text-sm text-inkSecondary">{activeComp.levelSubtitle}</p>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-borderSubtle space-y-3">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-inkMuted">
                      Composantes Essentielles (CE)
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {activeComp.essentialComponents.map((ce) => (
                        <li
                          key={ce.code}
                          className="p-3 rounded-xl bg-bgElevated/75 border border-borderSubtle text-sm text-inkSecondary leading-relaxed flex items-start gap-2.5"
                        >
                          <span className="font-mono text-xs text-accentGreen shrink-0 mt-0.5">
                            {ce.code}
                          </span>
                          <span>{ce.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-inkPrimary">
                      Apprentissages Critiques ({visibleACs.length}
                      {levelFilter !== 'all' ? ` / ${activeComp.criticalLearnings.length}` : ''})
                    </h3>
                    {visibleACs.length > 0 && (
                      <button
                        type="button"
                        onClick={toggleAll}
                        className="text-xs font-mono text-inkSecondary hover:text-inkPrimary px-3 py-1.5 rounded-lg border border-borderSubtle bg-bgElevated/70 transition-colors cursor-pointer"
                      >
                        {allOpen ? 'Tout replier' : 'Tout déplier'}
                      </button>
                    )}
                  </div>

                  {visibleACs.length === 0 ? (
                    <div className="surface-card p-7 text-center space-y-3">
                      <p className="text-sm text-inkSecondary">
                        Aucun AC de {activeComp.code} n’a le niveau sélectionné.
                      </p>
                      <button
                        type="button"
                        onClick={() => setLevelFilter('all')}
                        className="px-4 py-2 rounded-xl bg-inkPrimary text-bgBase text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                      >
                        Afficher tous les niveaux
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {visibleACs.map((ac) => {
                        const isOpen = isACOpen(ac.id);
                        const panelId = `${ac.id}-panel`;
                        const linkedProjects = ac.projectSlugs
                          .map((s) => getProjectBySlug(s))
                          .filter(Boolean);

                        return (
                          <div
                            key={ac.id}
                            id={ac.id}
                            className={`scroll-mt-24 surface-card overflow-hidden transition-colors ${
                              isOpen ? 'border-borderStrong' : ''
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleAC(ac.id)}
                              aria-expanded={isOpen}
                              aria-controls={panelId}
                              className="w-full p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 text-left cursor-pointer hover:bg-bgElevated/40 transition-colors"
                            >
                              <div className="space-y-1.5 flex-grow">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-semibold text-accentPink">
                                    {ac.code}
                                  </span>
                                  <LevelBadge level={ac.level} />
                                  {ac.ceCodes?.map((ceCode) => (
                                    <span
                                      key={ceCode}
                                      title={ceTextMap[ceCode] || ceCode}
                                      className="px-2 py-0.5 rounded-md bg-bgElevated border border-borderSubtle font-mono text-[10.5px] text-inkSecondary"
                                    >
                                      {ceCode}
                                    </span>
                                  ))}
                                </div>
                                <h4 className="font-display font-bold text-base sm:text-lg text-inkPrimary leading-snug">
                                  {ac.title}
                                </h4>
                              </div>
                              <ChevronDown
                                size={19}
                                className={`text-inkMuted shrink-0 mt-1 sm:mt-0 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180 text-inkPrimary' : ''
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div
                                id={panelId}
                                className="px-5 sm:px-6 pb-6 pt-1 space-y-5 border-t border-borderSubtle"
                              >
                                {ac.ceCodes?.length > 0 && (
                                  <div className="pt-4 flex flex-wrap gap-2">
                                    {ac.ceCodes.map((ceCode) => (
                                      <span
                                        key={ceCode}
                                        className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-lg bg-bgElevated/80 border border-borderSubtle text-xs text-inkSecondary"
                                      >
                                        <span className="font-mono text-[11px] text-accentGreen font-semibold">
                                          {ceCode}
                                        </span>
                                        <span>{ceTextMap[ceCode]}</span>
                                      </span>
                                    ))}
                                  </div>
                                )}

                                <div className="space-y-2 pt-1">
                                  <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                                    Mon retour & mes preuves
                                  </p>
                                  <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
                                    {ac.reflection}
                                  </p>
                                </div>

                                <div className="p-4 rounded-xl bg-bgElevated/75 border border-borderSubtle space-y-1">
                                  <p className="font-mono text-[11px] uppercase tracking-wider text-accentPink">
                                    Prochaine étape (S4 / Stage)
                                  </p>
                                  <p className="text-sm text-inkSecondary leading-relaxed">
                                    {ac.nextStep}
                                  </p>
                                </div>

                                {(linkedProjects.length > 0 || ac.externalLinks?.length > 0) && (
                                  <div className="space-y-2">
                                    <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                                      Projets & dépôts liés
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {linkedProjects.map((proj) => (
                                        <Link
                                          key={proj.slug}
                                          to={`/projets/${proj.slug}`}
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgBase border border-borderStrong text-xs sm:text-sm text-inkPrimary hover:border-accentGreen/60 transition-colors"
                                        >
                                          <span>{proj.title}</span>
                                          <ArrowUpRight size={13} className="text-accentGreen" />
                                        </Link>
                                      ))}
                                      {ac.externalLinks?.map((ext) => (
                                        <a
                                          key={ext.url + ext.label}
                                          href={ext.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgElevated border border-borderSubtle text-xs sm:text-sm text-inkSecondary hover:text-inkPrimary hover:border-accentPink/60 transition-colors"
                                        >
                                          <span>{ext.label}</span>
                                          <ExternalLink size={12} className="text-accentPink" />
                                        </a>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.section>
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Dedicated complete S4 printable PDF dossier */}
      <div className="hidden print:block bg-white text-zinc-900 px-[12mm] py-[10mm] space-y-6">
        <header className="border-b-2 border-zinc-900 pb-3 space-y-1.5">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="font-sans text-2xl font-bold text-zinc-950">
              Portfolio d’apprentissage - {profileData.identity.fullName}
            </h1>
            <span className="font-mono text-[10px] text-zinc-600">
              BUT 2 Informatique · RACDV · IUT Montpellier-Sète
            </span>
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">
            Dossier complet des 6 compétences de niveau 2 ({globalStats.total} Apprentissages Critiques :{' '}
            {globalStats.maitrise} Maîtrisés, {globalStats.acquis} Acquis, {globalStats.en_cours} En cours d’acquisition).
          </p>
        </header>

        {competenciesData.map((comp) => (
          <section key={comp.code} className="space-y-3 pt-2 border-t border-zinc-200 first:border-t-0">
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-sans text-base font-bold text-zinc-950">
                  {comp.code} - {comp.fullTitle}
                </h2>
                <span className="font-mono text-[9.5px] text-zinc-600 shrink-0">
                  {comp.stopsAtLevel2 ? 'Fin au Niveau 2 (RACDV)' : 'Majeure RACDV (→ Niv. 3)'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-600">{comp.levelSubtitle}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[10px] text-zinc-700">
                {comp.essentialComponents.map((ce) => (
                  <span key={ce.code}>
                    <strong className="font-mono text-[#277e16]">{ce.code}</strong> {ce.text}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {comp.criticalLearnings.map((ac) => {
                const linkedProjects = ac.projectSlugs
                  .map((s) => getProjectBySlug(s))
                  .filter(Boolean);

                return (
                  <div
                    key={ac.id}
                    className="p-3 rounded-lg border border-zinc-200 space-y-1.5 break-inside-avoid"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold text-[#c43384]">
                            {comp.code} · {ac.code}
                          </span>
                          <PrintLevelTag level={ac.level} />
                          {ac.ceCodes?.map((ce) => (
                            <span
                              key={ce}
                              className="px-1.5 py-0.5 rounded bg-zinc-100 font-mono text-[9px] text-zinc-700"
                            >
                              {ce}
                            </span>
                          ))}
                        </div>
                        <h3 className="font-sans text-[12px] font-semibold text-zinc-950">
                          {ac.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-[10.8px] text-zinc-700 leading-[1.4]">
                      {ac.reflection}
                    </p>
                    <p className="text-[10.2px] text-zinc-600 leading-[1.35]">
                      <strong className="text-zinc-900">Prochaine étape :</strong> {ac.nextStep}
                    </p>
                    {(linkedProjects.length > 0 || ac.externalLinks?.length > 0) && (
                      <p className="text-[9.8px] font-mono text-zinc-600">
                        Preuves :{' '}
                        {[
                          ...linkedProjects.map((p) => p.title),
                          ...(ac.externalLinks?.map((e) => e.label) || []),
                        ].join(' · ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
