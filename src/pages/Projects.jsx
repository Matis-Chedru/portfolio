import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Wrench } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import { otherProjects, projectsData } from '../data/projects';
import useDocumentTitle from '../hooks/useDocumentTitle';

const CATEGORIES = ['Tous', 'Académique', 'Hackathon', 'Personnel'];

export default function Projects() {
  useDocumentTitle('Projets');
  const [activeCategory, setActiveCategory] = useState('Tous');

  const counts = useMemo(() => {
    const map = { Tous: projectsData.length };
    for (const cat of CATEGORIES.slice(1)) {
      map[cat] = projectsData.filter((p) => p.category === cat).length;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'Tous') return projectsData;
    return projectsData.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 flex flex-col gap-14">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4 border-l-2 border-accentGreen pl-5 sm:pl-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-accentGreen">
          Réalisations
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
          Projets
        </h1>
        <p className="max-w-2xl text-inkSecondary text-sm sm:text-base leading-relaxed">
          Je suis en train de refaire les fiches de mes projets de cours avec de vraies captures. En attendant, voici le détail de ce portfolio auto-hébergé, plus quelques outils et scripts faits à côté.
        </p>
      </motion.div>

      {projectsData.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les projets par catégorie">
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-inkPrimary text-bgBase border-inkPrimary'
                    : 'surface-card text-inkSecondary hover:text-inkPrimary hover:border-borderStrong'
                }`}
              >
                {category}{' '}
                <span className={`font-mono text-xs ml-1 ${active ? 'opacity-80' : 'text-inkMuted'}`}>
                  ({counts[category]})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {filtered.length > 0 ? (
        <div
          className={
            filtered.length === 1
              ? 'grid grid-cols-1 max-w-3xl'
              : 'grid grid-cols-1 md:grid-cols-2 gap-6'
          }
        >
          {filtered.map((project, index) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="surface-card p-8 text-center space-y-3">
          <p className="text-inkSecondary text-sm">
            Aucun projet dans cette catégorie pour le moment.
          </p>
          <button
            type="button"
            onClick={() => setActiveCategory('Tous')}
            className="px-4 py-2 rounded-xl bg-inkPrimary text-bgBase text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity"
          >
            Afficher tous les projets
          </button>
        </div>
      )}

      <section className="pt-8 border-t border-borderSubtle space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-inkPrimary flex items-center gap-2.5">
            <Wrench size={22} className="text-accentPink" />
            Outils & autres réalisations
          </h2>
          <p className="text-sm text-inkSecondary">
            Quelques scripts, ébauches et projets faits avant l’IUT.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {otherProjects.map((item) => (
            <div key={item.title} className="surface-card p-6 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                    {item.category}
                  </span>
                  <h3 className="font-display text-lg font-bold text-inkPrimary mt-0.5">
                    {item.title}
                  </h3>
                </div>
                {item.github && (
                  <a
                    href={item.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Voir ${item.title} sur GitHub`}
                    className="p-1.5 rounded-lg border border-borderSubtle bg-bgElevated text-inkSecondary hover:text-inkPrimary transition-colors"
                  >
                    <ExternalLink size={15} />
                  </a>
                )}
              </div>

              <p className="text-sm text-inkSecondary leading-relaxed flex-grow">
                {item.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-md bg-bgElevated border border-borderSubtle font-mono text-[11px] text-inkSecondary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {item.internalLink && (
                  <Link
                    to={item.internalLink}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accentGreen hover:underline"
                  >
                    Ouvrir <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
