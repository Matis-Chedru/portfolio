import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  Compass,
  Layers,
} from 'lucide-react';
import { competenciesData, getCompetencyByCode, levelMeta } from '../data/learningPortfolio';
import { getProjectBySlug } from '../data/projects';

function LevelBadge({ level }) {
  const meta = levelMeta[level] || levelMeta.acquis;
  const styles =
    meta.tone === 'green'
      ? 'border-accentGreen/45 text-accentGreen bg-bgBase'
      : meta.tone === 'greenSoft'
        ? 'border-accentGreen/30 text-accentGreen bg-bgElevated'
        : 'border-accentPink/45 text-accentPink bg-bgBase';

  return (
    <span className={`px-2.5 py-0.5 rounded-full border font-mono text-[11px] shrink-0 ${styles}`}>
      {meta.short}
    </span>
  );
}

export default function LearningPortfolio() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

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

  const toggleAC = (id) => {
    setOpenMap((prev) => {
      const currentlyOpen = prev[id] !== undefined ? prev[id] : id === hashId;
      return { ...prev, [id]: !currentlyOpen };
    });
  };

  const isACOpen = (id) => (openMap[id] !== undefined ? openMap[id] : id === hashId);

  const allOpen = activeComp.criticalLearnings.every((ac) => isACOpen(ac.id));

  const toggleAll = () => {
    const next = {};
    for (const ac of activeComp.criticalLearnings) {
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

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 flex flex-col gap-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4 border-l-2 border-accentPink pl-5 sm:pl-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
          BUT 2 Informatique · Parcours RACDV · Préparation S4
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
          Portfolio d’apprentissage
        </h1>
        <p className="max-w-3xl text-inkSecondary text-sm sm:text-base leading-relaxed">
          Suivi des <strong>Composantes Essentielles (CE)</strong> et des{' '}
          <strong>Apprentissages Critiques (AC)</strong> de niveau 2 du BUT Informatique, en priorité sur les 3 compétences qui s’arrêtent au niveau 2 en RACDV (C3 Administrer, C4 Gérer, C5 Conduire). Pour chaque point, je renvoie vers mes projets et j’indique franchement ce qu’il me reste à travailler.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-mono">
          <span className="px-3 py-1 rounded-full bg-bgElevated border border-borderSubtle text-inkSecondary">
            {globalStats.total} AC documentés
          </span>
          <span className="px-3 py-1 rounded-full border border-accentGreen/45 text-accentGreen bg-bgBase">
            {globalStats.maitrise} Maîtrisés
          </span>
          <span className="px-3 py-1 rounded-full border border-accentGreen/30 text-accentGreen bg-bgElevated">
            {globalStats.acquis} Acquis
          </span>
          <span className="px-3 py-1 rounded-full border border-accentPink/45 text-accentPink bg-bgBase">
            {globalStats.en_cours} En cours d’acquisition
          </span>
        </div>
      </motion.div>

      <section className="space-y-5" aria-label="Sélection des compétences">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="surface-card p-4 space-y-2.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-accentGreen flex items-center gap-1.5">
              <Compass size={13} />
              3 compétences évaluées au Niveau 2 (RACDV)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {level2Group.map((comp) => {
                const active = comp.code === activeCode;
                return (
                  <button
                    key={comp.code}
                    type="button"
                    onClick={() => handleSelectComp(comp.code)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                        : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary hover:border-borderStrong'
                    }`}
                  >
                    <span className="block font-mono text-[11px] opacity-80">{comp.code}</span>
                    <span className="block font-display font-bold text-sm truncate">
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
            <div className="grid grid-cols-3 gap-2">
              {majeuresGroup.map((comp) => {
                const active = comp.code === activeCode;
                return (
                  <button
                    key={comp.code}
                    type="button"
                    onClick={() => handleSelectComp(comp.code)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                        : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary hover:border-borderStrong'
                    }`}
                  >
                    <span className="block font-mono text-[11px] opacity-80">{comp.code}</span>
                    <span className="block font-display font-bold text-sm truncate">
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
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-inkPrimary">
                Apprentissages Critiques ({activeComp.criticalLearnings.length})
              </h3>
              <button
                type="button"
                onClick={toggleAll}
                className="text-xs font-mono text-inkSecondary hover:text-inkPrimary px-3 py-1.5 rounded-lg border border-borderSubtle bg-bgElevated/70 transition-colors cursor-pointer"
              >
                {allOpen ? 'Tout replier' : 'Tout déplier'}
              </button>
            </div>

            <div className="space-y-3">
              {activeComp.criticalLearnings.map((ac) => {
                const isOpen = isACOpen(ac.id);
                const linkedProjects = ac.projectSlugs
                  .map((s) => getProjectBySlug(s))
                  .filter(Boolean);

                return (
                  <div
                    key={ac.id}
                    id={ac.id}
                    className={`surface-card overflow-hidden transition-colors ${
                      isOpen ? 'border-borderStrong' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAC(ac.id)}
                      aria-expanded={isOpen}
                      className="w-full p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 text-left cursor-pointer hover:bg-bgElevated/40 transition-colors"
                    >
                      <div className="space-y-1.5 flex-grow">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-accentPink">
                            {ac.code}
                          </span>
                          <LevelBadge level={ac.level} />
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
                      <div className="px-5 sm:px-6 pb-6 pt-1 space-y-5 border-t border-borderSubtle">
                        <div className="space-y-2 pt-4">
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

                        {linkedProjects.length > 0 && (
                          <div className="space-y-2">
                            <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                              Projets liés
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
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
