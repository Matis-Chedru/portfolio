import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Layers,
  Play,
  UserCheck,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { GithubIcon } from '../components/BrandIcons';
import { getProjectBySlug, projectsData } from '../data/projects';
import useDocumentTitle from '../hooks/useDocumentTitle';

function CopyCodeButton({ text, label = 'Copier' }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-borderSubtle bg-bgElevated text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors cursor-pointer"
      aria-label={copied ? 'Code copié' : `${label} le code`}
    >
      {copied ? (
        <>
          <Check size={13} className="text-accentGreen" />
          <span className="text-accentGreen">Copié</span>
        </>
      ) : (
        <>
          <Copy size={13} />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

function ArchitectureProof({ items }) {
  const [activeIdx, setActiveIdx] = useState(null);
  const hasInteractive = items.some((item) => item.more || item.code);
  const activeItem = activeIdx !== null ? items[activeIdx] : null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item, idx) => {
          const clickable = Boolean(item.more || item.code);
          const isSelected = activeIdx === idx;

          if (!clickable) {
            return (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-bgElevated/85 border border-borderSubtle space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-bgBase border border-borderSubtle text-accentGreen">
                    0{idx + 1}
                  </span>
                  <p className="font-semibold text-sm text-inkPrimary">{item.label}</p>
                </div>
                <p className="text-xs text-inkSecondary leading-relaxed">{item.detail}</p>
              </div>
            );
          }

          return (
            <button
              key={idx}
              type="button"
              aria-expanded={isSelected}
              onClick={() => setActiveIdx((prev) => (prev === idx ? null : idx))}
              className={`p-3.5 rounded-xl border text-left space-y-1 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-bgElevated border-accentGreen shadow-sm'
                  : 'bg-bgElevated/85 border-borderSubtle hover:border-borderStrong'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded border shrink-0 ${
                      isSelected
                        ? 'bg-accentGreen text-onAccentGreen border-accentGreen'
                        : 'bg-bgBase border-borderSubtle text-accentGreen'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <p className="font-semibold text-sm text-inkPrimary truncate">{item.label}</p>
                </div>
                <ChevronDown
                  size={15}
                  className={`text-inkMuted shrink-0 transition-transform duration-200 ${
                    isSelected ? 'rotate-180 text-accentGreen' : ''
                  }`}
                />
              </div>
              <p className="text-xs text-inkSecondary leading-relaxed">{item.detail}</p>
            </button>
          );
        })}
      </div>

      {hasInteractive && activeItem && (
        <div className="p-4 sm:p-5 rounded-xl bg-bgBase border border-accentGreen/45 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accentGreen">
                Détail technique · 0{activeIdx + 1}
              </p>
              <h4 className="font-display font-bold text-base text-inkPrimary">
                {activeItem.label}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label="Fermer le détail"
              className="p-1 rounded-lg text-inkMuted hover:text-inkPrimary hover:bg-bgElevated transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
          {activeItem.more && (
            <p className="text-sm text-inkSecondary leading-relaxed">{activeItem.more}</p>
          )}
          {activeItem.code && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <CopyCodeButton text={activeItem.code} />
              </div>
              <pre className="p-3.5 rounded-lg bg-bgElevated border border-borderSubtle overflow-x-auto text-xs font-mono leading-relaxed text-inkPrimary">
                <code>{activeItem.code}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DiffProof({ proof }) {
  const [view, setView] = useState('split');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center p-1 rounded-xl bg-bgElevated border border-borderSubtle"
          role="group"
          aria-label="Mode d'affichage de la comparaison"
        >
          {[
            { id: 'before', label: 'Avant' },
            { id: 'after', label: 'Après' },
            { id: 'split', label: 'Côte à côte', desktopOnly: true },
          ].map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setView(tab.id)}
                className={`${tab.desktopOnly ? 'hidden md:inline-flex' : 'inline-flex'} items-center px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                  active
                    ? 'bg-inkPrimary text-bgBase font-semibold'
                    : 'text-inkSecondary hover:text-inkPrimary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <CopyCodeButton
          text={view === 'before' ? proof.before : proof.after}
          label={view === 'before' ? 'Copier Avant' : 'Copier Après'}
        />
      </div>

      {view === 'split' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-accentPink/35 bg-bgBase overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 border-b border-borderSubtle bg-bgElevated/70 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-accentPink">
                {proof.beforeLabel || 'Avant'}
              </span>
            </div>
            <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-inkPrimary flex-grow">
              <code>{proof.before}</code>
            </pre>
          </div>

          <div className="rounded-xl border border-accentGreen/40 bg-bgBase overflow-hidden flex flex-col">
            <div className="px-3.5 py-2 border-b border-borderSubtle bg-bgElevated/70 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-accentGreen">
                {proof.afterLabel || 'Après'}
              </span>
            </div>
            <pre className="p-4 overflow-x-auto text-xs font-mono leading-relaxed text-inkPrimary flex-grow">
              <code>{proof.after}</code>
            </pre>
          </div>
        </div>
      ) : (
        <div
          className={`rounded-xl border bg-bgBase overflow-hidden ${
            view === 'before' ? 'border-accentPink/35' : 'border-accentGreen/40'
          }`}
        >
          <div className="px-3.5 py-2 border-b border-borderSubtle bg-bgElevated/70">
            <span
              className={`font-mono text-[11px] font-semibold ${
                view === 'before' ? 'text-accentPink' : 'text-accentGreen'
              }`}
            >
              {view === 'before' ? proof.beforeLabel || 'Avant' : proof.afterLabel || 'Après'}
            </span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] font-mono leading-relaxed text-inkPrimary">
            <code>{view === 'before' ? proof.before : proof.after}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

function ProofArtifact({ proof, onZoomImage }) {
  return (
    <div className="surface-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-inkPrimary">{proof.title}</h3>
          <p className="text-sm text-inkSecondary leading-relaxed">{proof.caption}</p>
        </div>
        {proof.type === 'code' && proof.snippet && (
          <CopyCodeButton text={proof.snippet} />
        )}
      </div>

      {proof.image ? (
        <figure className="space-y-2">
          <button
            type="button"
            onClick={() => onZoomImage({ src: proof.image, title: proof.title, caption: proof.caption })}
            className="w-full block overflow-hidden rounded-xl border border-borderSubtle bg-[#f4f4f2] group relative cursor-zoom-in text-left"
            aria-label={`Agrandir ${proof.title}`}
          >
            <img
              src={proof.image}
              alt={proof.title}
              loading="lazy"
              decoding="async"
              className="w-full h-auto max-h-[460px] object-contain mx-auto p-2 transition-transform duration-300 group-hover:scale-[1.01]"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgBase/90 text-inkPrimary border border-borderStrong text-xs font-mono shadow-sm">
              <ZoomIn size={14} className="text-accentGreen" />
              Agrandir
            </span>
          </button>
        </figure>
      ) : proof.type === 'diff' ? (
        <DiffProof proof={proof} />
      ) : proof.type === 'architecture' ? (
        <ArchitectureProof items={proof.items} />
      ) : proof.type === 'code' ? (
        <pre className="p-4 rounded-xl bg-bgBase border border-borderSubtle overflow-x-auto text-xs sm:text-[13px] font-mono leading-relaxed text-inkPrimary">
          <code>{proof.snippet}</code>
        </pre>
      ) : proof.type === 'metrics' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {proof.stats.map((stat, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-bgElevated/80 border border-borderSubtle text-center"
            >
              <p className="font-display text-2xl sm:text-3xl font-bold text-accentPink">
                {stat.value}
              </p>
              <p className="text-xs text-inkSecondary mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);
  const [lightboxImage, setLightboxImage] = useState(null);

  useDocumentTitle(project ? project.title : 'Projet introuvable');

  useEffect(() => {
    if (!lightboxImage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxImage]);

  if (!project) {
    return (
      <div className="w-full max-w-4xl pt-36 pb-24 text-center space-y-6">
        <h1 className="font-display text-4xl font-bold text-inkPrimary">
          Projet introuvable
        </h1>
        <p className="text-inkSecondary">
          La fiche demandée n’existe pas ou a été déplacée.
        </p>
        <Link
          to="/projets"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-inkPrimary text-bgBase font-semibold text-sm"
        >
          <ArrowLeft size={16} /> Retour aux projets
        </Link>
      </div>
    );
  }

  const currentIndex = projectsData.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIndex > 0 ? projectsData[currentIndex - 1] : null;
  const nextProject =
    currentIndex < projectsData.length - 1 ? projectsData[currentIndex + 1] : null;

  return (
    <article className="w-full max-w-5xl pt-28 md:pt-32 pb-24 flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Fil d’Ariane" className="text-xs sm:text-sm text-inkMuted flex items-center gap-2">
          <Link to="/" className="hover:text-inkPrimary transition-colors">Accueil</Link>
          <span>/</span>
          <Link to="/projets" className="hover:text-inkPrimary transition-colors">Projets</Link>
          <span>/</span>
          <span className="text-inkPrimary font-medium">{project.title}</span>
        </nav>

        <Link
          to="/projets"
          className="inline-flex items-center gap-1.5 text-sm text-inkSecondary hover:text-inkPrimary transition-colors"
        >
          <ArrowLeft size={15} /> Tous les projets
        </Link>
      </div>

      <motion.header
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="surface-card p-7 sm:p-9 space-y-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full border border-accentGreen/40 bg-bgElevated font-mono text-xs text-accentGreen">
            {project.category}
          </span>
          <span className="px-3 py-1 rounded-full border border-borderSubtle bg-bgElevated font-mono text-xs text-inkSecondary">
            {project.contextBadge}
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-inkPrimary leading-tight">
            {project.title}
          </h1>
          <p className="text-base sm:text-lg text-inkSecondary leading-relaxed max-w-3xl">
            {project.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-borderSubtle text-sm">
          <div className="flex items-start gap-2.5">
            <Calendar size={16} className="text-accentPink mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono uppercase text-inkMuted">Période</p>
              <p className="text-inkPrimary font-medium">{project.period}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock size={16} className="text-accentGreen mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono uppercase text-inkMuted">Durée</p>
              <p className="text-inkPrimary font-medium">{project.duration}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Users size={16} className="text-accentPink mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono uppercase text-inkMuted">Équipe</p>
              <p className="text-inkPrimary font-medium">{project.team}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UserCheck size={16} className="text-accentGreen mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] font-mono uppercase text-inkMuted">Commanditaire</p>
              <p className="text-inkPrimary font-medium">{project.client}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-borderSubtle">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md bg-bgElevated border border-borderSubtle font-mono text-xs text-inkSecondary"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.links.play && (
              <Link
                to={project.links.play}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <Play size={15} /> Jouer
              </Link>
            )}
            {project.links.github && (
              <a
                href={project.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-inkPrimary text-bgBase font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <GithubIcon size={15} /> Code source <ExternalLink size={13} />
              </a>
            )}
            {project.links.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-borderStrong bg-bgElevated text-inkPrimary font-semibold text-sm hover:border-accentPink transition-colors"
              >
                Voir en ligne <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>

        {project.links.note && (
          <p className="text-xs font-mono text-inkMuted">{project.links.note}</p>
        )}
      </motion.header>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 surface-card p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-2xl font-bold text-inkPrimary">Contexte</h2>
          <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
            {project.context}
          </p>
        </div>

        <div className="lg:col-span-5 surface-card p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-2xl font-bold text-inkPrimary">Objectifs</h2>
          <ul className="space-y-2.5 text-sm text-inkSecondary leading-relaxed">
            {project.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-accentGreen mt-0.5 shrink-0" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="surface-card p-6 sm:p-8 space-y-5 border-l-4 border-l-accentPink">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-inkPrimary">
            Ma contribution personnelle
          </h2>
          {project.contributionShare && (
            <span className="font-mono text-xs text-accentPink">
              {project.contributionShare}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {project.personalContribution.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-bgElevated/75 border border-borderSubtle space-y-1.5"
            >
              <h3 className="font-display font-bold text-base text-inkPrimary">
                {item.title}
              </h3>
              <p className="text-sm text-inkSecondary leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {project.technicalHighlights?.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-inkPrimary flex items-center gap-2.5">
            <Layers size={20} className="text-accentGreen" />
            Choix techniques & méthode
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {project.technicalHighlights.map((hl, idx) => (
              <div key={idx} className="surface-card p-5 space-y-1.5">
                <h3 className="font-display font-bold text-base text-inkPrimary">
                  {hl.title}
                </h3>
                <p className="text-sm text-inkSecondary leading-relaxed">{hl.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {project.proofs?.length > 0 && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-inkPrimary">
              Preuves & traces commentées
            </h2>
            <p className="text-sm text-inkSecondary">
              Architecture, extraits de config et chiffres clés.
            </p>
          </div>
          <div className="space-y-4">
            {project.proofs.map((proof, idx) => (
              <ProofArtifact key={idx} proof={proof} onZoomImage={setLightboxImage} />
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-xl font-bold text-inkPrimary">
            Apports techniques
          </h2>
          <ul className="space-y-2.5 text-sm text-inkSecondary leading-relaxed list-disc pl-5">
            {project.learnings.technical.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="surface-card p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-xl font-bold text-inkPrimary">
            Apports humains & méthode
          </h2>
          <ul className="space-y-2.5 text-sm text-inkSecondary leading-relaxed list-disc pl-5">
            {project.learnings.human.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {project.competenceRefs?.length > 0 && (
        <section className="surface-card p-6 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-inkPrimary flex items-center gap-2">
              <BookOpen size={19} className="text-accentPink" />
              Compétences & AC mobilisés
            </h2>
            <Link
              to="/portfolio-apprentissage"
              className="text-xs font-mono text-inkMuted hover:text-inkPrimary transition-colors"
            >
              Ouvrir le portfolio d’apprentissage →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {project.competenceRefs.map((ref) => (
              <Link
                key={`${ref.comp}-${ref.acId}`}
                to={`/portfolio-apprentissage?comp=${ref.comp}#${ref.acId}`}
                className="px-3 py-1.5 rounded-lg bg-bgElevated border border-borderSubtle text-xs sm:text-sm text-inkPrimary hover:border-accentGreen/60 transition-colors"
              >
                {ref.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {(prevProject || nextProject) && (
        <nav aria-label="Navigation entre projets" className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-borderSubtle">
          {prevProject ? (
            <Link
              to={`/projets/${prevProject.slug}`}
              className="surface-card p-5 flex items-center gap-3 hover:border-borderStrong transition-colors"
            >
              <ArrowLeft size={18} className="text-inkMuted shrink-0" />
              <div>
                <p className="text-[11px] font-mono uppercase text-inkMuted">Précédent</p>
                <p className="font-display font-bold text-inkPrimary">{prevProject.title}</p>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              to={`/projets/${nextProject.slug}`}
              className="surface-card p-5 flex items-center justify-end gap-3 text-right hover:border-borderStrong transition-colors"
            >
              <div>
                <p className="text-[11px] font-mono uppercase text-inkMuted">Suivant</p>
                <p className="font-display font-bold text-inkPrimary">{nextProject.title}</p>
              </div>
              <ArrowRight size={18} className="text-inkMuted shrink-0" />
            </Link>
          )}
        </nav>
      )}

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.title}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full max-h-[92vh] bg-bgSurface border border-borderStrong rounded-2xl overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-borderSubtle flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-display font-bold text-base text-inkPrimary truncate">
                  {lightboxImage.title}
                </p>
                {lightboxImage.caption && (
                  <p className="text-xs text-inkSecondary truncate">{lightboxImage.caption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Fermer l'aperçu"
                className="p-2 rounded-lg bg-bgElevated border border-borderSubtle text-inkSecondary hover:text-inkPrimary transition-colors cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-3 sm:p-5 overflow-auto bg-[#f4f4f2] flex items-center justify-center">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title}
                className="max-w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
