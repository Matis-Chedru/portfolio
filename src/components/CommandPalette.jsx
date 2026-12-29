import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  Flame,
  FolderGit2,
  Moon,
  Search,
  Sparkles,
  Sun,
  Terminal,
  UtensilsCrossed,
  Waves,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useEasterEggs } from '../context/EasterEggContext';
import { projectsData, otherProjects } from '../data/projects';
import { competenciesData } from '../data/learningPortfolio';
import { profileData } from '../data/profile';

const STATIC_PAGES = [
  {
    id: 'page-home',
    group: 'Pages',
    title: 'Accueil',
    subtitle: 'Présentation, parcours et projets mis en avant',
    to: '/',
    keywords: 'accueil home presentation matis chedru but informatique',
  },
  {
    id: 'page-projects',
    group: 'Pages',
    title: 'Projets',
    subtitle: 'Projets académiques, personnels et hackathons',
    to: '/projets',
    keywords: 'projets sae code github réalisations portfolio outils',
  },
  {
    id: 'page-learning',
    group: 'Pages',
    title: "Portfolio d'apprentissage",
    subtitle: 'Compétences C1 à C6 et apprentissages critiques RACDV',
    to: '/portfolio-apprentissage',
    keywords: 'apprentissage competences c1 c2 c3 c4 c5 c6 ac racdv but2',
  },
  {
    id: 'page-photos',
    group: 'Pages',
    title: 'Chambre Noire',
    subtitle: 'Galerie photo numérique, argentique et EXIF',
    to: '/photographie',
    keywords: 'photos photographie galerie chambre noire nikon argentique exif',
  },
  {
    id: 'page-sandbox',
    group: 'Pages',
    title: 'Bac à sable',
    subtitle: 'IUT Guessr, Blackjack Java et expériences interactives',
    to: '/jeux',
    keywords: 'jeux bac a sable sandbox iut guessr campus panorama blackjack cartes teavm',
  },
  {
    id: 'page-blackjack',
    group: 'Pages',
    title: 'Blackjack & IA Monte-Carlo',
    subtitle: 'Jouer dans le navigateur avec le moteur Java compilé via TeaVM',
    to: '/jeux/blackjack',
    keywords: 'blackjack java teavm monte carlo cartes casino jeu ia',
  },
  {
    id: 'page-cv',
    group: 'Pages',
    title: 'CV Studio',
    subtitle: 'CV A4 exportable en PDF selon le poste visé',
    to: '/cv',
    keywords: 'cv curriculum vitae pdf stage alternance',
  },
  {
    id: 'page-contact',
    group: 'Pages',
    title: 'Contact',
    subtitle: 'Envoyer un message direct ou récupérer mes coordonnées',
    to: '/contact',
    keywords: 'contact email message stage alternance linkedin github',
  },
];

const TIPHAINE_EASTER_EGG = {
  id: 'easter-egg-tiphaine',
  group: 'Easter egg',
  type: 'easter-egg',
  title: 'Clin d’œil binôme',
  subtitle: 'Ouvrir le lien',
  externalUrl:
    'https://youtu.be/dQw4w9WgXcQ?si=nwu_7WadMMPl0IwJ',
};

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

async function copyTextWithFallback(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  return ok;
}

