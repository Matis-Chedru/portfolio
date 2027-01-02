import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  FileText,
  Gamepad2,
  GraduationCap,
  MapPin,
  Server,
} from 'lucide-react';
import { profileData } from '../data/profile';
import { projectsData } from '../data/projects';
import ProjectCard from '../components/ProjectCard';
import JourneyMap from '../components/JourneyMap';
import useDocumentTitle from '../hooks/useDocumentTitle';

const HOME_PHOTO_PREVIEW = [
  { src: '/photos/thumbs/paragliding-sunset.webp', alt: 'Parapente au coucher du soleil à La Réunion' },
  { src: '/photos/thumbs/sea-turtle-blue.webp', alt: 'Tortue marine dans le lagon' },
  { src: '/photos/thumbs/waves-cliff.webp', alt: 'Vagues sur les falaises côtières' },
];

export default function Home() {
  useDocumentTitle('');
  const featuredProjects = projectsData.filter((p) => p.featured);

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 flex flex-col gap-24 md:gap-28">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col gap-7"
      >
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-borderStrong bg-bgElevated/80 w-fit">
          <span className="w-2 h-2 rounded-full bg-accentGreen" aria-hidden="true" />
          <span className="font-mono text-xs text-inkSecondary tracking-wide">
            {profileData.identity.availability}
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.04] text-inkPrimary">
            Matis Chedru.
            <br />
            <span className="text-accentPink">Développeur</span>{' '}
            <span className="text-inkPrimary">en formation.</span>
          </h1>
          <p className="max-w-2xl text-inkSecondary text-base sm:text-lg leading-relaxed">
            {profileData.intro}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/projets"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-inkPrimary text-bgBase hover:opacity-90 transition-opacity"
          >
            Voir mes projets <ArrowRight size={16} />
          </Link>
          <Link
            to="/cv"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm surface-card text-inkPrimary hover:border-accentGreen/60 transition-colors"
          >
            <FileText size={16} className="text-accentGreen" />
            CV & Export PDF
          </Link>
          <Link
            to="/portfolio-apprentissage"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm surface-card text-inkPrimary hover:border-accentPink/60 transition-colors"
          >
            <BookOpen size={16} className="text-accentPink" />
            Portfolio d’apprentissage
          </Link>
        </div>
      </motion.section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-8 surface-card p-7 sm:p-9 space-y-6"
        >
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
              À propos
            </p>
            <h2 className="font-display text-3xl font-bold text-inkPrimary">
              Qui je suis
            </h2>
          </div>

          <div className="space-y-4 text-inkSecondary leading-relaxed text-[15px] sm:text-base">
            {profileData.story.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="pt-4 border-t border-borderSubtle space-y-2">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Après le BUT
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              {profileData.postButGoal}
            </p>
          </div>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="lg:col-span-4 flex flex-col gap-6"
        >
          <figure className="surface-card overflow-hidden">
            <div className="aspect-[4/5] w-full overflow-hidden bg-bgElevated">
              <img
                src="/photos/thumbs/his-reflection.webp"
                alt="Portrait de Matis Chedru (His Reflection)"
                width={740}
                height={925}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <figcaption className="px-4 py-2.5 flex items-center justify-between gap-2 text-[11px] font-mono text-inkMuted border-t border-borderSubtle">
              <span className="text-inkPrimary font-medium">His Reflection</span>
              <span>Nikon D5300 · 62mm</span>
            </figcaption>
          </figure>

          <div className="surface-card p-6 space-y-5">
            <div className="space-y-1">
              <p className="font-mono text-xs uppercase tracking-widest text-accentGreen">
                Repères
              </p>
              <h3 className="font-display text-xl font-bold text-inkPrimary">
                En bref
              </h3>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="relative pl-[26px]">
                <dt className="text-xs text-inkMuted font-mono uppercase">
                  <MapPin size={16} aria-hidden="true" className="text-accentPink absolute left-0 top-0.5" />
                  Localisation
                </dt>
                <dd className="text-inkPrimary font-medium">{profileData.identity.location} · {profileData.identity.license}</dd>
              </div>
              <div className="relative pl-[26px]">
                <dt className="text-xs text-inkMuted font-mono uppercase">
                  <GraduationCap size={16} aria-hidden="true" className="text-accentGreen absolute left-0 top-0.5" />
                  Formation
                </dt>
                <dd className="text-inkPrimary font-medium">BUT 2 Informatique - RACDV<br /><span className="text-inkSecondary font-normal">IUT de Montpellier-Sète</span></dd>
              </div>
              <div className="relative pl-[26px]">
                <dt className="text-xs text-inkMuted font-mono uppercase">
                  <Server size={16} aria-hidden="true" className="text-accentPink absolute left-0 top-0.5" />
                  Infrastructure
                </dt>
                <dd className="text-inkPrimary font-medium">Raspberry Pi · Docker · Cloudflare Tunnel</dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-borderSubtle space-y-2.5">
              <p className="text-xs font-mono uppercase tracking-wider text-inkMuted">Langues</p>
              <ul className="space-y-1 text-sm text-inkSecondary">
                {profileData.languages.map((lang) => (
                  <li key={lang.name}>
                    <span className="font-semibold text-inkPrimary">{lang.name} :</span> {lang.level}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-borderSubtle space-y-2.5">
              <p className="text-xs font-mono uppercase tracking-wider text-inkMuted">Stack principale</p>
              <div className="flex flex-wrap gap-1.5">
                {['Java', 'JavaFX', 'PHP 8.4', 'PostgreSQL', 'React', 'Docker', 'Linux', 'Git'].map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded-md bg-bgElevated border border-borderSubtle font-mono text-xs text-inkSecondary"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.aside>
      </section>

      <JourneyMap />

      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-widest text-accentGreen">
              Parcours
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-inkPrimary">
              Formations & expériences
            </h2>
          </div>
          <Link
            to="/cv"
            className="text-sm font-medium text-inkSecondary hover:text-inkPrimary inline-flex items-center gap-1.5 transition-colors"
          >
            Voir le CV complet <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="surface-card p-6 sm:p-7 space-y-6">
            <h3 className="font-display text-xl font-bold text-inkPrimary flex items-center gap-2.5">
              <GraduationCap size={20} className="text-accentGreen" />
              Formation
            </h3>
            <ol className="relative border-l border-borderStrong ml-2 space-y-6">
              {profileData.education.map((edu, idx) => (
                <li key={idx} className="pl-6 relative">
                  <span
                    className={`w-2.5 h-2.5 rounded-full absolute -left-[5.5px] top-1.5 ${
                      idx === 0 ? 'bg-accentGreen' : 'bg-borderStrong'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-inkMuted">{edu.period}</span>
                  <h4 className="font-display font-bold text-base text-inkPrimary mt-0.5">
                    {edu.degree}
                  </h4>
                  <p className="text-sm text-accentPink font-medium">{edu.school}</p>
                  <p className="text-sm text-inkSecondary mt-1 leading-relaxed">{edu.details}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="surface-card p-6 sm:p-7 space-y-6">
            <h3 className="font-display text-xl font-bold text-inkPrimary flex items-center gap-2.5">
              <Briefcase size={20} className="text-accentPink" />
              Expériences professionnelles
            </h3>
            <ol className="relative border-l border-borderStrong ml-2 space-y-6">
              {profileData.experiences.map((exp, idx) => (
                <li key={idx} className="pl-6 relative">
                  <span
                    className="w-2.5 h-2.5 rounded-full absolute -left-[5.5px] top-1.5 bg-accentPink"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-inkMuted">{exp.period}</span>
                  <h4 className="font-display font-bold text-base text-inkPrimary mt-0.5">
                    {exp.role}
                  </h4>
                  <p className="text-sm text-accentGreen font-medium">{exp.company}</p>
                  <p className="text-sm text-inkSecondary mt-1 leading-relaxed">{exp.summary}</p>
                </li>
              ))}
            </ol>

            <div className="pt-4 border-t border-borderSubtle space-y-2">
              <p className="text-xs font-mono uppercase tracking-wider text-inkMuted">
                Ce que j’en retiens
              </p>
              <p className="text-sm text-inkSecondary leading-relaxed">
                Arriver dans un pays inconnu et enchaîner plusieurs postes sur place apprend vite à tenir le rythme pendant les rushs et à travailler avec des personnes très différentes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
              Sélection
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-inkPrimary">
              {featuredProjects.length === 1 ? 'Projet mis en avant' : 'Projets phares'}
            </h2>
          </div>
          <Link
            to="/projets"
            className="text-sm font-medium text-inkSecondary hover:text-inkPrimary inline-flex items-center gap-1.5 transition-colors"
          >
            {projectsData.length === 1 ? 'Voir la page Projets' : `Tous les projets (${projectsData.length})`} <ArrowRight size={15} />
          </Link>
        </div>

        <div
          className={
            featuredProjects.length === 1
              ? 'grid grid-cols-1 max-w-2xl'
              : 'grid grid-cols-1 md:grid-cols-3 gap-6'
          }
        >
          {featuredProjects.map((project) => (
            <ProjectCard key={project.slug} project={project} compact />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/photographie"
          className="surface-card p-7 flex flex-col gap-4 group hover:border-accentPink/60"
        >
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-bgElevated border border-borderSubtle text-accentPink">
              <Camera size={22} />
            </div>
            <ArrowRight
              size={18}
              className="text-inkMuted group-hover:text-accentPink group-hover:translate-x-1 transition-all"
            />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-inkPrimary">Chambre Noire</h3>
            <p className="text-sm text-inkSecondary mt-1.5 leading-relaxed">
              Mes photos prises au Nikon D5300 entre La Réunion et Montpellier, avec leurs réglages EXIF.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1 mt-auto">
            {HOME_PHOTO_PREVIEW.map((photo) => (
              <div
                key={photo.src}
                className="aspect-[4/3] overflow-hidden rounded-lg border border-borderSubtle bg-bgElevated"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </Link>

        <Link
          to="/jeux"
          className="surface-card p-7 flex flex-col gap-4 group hover:border-accentGreen/60"
        >
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-bgElevated border border-borderSubtle text-accentGreen">
              <Gamepad2 size={22} />
            </div>
            <ArrowRight
              size={18}
              className="text-inkMuted group-hover:text-accentGreen group-hover:translate-x-1 transition-all"
            />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-inkPrimary">Bac à sable</h3>
            <p className="text-sm text-inkSecondary mt-1.5 leading-relaxed">
              Blackjack Java (TeaVM), IUT Guessr (34 panoramas 360° du campus) et CV Studio pour générer mon CV en PDF A4.
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
}
