import { Link } from 'react-router-dom';
import { ArrowUpRight, Users } from 'lucide-react';

export default function ProjectCard({ project, compact = false }) {
  const categoryColor =
    project.category === 'Académique'
      ? 'text-accentGreen border-accentGreen/35 bg-bgElevated/90'
      : project.category === 'Hackathon'
        ? 'text-accentPink border-accentPink/35 bg-bgElevated/90'
        : 'text-inkPrimary border-borderStrong bg-bgElevated/90';

  const uniqueComps = Array.from(new Set(project.competenceRefs.map((r) => r.comp)));
  const cardImage = project.coverImage?.startsWith('/projects/')
    ? project.coverImage.replace('/projects/', '/projects/thumbs/')
    : project.coverImage;

  return (
    <Link
      to={`/projets/${project.slug}`}
      className="surface-card p-6 sm:p-7 flex flex-col h-full group relative overflow-hidden hover:-translate-y-1 hover:border-accentPink/55"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: 'linear-gradient(90deg, var(--accent-green), var(--accent-pink))',
        }}
      />

      {project.coverImage && (
        <div
          className={`mb-4 overflow-hidden rounded-xl border border-borderSubtle aspect-[16/9] ${
            project.coverImage.endsWith('.png') ? 'bg-[#f4f4f2] p-2' : 'bg-bgElevated'
          }`}
        >
          <img
            src={cardImage}
            alt={`Aperçu du projet ${project.title}`}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
            className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.02] ${
              project.coverImage.endsWith('.png') ? 'object-contain' : 'object-cover'
            }`}
          />
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-mono ${categoryColor}`}>
            {project.category}
          </span>
          <span className="font-mono text-xs text-inkMuted">{project.period}</span>
        </div>
        <ArrowUpRight
          size={18}
          className="text-inkMuted shrink-0 group-hover:text-accentPink group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
        />
      </div>

      <h3 className="font-display text-xl sm:text-2xl font-bold text-inkPrimary group-hover:text-accentPink transition-colors leading-snug">
        {project.title}
      </h3>
      <p className="text-xs font-mono text-inkMuted mt-1 mb-3">{project.contextBadge}</p>

      <p className="text-sm text-inkSecondary leading-relaxed flex-grow mb-5">
        {project.summary}
      </p>

      <div className="space-y-3 mt-auto pt-4 border-t border-borderSubtle">
        {!compact && (
          <div className="flex items-center justify-between gap-2 text-xs text-inkMuted">
            <span className="inline-flex items-center gap-1.5">
              <Users size={13} />
              {project.team}
            </span>
            {uniqueComps.length > 0 && (
              <div className="flex items-center gap-1">
                {uniqueComps.map((comp) => (
                  <span
                    key={comp}
                    className="px-1.5 py-0.5 rounded font-mono text-[10px] border border-borderSubtle bg-bgElevated text-inkSecondary"
                  >
                    {comp}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {project.stack.slice(0, compact ? 4 : 6).map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 rounded-md bg-bgElevated border border-borderSubtle text-[11px] font-mono text-inkSecondary"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
