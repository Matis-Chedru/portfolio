import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Printer, Sparkles } from 'lucide-react';
import { profileData } from '../data/profile';
import { cvConfigs } from '../features/cv-studio/cvConfigs';
import CVDocument from '../features/cv-studio/CVDocument';

export default function CVPage() {
  const [activeId, setActiveId] = useState(cvConfigs[0].id);
  const activeConfig = cvConfigs.find((c) => c.id === activeId) || cvConfigs[0];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = activeConfig.filePrefix;
    return () => {
      document.title = previousTitle;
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
            CV Studio (React)
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
            Curriculum Vitae
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-inkSecondary leading-relaxed">
            Ce CV est généré directement depuis les données du site. Choisissez la variante qui correspond au poste, puis exportez-le en PDF A4 avec l’impression du navigateur.
          </p>
        </div>

        <div className="surface-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {cvConfigs.map((cfg) => {
              const active = cfg.id === activeId;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  onClick={() => setActiveId(cfg.id)}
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

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-accentGreen text-[#0d140b] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Printer size={16} />
            Exporter en PDF (A4)
          </button>
        </div>
      </motion.div>

      <div className="w-full overflow-x-auto pb-4 print:overflow-visible print:pb-0">
        <CVDocument profile={profileData} config={activeConfig} />
      </div>
    </div>
  );
}