function CommandPaletteDialog({ onClose }) {
  const navigate = useNavigate();
  const lenis = useLenis();
  const { theme, setTheme, toggleTheme } = useTheme();
  const { unlockEgg, openTerminal, openRougail, toggleStormMode } = useEasterEggs();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [emailCopied, setEmailCopied] = useState(false);

  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    inputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [lenis]);

  useEffect(() => {
    if (!emailCopied) return;
    const timer = setTimeout(() => {
      onClose();
    }, 650);
    return () => clearTimeout(timer);
  }, [emailCopied, onClose]);

  const allItems = useMemo(() => {
    const pageItems = STATIC_PAGES.map((p) => ({
      ...p,
      type: 'page',
      searchBlob: normalizeText(`${p.title} ${p.subtitle} ${p.keywords}`),
    }));

    const projectItems = projectsData.map((project) => ({
      id: `project-${project.slug}`,
      group: 'Projets',
      type: 'project',
      title: project.title,
      subtitle: `${project.category} · ${project.stack.slice(0, 4).join(', ')}`,
      to: `/projets/${project.slug}`,
      searchBlob: normalizeText(
        `${project.title} ${project.subtitle} ${project.category} ${project.contextBadge} ${project.stack.join(' ')} ${project.summary}`
      ),
    }));

    const otherProjectItems = otherProjects.map((project, idx) => ({
      id: `other-project-${idx}`,
      group: 'Projets',
      type: 'project',
      title: project.title,
      subtitle: `${project.category} · ${project.stack.join(', ')}`,
      to: project.internalLink || '/projets',
      externalUrl: !project.internalLink && project.github ? project.github : null,
      searchBlob: normalizeText(
        `${project.title} ${project.category} ${project.description} ${project.stack.join(' ')}`
      ),
    }));

    const learningItems = [];
    for (const comp of competenciesData) {
      learningItems.push({
        id: `comp-${comp.code}`,
        group: 'Compétences',
        type: 'competency',
        title: `${comp.code} - ${comp.shortTitle}`,
        subtitle: comp.fullTitle,
        to: `/portfolio-apprentissage?comp=${comp.code}`,
        searchBlob: normalizeText(
          `${comp.code} ${comp.shortTitle} ${comp.fullTitle} ${comp.levelSubtitle} ${comp.essentialComponents.map((ce) => `${ce.code} ${ce.text}`).join(' ')}`
        ),
      });

      for (const ac of comp.criticalLearnings) {
        const acCompact = ac.code.replace(/\s+/g, '');
        learningItems.push({
          id: `ac-${ac.id}`,
          group: 'Compétences',
          type: 'ac',
          title: `${comp.code} · ${ac.code} - ${ac.title}`,
          subtitle: ac.reflection,
          to: `/portfolio-apprentissage?comp=${comp.code}#${ac.id}`,
          searchBlob: normalizeText(
            `${comp.code} ${comp.shortTitle} ${ac.code} ${acCompact} ${ac.id} ${ac.title} ${ac.reflection} ${ac.nextStep} ${ac.projectSlugs.join(' ')}`
          ),
        });
      }
    }

    const actionItems = [
      {
        id: 'action-theme',
        group: 'Actions rapides',
        type: 'action',
        actionId: 'toggle-theme',
        title: theme === 'dark' ? 'Passer en mode clair (Papier)' : 'Passer en mode sombre (Nuit)',
        subtitle: 'Basculer le thème du portfolio',
        searchBlob: normalizeText('theme mode nuit papier clair sombre dark light basculer'),
      },
      {
        id: 'action-email',
        group: 'Actions rapides',
        type: 'action',
        actionId: 'copy-email',
        title: emailCopied ? 'Adresse email copiée' : "Copier l'email de Matis",
        subtitle: profileData.identity.email,
        searchBlob: normalizeText(`copier email mail contact ${profileData.identity.email}`),
      },
    ];

    return [...actionItems, ...pageItems, ...projectItems, ...otherProjectItems, ...learningItems];
  }, [theme, emailCopied]);

  const filteredItems = useMemo(() => {
    const trimmed = normalizeText(query).trim();
    if (!trimmed) {
      return allItems.filter(
        (item) =>
          item.type === 'page' ||
          item.type === 'action' ||
          item.id.startsWith('project-')
      );
    }

    const terms = trimmed.split(/\s+/).filter(Boolean);
    const matches = allItems.filter((item) =>
      terms.every((term) => item.searchBlob.includes(term))
    );

    const secretMatches = [];

    if (trimmed === 'tiphaine') {
      secretMatches.push(TIPHAINE_EASTER_EGG);
    }

    if (trimmed === 'gotham' || trimmed === 'batman' || trimmed === 'bruce') {
      secretMatches.push({
        id: 'easter-egg-gotham',
        group: 'Easter egg',
        type: 'easter-egg',
        actionId: 'toggle-gotham',
        title: theme === 'gotham' ? 'Quitter Gotham' : 'Gotham',
        subtitle:
          theme === 'gotham'
            ? 'Revenir au thème habituel'
            : 'Activer le thème',
      });
    }

    if (
      trimmed.startsWith('sudo rm') ||
      trimmed === 'neofetch' ||
      trimmed === 'whoami' ||
      trimmed === 'ssh' ||
      trimmed === 'terminal' ||
      trimmed === 'ctf' ||
      trimmed === 'help' ||
      trimmed === 'duck' ||
      trimmed === 'canard'
    ) {
      secretMatches.push({
        id: 'easter-egg-terminal',
        group: 'Terminal',
        type: 'terminal',
        actionId: 'open-terminal',
        terminalCmd: query.trim(),
        title: `Exécuter "${query.trim()}" dans le mini-terminal`,
        subtitle: 'Ouvrir le shell bac à sable',
      });
    }

    if (trimmed === 'rougail' || trimmed === '974' || trimmed === 'reunion' || trimmed === 'saucisse') {
      secretMatches.push({
        id: 'easter-egg-rougail',
        group: 'Easter egg',
        type: 'rougail',
        actionId: 'open-rougail',
        title: 'Recette du rougail saucisse (974)',
        subtitle: 'La recette maison',
      });
    }

    if (trimmed === 'poutine' || trimmed === 'quebec' || trimmed === 'saint-georges' || trimmed === 'cegep') {
      secretMatches.push({
        id: 'easter-egg-poutine',
        group: 'Easter egg',
        type: 'easter-egg',
        to: '/',
        title: 'Souvenir de Saint-Georges (Québec)',
        subtitle: 'Un an de DEC Info',
      });
    }

    if (trimmed === '35mm' || trimmed === 'kodak' || trimmed === 'inactinique' || trimmed === 'labo') {
      secretMatches.push({
        id: 'easter-egg-safelight',
        group: 'Easter egg',
        type: 'safelight',
        to: '/photographie?safelight=1',
        title: 'Chambre Noire · Lampe inactinique',
        subtitle: 'Mode labo rouge',
      });
    }

    if (trimmed === 'tempete' || trimmed === 'storm' || trimmed === 'konami' || trimmed === 'houle') {
      secretMatches.push({
        id: 'easter-egg-storm',
        group: 'Easter egg',
        type: 'storm',
        actionId: 'toggle-storm',
        title: 'Houle tempête 3D',
        subtitle: 'Basculer la vague 3D',
      });
    }

    if (secretMatches.length > 0) {
      return [...secretMatches, ...matches];
    }

    return matches;
  }, [allItems, query, theme]);

  const safeActiveIndex =
    filteredItems.length === 0 ? 0 : Math.min(activeIndex, filteredItems.length - 1);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-result-index="${safeActiveIndex}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [safeActiveIndex]);

  const executeItem = async (item) => {
    if (!item) return;

    if (item.id === 'easter-egg-tiphaine') {
      unlockEgg('tiphaine');
    }

    if (item.actionId === 'toggle-gotham') {
      const next = theme === 'gotham' ? 'dark' : 'gotham';
      setTheme(next);
      if (next === 'gotham') unlockEgg('gotham');
      onClose();
      return;
    }

    if (item.actionId === 'open-terminal') {
      onClose();
      openTerminal(item.terminalCmd || '');
      return;
    }

    if (item.actionId === 'open-rougail') {
      onClose();
      openRougail();
      return;
    }

    if (item.actionId === 'toggle-storm') {
      toggleStormMode();
      onClose();
      return;
    }

    if (item.actionId === 'toggle-theme') {
      toggleTheme();
      onClose();
      return;
    }

    if (item.actionId === 'copy-email') {
      try {
        await copyTextWithFallback(profileData.identity.email);
        setEmailCopied(true);
      } catch {
        onClose();
      }
      return;
    }

    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
      onClose();
      return;
    }

    if (item.to) {
      navigate(item.to);
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(filteredItems[safeActiveIndex]);
    }
  };

  const renderIcon = (item) => {
    if (item.actionId === 'toggle-theme') {
      return theme === 'dark' ? <Sun size={15} className="text-accentGreen shrink-0" /> : <Moon size={15} className="text-accentPink shrink-0" />;
    }
    if (item.actionId === 'copy-email') {
      return emailCopied ? (
        <Check size={15} className="text-accentGreen shrink-0" />
      ) : (
        <Copy size={15} className="text-accentGreen shrink-0" />
      );
    }
    if (item.type === 'terminal') {
      return <Terminal size={15} className="text-accentGreen shrink-0" />;
    }
    if (item.type === 'rougail') {
      return <UtensilsCrossed size={15} className="text-accentPink shrink-0" />;
    }
    if (item.type === 'safelight') {
      return <Flame size={15} className="text-[#ff5a47] shrink-0" />;
    }
    if (item.type === 'storm') {
      return <Waves size={15} className="text-accentGreen shrink-0" />;
    }
    if (item.type === 'easter-egg') {
      return <Sparkles size={15} className="text-accentPink shrink-0" />;
    }
    if (item.type === 'project') {
      return <FolderGit2 size={15} className="text-accentPink shrink-0" />;
    }
    if (item.type === 'competency' || item.type === 'ac') {
      return <BookOpen size={15} className="text-accentGreen shrink-0" />;
    }
    return <Compass size={15} className="text-inkMuted shrink-0" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recherche rapide"
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh] pb-6 bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-borderStrong shadow-2xl overflow-hidden flex flex-col max-h-[72vh]"
        style={{ backgroundColor: 'var(--bg-surface-solid)' }}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-borderSubtle">
          <Search size={17} className="text-inkMuted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Rechercher une page, un projet, Docker, RGPD, JUnit, C1..."
            aria-label="Rechercher sur le portfolio"
            className="w-full bg-transparent text-sm sm:text-base text-inkPrimary placeholder:text-inkMuted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Effacer la recherche"
              className="p-1 rounded-md text-inkMuted hover:text-inkPrimary transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la palette"
            className="hidden sm:inline-flex items-center px-2 py-0.5 rounded border border-borderSubtle font-mono text-[11px] text-inkMuted hover:text-inkPrimary transition-colors cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div ref={listRef} className="overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-inkMuted">
              Aucun résultat pour &laquo; {query} &raquo;. Essayez un mot-clé comme Docker, PostgreSQL, Java, C3 ou CV.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const prevGroup = idx > 0 ? filteredItems[idx - 1].group : null;
              const showGroupHeader = item.group !== prevGroup;
              const isSelected = idx === safeActiveIndex;

              return (
                <div key={item.id}>
                  {showGroupHeader && (
                    <div className="px-3 pt-2.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-inkMuted">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    data-result-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeItem(item)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-bgElevated text-inkPrimary border border-borderStrong'
                        : 'text-inkSecondary hover:bg-bgElevated/50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {renderIcon(item)}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-inkPrimary truncate">{item.title}</p>
                        {item.subtitle && (
                          <p className="text-xs text-inkMuted truncate">{item.subtitle}</p>
                        )}
                      </div>
                    </div>
                    <ArrowRight
                      size={14}
                      className={`shrink-0 transition-opacity ${
                        isSelected ? 'opacity-100 text-accentGreen' : 'opacity-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-borderSubtle flex items-center justify-between gap-3 text-[11px] font-mono text-inkMuted bg-bgElevated/40">
          <div className="flex items-center gap-3">
            <span>↑↓ naviguer</span>
            <span>Entrée ouvrir</span>
          </div>
          <span>{filteredItems.length} résultat{filteredItems.length > 1 ? 's' : ''}</span>
        </div>
      </div>
    </div>
  );
}

export default function CommandPalette({ isOpen, onClose }) {
  if (!isOpen) return null;
  return <CommandPaletteDialog onClose={onClose} />;
}
