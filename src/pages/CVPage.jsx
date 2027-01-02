import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Phone, PhoneOff, Printer, Sparkles } from 'lucide-react';
import { profileData } from '../data/profile';
import { cvConfigs } from '../features/cv-studio/cvConfigs';
import CVDocument from '../features/cv-studio/CVDocument';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { trackEvent } from '../utils/analytics';

const ALL_PROJECTS = Object.values(profileData.projects);
const MAX_PROJECTS = 3;

export default function CVPage() {
  useDocumentTitle('CV Studio');

  const [activeId, setActiveId] = useState(cvConfigs[0].id);
  const activeConfig = cvConfigs.find((c) => c.id === activeId) || cvConfigs[0];

  const [selectedProjectIds, setSelectedProjectIds] = useState(
    () => cvConfigs[0].selectedProjectIds
  );
  const [showPhone, setShowPhone] = useState(true);

  const handleSelectConfig = (cfg) => {
    setActiveId(cfg.id);
    setSelectedProjectIds(cfg.selectedProjectIds);
  };

  const toggleProject = (projectId) => {
    setSelectedProjectIds((prev) => {
      if (prev.includes(projectId)) {
        if (prev.length <= 1) return prev;
        return prev.filter((id) => id !== projectId);
      }
      if (prev.length >= MAX_PROJECTS) return prev;
      return [...prev, projectId];
    });
  };

  useEffect(() => {
    let savedTitle = document.title;

    const handleBeforePrint = () => {
      savedTitle = document.title;
      document.title = activeConfig.filePrefix;
    };

    const handleAfterPrint = () => {
      document.title = savedTitle;
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [activeConfig.filePrefix]);

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 print:p-0 print:m-0 print:max-w-none flex flex-col gap-8 print:gap-0">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="print:hidden space-y-6"
      >
        <div className="space-y-3 border-l-2 border-accentGreen pl-5 sm:pl-6">
          <p className="font-mono text-xs uppercase tracking-widest text-accentGreen flex items-center gap-1.5">
            <Sparkles size={13} />
            CV Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
            Curriculum Vitae
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-inkSecondary leading-relaxed">
            Ce CV est généré directement depuis les données du site. Choisissez la variante qui correspond au poste, ajustez les 3 projets affichés si besoin, puis exportez-le en PDF A4.
          </p>
        </div>

        <div className="surface-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Variantes du CV">
              {cvConfigs.map((cfg) => {
                const active = cfg.id === activeId;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectConfig(cfg)}
                    className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                        : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={showPhone}
                onClick={() => setShowPhone((v) => !v)}
                className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  showPhone
                    ? 'bg-bgElevated border-borderStrong text-inkPrimary'
                    : 'bg-bgBase border-borderSubtle text-inkMuted hover:text-inkPrimary'
                }`}
              >
                {showPhone ? <Phone size={15} className="text-accentGreen" /> : <PhoneOff size={15} />}
                {showPhone ? 'Téléphone visible' : 'Téléphone masqué'}
              </button>

              <button
                type="button"
                onClick={() => {
                  trackEvent('cv_print', '/cv');
                  window.print();
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Printer size={16} />
                Exporter en PDF (A4)
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-borderSubtle space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                Projets affichés sur la page
              </p>
              <span className="font-mono text-xs text-inkSecondary">
                {selectedProjectIds.length} / {MAX_PROJECTS} sélectionnés
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {ALL_PROJECTS.map((project) => {
                const checked = selectedProjectIds.includes(project.id);
                const disabled = !checked && selectedProjectIds.length >= MAX_PROJECTS;
                return (
                  <label
                    key={project.id}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs sm:text-sm transition-colors ${
                      checked
                        ? 'bg-bgElevated border-accentGreen/60 text-inkPrimary cursor-pointer'
                        : disabled
                          ? 'bg-bgBase/40 border-borderSubtle text-inkMuted opacity-55 cursor-not-allowed'
                          : 'bg-bgBase border-borderSubtle text-inkSecondary hover:text-inkPrimary hover:border-borderStrong cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleProject(project.id)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded flex items-center justify-center border ${
                        checked
                          ? 'bg-accentGreen border-accentGreen text-onAccentGreen'
                          : 'border-borderStrong bg-bgBase'
                      }`}
                    >
                      {checked && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span>{project.title.split(' - ')[0]}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="w-full overflow-x-auto pb-4 print:overflow-visible print:pb-0">
        <p className="sm:hidden print:hidden text-xs font-mono text-inkMuted mb-2">
          Faites défiler horizontalement pour prévisualiser la feuille A4 (l’export PDF garde la mise en page 2 colonnes).
        </p>
        <div className="min-w-[680px] sm:min-w-0 print:min-w-0">
          <CVDocument
            profile={profileData}
            config={activeConfig}
            selectedProjectIds={selectedProjectIds}
            showPhone={showPhone}
          />
        </div>
      </div>
    </div>
  );
}
