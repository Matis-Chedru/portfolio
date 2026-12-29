import { motion } from 'framer-motion';
import { ArrowRight, FileText, MapPin, Play, Spade } from 'lucide-react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

const sandboxItems = [
  {
    id: 'blackjack-java',
    title: 'Blackjack & IA Monte-Carlo',
    status: 'Jouable · Moteur Java (TeaVM)',
    statusTone: 'green',
    description:
      "Notre moteur Java de première année (sabot de 1 à 8 paquets, règles complètes et IA Monte-Carlo à 100 000 simulations) compilé en JavaScript via TeaVM pour tourner directement dans le navigateur.",
    tags: ['Java 17', 'TeaVM', 'POO', 'Monte-Carlo'],
    actionLabel: 'Jouer au Blackjack',
    actionIcon: Play,
    link: '/jeux/blackjack',
    secondaryLink: '/projets/blackjack-java-engine',
    secondaryLabel: 'Voir la fiche projet',
    icon: Spade,
  },
  {
    id: 'iut-guessr',
    title: 'IUT Guessr',
    status: 'Jouable · 34 lieux',
    statusTone: 'green',
    description:
      "Un GeoGuessr maison sur le campus de l'IUT de Montpellier-Sète. 34 panoramas 360° pris avec mes amis, carte interactive (plan ou satellite) et calcul de distance.",
    tags: ['React', 'Leaflet', 'Panoramas 360°', 'LocalStorage'],
    actionLabel: 'Lancer une partie',
    actionIcon: Play,
    link: '/jeux/iut-guessr',
    secondaryLink: null,
    secondaryLabel: null,
    icon: MapPin,
  },
  {
    id: 'cv-studio',
    title: 'CV Studio',
    status: 'Actif · Export PDF',
    statusTone: 'pink',
    description:
      "L'outil React que j'ai fait pour générer mes CV en A4 à partir d'un seul fichier de données et changer de variante selon le poste visé.",
    tags: ['React', 'Tailwind CSS', 'CSS @page'],
    actionLabel: 'Ouvrir CV Studio',
    actionIcon: ArrowRight,
    link: '/cv',
    secondaryLink: null,
    secondaryLabel: null,
    icon: FileText,
  },
];

export default function Sandbox() {
  useDocumentTitle('Bac à sable');
  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-12 space-y-3 border-l-2 border-accentGreen pl-5 sm:pl-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-accentGreen">
          Expérimentations & outils interactifs
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
          Bac à sable
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-inkSecondary leading-relaxed">
          Les mini-jeux et petits outils que j’ai codés, utilisables directement dans le navigateur.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sandboxItems.map((item, index) => {
          const Icon = item.icon;
          const ActionIcon = item.actionIcon;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="surface-card p-7 flex flex-col justify-between gap-6 hover:border-borderStrong"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="p-2.5 rounded-xl bg-bgElevated border border-borderSubtle text-inkPrimary">
                    <Icon size={22} className={item.statusTone === 'green' ? 'text-accentGreen' : 'text-accentPink'} />
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full font-mono text-xs border bg-bgElevated ${
                      item.statusTone === 'green'
                        ? 'text-accentGreen border-accentGreen/40'
                        : 'text-accentPink border-accentPink/40'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-inkPrimary">
                    {item.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-inkSecondary mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-bgElevated border border-borderSubtle font-mono text-[11px] text-inkSecondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-borderSubtle">
                <Link
                  to={item.link}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-inkPrimary text-bgBase font-semibold text-sm hover:opacity-90 transition-opacity"
                >
                  <ActionIcon size={15} />
                  {item.actionLabel}
                </Link>
                {item.secondaryLink && (
                  <Link
                    to={item.secondaryLink}
                    className="inline-flex items-center gap-1.5 text-sm text-inkSecondary hover:text-inkPrimary transition-colors"
                  >
                    {item.secondaryLabel} <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
