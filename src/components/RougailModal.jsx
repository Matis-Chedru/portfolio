import { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';
import { Flame, UtensilsCrossed, X } from 'lucide-react';
import { useEasterEggs } from '../context/EasterEggContext';

const LOCAL_CANDIDATES = [
  '/easter-egg/rougail.webp',
  '/easter-egg/rougail.jpg',
  '/easter-egg/rougail.jpeg',
  '/easter-egg/rougail.png',
];

const INGREDIENTS = [
  '600 g de saucisses fumées créoles (porc ou volaille)',
  '4 à 5 belles tomates bien mûres (ou une boîte de tomates concassées si hors saison)',
  '2 gros oignons jaunes émincés',
  '3 gousses d’ail et un petit morceau de gingembre frais pilés ensemble',
  '1 belle cuillère à café de curcuma (safran péi)',
  '2 ou 3 branches de thym frais',
  'Un filet d’huile neutre, un peu de sel (attention, les saucisses salent déjà), et du piment oiseau servi à part',
];

const STEPS = [
  'Piquez les saucisses avec une fourchette puis faites-les bouillir 10 à 12 minutes dans une casserole d’eau pour enlever l’excès de sel et de gras.',
  'Égouttez-les, coupez-les en rondelles en biseau puis faites-les bien dorer à feu moyen-vif dans une marmite ou une sauteuse.',
  'Ajoutez les oignons émincés et laissez-les fondre avec les saucisses jusqu’à ce qu’ils commencent à colorer.',
  'Mettez l’ail et le gingembre pilés, puis saupoudrez le curcuma et ajoutez les branches de thym frais. Mélangez une bonne minute pour que ça sente bon dans toute la cuisine.',
  'Versez les tomates coupées en dés. Couvrez et laissez compoter à feu doux 20 à 25 minutes en remuant de temps en temps, jusqu’à obtenir une sauce épaisse qui nappe bien les saucisses.',
  'Goûtez avant de saler. Servez chaud avec du riz blanc, des grains (lentilles de Cilaos ou haricots rouges) et un rougail piment à côté pour ceux qui aiment quand ça pique.',
];

function MarmiteFallback() {
  return (
    <div className="w-full aspect-[16/9] bg-gradient-to-br from-[#2d1812] via-[#1c1317] to-[#110e15] flex flex-col items-center justify-center gap-3 p-6 text-center border-b border-borderSubtle">
      <svg viewBox="0 0 180 120" className="w-36 h-24" aria-hidden="true">
        <path d="M62 28c0-10 10-14 6-22" stroke="#f3efe6" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M90 26c0-11 10-15 6-23" stroke="#f5c518" strokeOpacity="0.6" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M118 28c0-10 10-14 6-22" stroke="#eb77ba" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="26" y="48" width="128" height="10" rx="5" fill="#463f4f" />
        <path d="M36 58h108v24c0 16-14 28-30 28H66c-16 0-30-12-30-28V58Z" fill="#2c2635" stroke="#f5c518" strokeOpacity="0.4" strokeWidth="2" />
        <ellipse cx="90" cy="58" rx="52" ry="9" fill="#c94b2d" />
        <circle cx="72" cy="57" r="6" fill="#8b3322" />
        <circle cx="92" cy="59" r="7" fill="#9c3c27" />
        <circle cx="110" cy="56" r="5.5" fill="#8b3322" />
        <circle cx="84" cy="55" r="2.5" fill="#6be140" />
        <circle cx="102" cy="60" r="2.5" fill="#f5c518" />
        <path d="M22 68h14M144 68h14" stroke="#6a6075" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <p className="font-mono text-[11px] text-[#f5c518]">
        Photo maison bientôt servie (public/easter-egg/rougail.*)
      </p>
    </div>
  );
}

function RougailDialog({ onClose }) {
  const lenis = useLenis();
  const [photoSrc, setPhotoSrc] = useState(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lenis, onClose]);

  useEffect(() => {
    let active = true;

    async function findRougailPhoto() {
      // 1. Check /easter-egg/rougail.*
      for (const candidate of LOCAL_CANDIDATES) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.startsWith('image/')) {
            if (active) setPhotoSrc(candidate);
            return;
          }
        } catch {
          // Try next extension
        }
      }

      // 2. Fallback: check uploaded gallery photo named rougail
      try {
        const res = await fetch('/api/photos');
        if (res.ok) {
          const data = await res.json();
          const match = data?.photos?.find((p) =>
            String(p.title || '').toLowerCase().includes('rougail')
          );
          if (match?.src && active) {
            setPhotoSrc(match.src);
          }
        }
      } catch {
        // Keep SVG marmite fallback
      }
    }

    findRougailPhoto();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recette du rougail saucisse réunionnais"
      className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] rounded-2xl border border-borderStrong shadow-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface-solid)' }}
      >
        <div className="px-5 py-4 border-b border-borderSubtle flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-accentPink flex items-center gap-1.5">
              <UtensilsCrossed size={13} />
              Easter egg · 974
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-inkPrimary leading-tight">
              Rougail saucisse à la réunionnaise
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la recette"
            className="p-2 rounded-lg border border-borderSubtle bg-bgElevated/70 text-inkSecondary hover:text-inkPrimary cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto flex-grow">
          {photoSrc ? (
            <div className="w-full aspect-[16/9] overflow-hidden bg-bgBase border-b border-borderSubtle">
              <img
                src={photoSrc}
                alt="Rougail saucisse fait maison"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <MarmiteFallback />
          )}

          <div className="p-5 sm:p-6 space-y-6 text-sm text-inkSecondary leading-relaxed">
            <p>
              J&apos;adore cuisiner dès que j&apos;ai du temps libre. Quand on me demande une recette qui me rappelle La Réunion, c&apos;est celle-là que je fais à chaque fois.
            </p>

            <div className="space-y-2.5">
              <h3 className="font-display text-lg font-bold text-inkPrimary">
                Ingrédients (pour 4 personnes)
              </h3>
              <ul className="space-y-1.5 list-disc pl-5">
                {INGREDIENTS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display text-lg font-bold text-inkPrimary">
                Préparation
              </h3>
              <ol className="space-y-2 list-decimal pl-5">
                {STEPS.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="p-4 rounded-xl bg-bgElevated/75 border border-borderSubtle flex items-start gap-2.5 text-xs sm:text-sm">
              <Flame size={16} className="text-accentPink shrink-0 mt-0.5" />
              <p>
                <strong className="text-inkPrimary">Note importante :</strong> ni crème fraîche, ni vin blanc, ni carottes. Juste des saucisses fumées créoles, du curcuma, du thym frais et des tomates qui compotent tranquillement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RougailModal() {
  const { rougailOpen, closeRougail } = useEasterEggs();
  if (!rougailOpen) return null;
  return <RougailDialog onClose={closeRougail} />;
}
