import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Brain,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Spade,
  Trophy,
} from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import GameLeaderboard from '../../components/GameLeaderboard';
import { trackEvent } from '../../utils/analytics';

const SUITS = [
  { symbol: '♠', label: 'Pique', isRed: false },
  { symbol: '♥', label: 'Cœur', isRed: true },
  { symbol: '♦', label: 'Carreau', isRed: true },
  { symbol: '♣', label: 'Trèfle', isRed: false },
];

const RANK_LABELS = {
  1: 'A',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'V',
  12: 'D',
  13: 'R',
};

const DEALER_OUTCOME_LABELS = [
  'Saute (>21)',
  '17',
  '18',
  '19',
  '20',
  '21',
  'Blackjack',
];

const CHIP_VALUES = [5, 10, 25, 50];
const DECK_OPTIONS = [1, 2, 6, 8];

let engineLoadPromise = null;

function loadJavaBlackjackEngine() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Navigateur requis.'));
  }
  if (typeof window.__blackjackJavaDispatch === 'function') {
    return Promise.resolve(window.__blackjackJavaDispatch);
  }
  if (engineLoadPromise) {
    return engineLoadPromise;
  }

  engineLoadPromise = new Promise((resolve, reject) => {
    const finishInit = () => {
      try {
        if (typeof window.__blackjackJavaDispatch !== 'function') {
          if (typeof window.main !== 'function') {
            reject(new Error('Point d’entrée TeaVM introuvable.'));
            return;
          }
          window.main([]);
        }
        if (typeof window.__blackjackJavaDispatch === 'function') {
          resolve(window.__blackjackJavaDispatch);
        } else {
          reject(new Error('Le pont Java ne s’est pas initialisé.'));
        }
      } catch (err) {
        reject(err);
      }
    };

    const existing = document.querySelector('script[data-blackjack-teavm="1"]');
    if (existing) {
      if (typeof window.main === 'function' || typeof window.__blackjackJavaDispatch === 'function') {
        finishInit();
      } else {
        existing.addEventListener('load', finishInit, { once: true });
        existing.addEventListener('error', () => reject(new Error('Échec du chargement du moteur Java.')), {
          once: true,
        });
      }
      return;
    }

    const script = document.createElement('script');
    script.src = '/blackjack/blackjack-engine.js';
    script.async = true;
    script.dataset.blackjackTeavm = '1';
    script.onload = finishInit;
    script.onerror = () => {
      engineLoadPromise = null;
      reject(new Error('Impossible de charger /blackjack/blackjack-engine.js.'));
    };
    document.body.appendChild(script);
  });

  return engineLoadPromise;
}

function formatEuro(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0 €';
  return Number.isInteger(num) ? `${num} €` : `${num.toFixed(2).replace('.', ',')} €`;
}

function formatEv(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return '0.00';
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(3)}`;
}

function PlayingCard({ card }) {
  if (card.hidden) {
    return (
      <div
        aria-label="Carte face cachée"
        className="w-[78px] h-[112px] sm:w-[92px] sm:h-[132px] rounded-xl border-2 border-accentPink/50 shadow-lg flex items-center justify-center shrink-0 select-none"
        style={{
          background:
            'repeating-linear-gradient(45deg, rgba(235,119,186,0.16), rgba(235,119,186,0.16) 7px, rgba(17,14,21,0.92) 7px, rgba(17,14,21,0.92) 14px)',
        }}
      >
        <div className="w-10 h-10 rounded-full border border-accentPink/50 bg-[#110e15]/85 flex items-center justify-center">
          <Spade size={16} className="text-accentPink" />
        </div>
      </div>
    );
  }

  const suit = SUITS[card.suit] || SUITS[0];
  const rank = RANK_LABELS[card.rank] || String(card.rank);
  const colorClass = suit.isRed ? 'text-[#c92a49]' : 'text-[#16131c]';

  return (
    <div
      aria-label={`${card.label} de ${suit.label}`}
      className="relative w-[78px] h-[112px] sm:w-[92px] sm:h-[132px] rounded-xl bg-[#f7f4ee] border border-black/15 shadow-lg shrink-0 select-none overflow-hidden"
    >
      <div className={`absolute top-1.5 left-2 flex flex-col items-center leading-none font-display font-bold ${colorClass}`}>
        <span className="text-[15px] sm:text-base">{rank}</span>
        <span className="text-xs sm:text-sm leading-tight">{suit.symbol}</span>
      </div>
      <div className={`absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl leading-none ${colorClass}`}>
        {suit.symbol}
      </div>
      <div className={`absolute bottom-1.5 right-2 flex flex-col items-center leading-none font-display font-bold rotate-180 ${colorClass}`}>
        <span className="text-[15px] sm:text-base">{rank}</span>
        <span className="text-xs sm:text-sm leading-tight">{suit.symbol}</span>
      </div>
    </div>
  );
}

function getOutcomeTone(outcome) {
  if (outcome === 'BLACKJACK' || outcome === 'WIN' || outcome === 'DEALER_BUST') {
    return 'border-accentGreen/55 bg-accentGreen/12 text-accentGreen';
  }
  if (outcome === 'PUSH') {
    return 'border-borderStrong bg-bgElevated text-inkPrimary';
  }
  if (outcome === 'SURRENDER') {
    return 'border-accentPink/45 bg-accentPink/10 text-accentPink';
  }
  return 'border-red-500/45 bg-red-500/10 text-red-400';
}

function getRecommendationLabel(rec) {
  if (rec === 'hit') return { text: 'Tirer', tone: 'text-accentGreen border-accentGreen/45 bg-accentGreen/10' };
  if (rec === 'surrender') return { text: 'Abandonner', tone: 'text-accentPink border-accentPink/45 bg-accentPink/10' };
  if (rec === 'bust') return { text: 'Dépassé', tone: 'text-red-400 border-red-500/45 bg-red-500/10' };
  return { text: 'Rester', tone: 'text-inkPrimary border-borderStrong bg-bgElevated' };
}

export default function BlackjackWeb() {
  useDocumentTitle('Blackjack & IA Monte-Carlo');

  const [game, setGame] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [betDraft, setBetDraft] = useState(10);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [aiComputing, setAiComputing] = useState(false);
  const [handsPlayed, setHandsPlayed] = useState(0);
  const [peakBalance, setPeakBalance] = useState(100);
  const trackedStartRef = useRef(false);

  const sendCommand = useCallback((action, value = 0) => {
    if (typeof window.__blackjackJavaDispatch !== 'function') return null;
    try {
      const raw = window.__blackjackJavaDispatch(action, value);
      const parsed = JSON.parse(raw);
      setGame(parsed);
      if (typeof parsed.balance === 'number' && Number.isFinite(parsed.balance)) {
        setPeakBalance((prev) => Math.max(prev, parsed.balance));
      }
      return parsed;
    } catch (err) {
      setError(err?.message || 'Erreur du moteur Java.');
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadJavaBlackjackEngine()
      .then((dispatch) => {
        if (!active) return;
        const parsed = JSON.parse(dispatch('status', 0));
        setGame(parsed);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Impossible de lancer le moteur Blackjack.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleAi = () => {
    if (!showAiPanel && game && !game.aiReady) {
      setShowAiPanel(true);
      setAiComputing(true);
      window.setTimeout(() => {
        sendCommand('init_ai', 0);
        setAiComputing(false);
      }, 20);
      return;
    }
    setShowAiPanel((prev) => !prev);
  };

  const canBet = game && (game.phase === 'WAITING_BET' || game.phase === 'ROUND_OVER');
  const effectiveBet = game ? Math.min(Math.max(0, betDraft), game.balance) : 0;

  const handleAddChip = (amount) => {
    if (!game) return;
    setBetDraft((prev) => Math.min(game.balance, Math.round((prev + amount) * 100) / 100));
  };

  const handleDeal = () => {
    if (!canBet || effectiveBet <= 0) return;
    if (!trackedStartRef.current) {
      trackedStartRef.current = true;
      trackEvent('game_start_blackjack', '/jeux/blackjack');
    }
    setHandsPlayed((prev) => prev + 1);
    sendCommand('deal', effectiveBet);
  };

  const handleResetBankroll = () => {
    const next = sendCommand('reset_bankroll', 100);
    if (next) setBetDraft(10);
  };

  const dealerUpLabel =
    game?.dealerCards?.[0] && !game.dealerCards[0].hidden
      ? RANK_LABELS[game.dealerCards[0].rank] || game.dealerCards[0].label
      : null;

  const playerScoreLabel = game
    ? game.displayBothScores
      ? `${game.playerMinScore} ou ${game.playerBestScore}`
      : String(game.playerBestScore)
    : '0';

  const recMeta = game?.aiAdvice ? getRecommendationLabel(game.aiAdvice.recommendation) : null;

  return (
    <div className="w-full max-w-6xl py-6 sm:py-8 min-h-screen flex flex-col gap-5">
      {/* Top bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-borderSubtle">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/jeux"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderSubtle bg-bgElevated/80 text-xs sm:text-sm text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
          >
            <ArrowLeft size={15} />
            Bac à sable
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-inkPrimary leading-none">
                Blackjack &amp; IA Monte-Carlo
              </h1>
              <span className="px-2 py-0.5 rounded-md border border-accentGreen/40 bg-bgElevated font-mono text-[10.5px] text-accentGreen">
                Java 17 · TeaVM
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAi}
            disabled={loading || !game}
            aria-pressed={showAiPanel}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer disabled:opacity-50 ${
              showAiPanel
                ? 'border-accentPink bg-accentPink/15 text-inkPrimary'
                : 'border-borderSubtle bg-bgElevated text-inkSecondary hover:text-inkPrimary hover:border-borderStrong'
            }`}
          >
            <Brain size={14} className="text-accentPink" />
            Conseiller IA
          </button>

          <button
            type="button"
            onClick={() => setShowLeaderboard((prev) => !prev)}
            aria-pressed={showLeaderboard}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
              showLeaderboard
                ? 'border-accentGreen bg-accentGreen/15 text-inkPrimary'
                : 'border-borderSubtle bg-bgElevated text-inkSecondary hover:text-inkPrimary hover:border-borderStrong'
            }`}
          >
            <Trophy size={14} className="text-accentGreen" />
            Classement
          </button>

          <Link
            to="/projets/blackjack-java-engine"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderSubtle bg-bgElevated text-xs font-mono text-inkSecondary hover:text-inkPrimary hover:border-borderStrong transition-colors"
          >
            Fiche projet
            <ExternalLink size={12} />
          </Link>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-500/45 bg-red-500/10 text-red-300 text-sm"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="surface-card p-12 flex items-center justify-center gap-3 text-sm font-mono text-inkMuted">
          <RefreshCw size={16} className="animate-spin text-accentGreen" />
          Chargement du moteur Java compilé...
        </div>
      ) : game ? (
        <div className={`grid grid-cols-1 gap-5 ${showAiPanel ? 'lg:grid-cols-12' : ''}`}>
          {/* Table */}
          <div className={`${showAiPanel ? 'lg:col-span-8' : ''} flex flex-col gap-4`}>
            {/* Status strip */}
            <div className="surface-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-inkMuted">Solde </span>
                  <span className="text-accentGreen font-bold text-sm">{formatEuro(game.balance)}</span>
                </div>
                <div>
                  <span className="text-inkMuted">Mise </span>
                  <span className="text-inkPrimary font-bold text-sm">
                    {formatEuro(canBet ? effectiveBet : game.bet)}
                  </span>
                </div>
                {game.insuranceCost > 0 && (
                  <div>
                    <span className="text-inkMuted">Assurance </span>
                    <span className="text-accentPink font-semibold">{formatEuro(game.insuranceCost)}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1" role="group" aria-label="Nombre de paquets dans le sabot">
                  <span className="text-inkMuted mr-1">Sabot</span>
                  {DECK_OPTIONS.map((count) => (
                    <button
                      key={count}
                      type="button"
                      disabled={!canBet}
                      onClick={() => sendCommand('set_decks', count)}
                      className={`w-7 h-7 rounded-md border text-[11px] font-mono transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        game.decks === count
                          ? 'bg-inkPrimary text-bgBase border-inkPrimary font-bold'
                          : 'bg-bgElevated text-inkSecondary border-borderSubtle hover:text-inkPrimary'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
                <span className="text-inkMuted">
                  ({game.remainingCards}/{game.totalCards})
                </span>
                <button
                  type="button"
                  disabled={!canBet}
                  onClick={() => sendCommand('shuffle', 0)}
                  title="Remélanger le sabot"
                  aria-label="Remélanger le sabot"
                  className="p-1.5 rounded-md border border-borderSubtle bg-bgElevated text-inkSecondary hover:text-inkPrimary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Shuffle size={13} />
                </button>
              </div>
            </div>

            {/* Felt area */}
            <div
              className="rounded-2xl border border-borderStrong p-5 sm:p-8 flex flex-col justify-between gap-7 min-h-[420px] shadow-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 35%, color-mix(in srgb, var(--accent-green) 16%, var(--bg-surface-solid)) 0%, var(--bg-surface-solid) 78%)',
              }}
            >
              {/* Dealer zone */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-inkSecondary">
                    Croupier
                  </span>
                  {game.dealerCards.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-bgBase/85 border border-borderStrong font-mono text-xs text-inkPrimary">
                      {game.holeCardHidden ? `${game.dealerScore} + ?` : `${game.dealerScore} pts`}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5 sm:gap-3 min-h-[108px] sm:min-h-[126px] items-center">
                  {game.dealerCards.length === 0 ? (
                    <div className="w-full h-[108px] sm:h-[126px] rounded-xl border border-dashed border-borderSubtle flex items-center justify-center text-xs font-mono text-inkMuted">
                      En attente de distribution
                    </div>
                  ) : (
                    game.dealerCards.map((card, idx) => (
                      <PlayingCard key={`d-${idx}-${card.rank ?? 'h'}`} card={card} />
                    ))
                  )}
                </div>
              </div>

              {/* Center message */}
              <div className="flex flex-col items-center gap-2 text-center">
                {game.phase === 'ROUND_OVER' && game.outcome ? (
                  <div
                    role="status"
                    className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex flex-wrap items-center justify-center gap-x-3 gap-y-1 ${getOutcomeTone(
                      game.outcome
                    )}`}
                  >
                    <span>{game.message}</span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-black/20">
                      {game.netDelta > 0 ? `+${formatEuro(game.netDelta)}` : formatEuro(game.netDelta)}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm font-medium text-inkSecondary px-4 py-1.5 rounded-full bg-bgBase/60 border border-borderSubtle">
                    {game.message}
                  </p>
                )}
              </div>

              {/* Player zone */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-inkSecondary">
                    Votre main
                  </span>
                  {game.playerCards.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-bgBase/85 border border-accentGreen/45 font-mono text-xs text-inkPrimary">
                      {playerScoreLabel} pts
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5 sm:gap-3 min-h-[108px] sm:min-h-[126px] items-center">
                  {game.playerCards.length === 0 ? (
                    <div className="w-full h-[108px] sm:h-[126px] rounded-xl border border-dashed border-borderSubtle flex items-center justify-center text-xs font-mono text-inkMuted">
                      Choisissez vos jetons ci-dessous
                    </div>
                  ) : (
                    game.playerCards.map((card, idx) => (
                      <PlayingCard key={`p-${idx}-${card.rank}`} card={card} />
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="surface-card p-4 sm:p-5">
              {game.phase === 'INSURANCE' ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm text-inkPrimary">
                    <ShieldAlert size={18} className="text-accentPink shrink-0" />
                    <span>
                      Assurance proposée pour <strong>{formatEuro(game.insurancePromptCost)}</strong>.
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => sendCommand('insurance', 1)}
                      className="px-4 py-2 rounded-xl bg-accentPink text-[#110e15] font-semibold text-sm hover:opacity-90 cursor-pointer"
                    >
                      Prendre l’assurance
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCommand('insurance', 0)}
                      className="px-4 py-2 rounded-xl border border-borderStrong bg-bgElevated text-inkPrimary font-semibold text-sm hover:border-accentGreen cursor-pointer"
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              ) : game.phase === 'PLAYER_TURN' ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    disabled={!game.canHit}
                    onClick={() => sendCommand('hit', 0)}
                    className="px-5 py-2.5 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 cursor-pointer disabled:opacity-40"
                  >
                    Tirer
                  </button>
                  <button
                    type="button"
                    disabled={!game.canStand}
                    onClick={() => sendCommand('stand', 0)}
                    className="px-5 py-2.5 rounded-xl bg-inkPrimary text-bgBase font-semibold text-sm hover:opacity-90 cursor-pointer disabled:opacity-40"
                  >
                    Rester
                  </button>
                  <button
                    type="button"
                    disabled={!game.canDouble}
                    onClick={() => sendCommand('double', 0)}
                    className="px-4 py-2.5 rounded-xl border border-borderStrong bg-bgElevated text-inkPrimary font-semibold text-sm hover:border-accentGreen cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    Doubler
                  </button>
                  <button
                    type="button"
                    disabled={!game.canSurrender}
                    onClick={() => sendCommand('surrender', 0)}
                    className="px-4 py-2.5 rounded-xl border border-borderSubtle bg-bgElevated text-inkSecondary hover:text-accentPink hover:border-accentPink/50 font-semibold text-sm cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    Abandonner
                  </button>
                </div>
              ) : game.balance <= 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-inkSecondary">
                    Votre solde est à 0 €. Repartez avec 100 € pour continuer.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetBankroll}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    Réinitialiser à 100 €
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {CHIP_VALUES.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={game.balance < chip}
                        onClick={() => handleAddChip(chip)}
                        className="px-3 py-1.5 rounded-full border border-borderStrong bg-bgElevated font-mono text-xs font-semibold text-inkPrimary hover:border-accentPink cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                      >
                        +{chip} €
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setBetDraft(0)}
                      className="px-2.5 py-1.5 rounded-lg border border-borderSubtle text-xs font-mono text-inkMuted hover:text-inkPrimary cursor-pointer"
                    >
                      Effacer
                    </button>
                    <button
                      type="button"
                      onClick={() => setBetDraft(game.balance)}
                      className="px-2.5 py-1.5 rounded-lg border border-borderSubtle text-xs font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
                    >
                      Tout miser
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleResetBankroll}
                      title="Réinitialiser le solde à 100 €"
                      aria-label="Réinitialiser le solde"
                      className="p-2.5 rounded-xl border border-borderSubtle bg-bgElevated text-inkMuted hover:text-inkPrimary cursor-pointer"
                    >
                      <RotateCcw size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={effectiveBet <= 0}
                      onClick={handleDeal}
                      className="flex-grow sm:flex-grow-0 px-6 py-2.5 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Distribuer ({formatEuro(effectiveBet)})
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Session stats */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center font-mono text-xs">
              <div className="surface-card py-2.5 px-2">
                <p className="text-[10px] uppercase text-inkMuted">Manches</p>
                <p className="text-base font-bold text-inkPrimary">{game.stats.roundsPlayed}</p>
              </div>
              <div className="surface-card py-2.5 px-2">
                <p className="text-[10px] uppercase text-inkMuted">Gagnées</p>
                <p className="text-base font-bold text-accentGreen">{game.stats.roundsWon}</p>
              </div>
              <div className="surface-card py-2.5 px-2">
                <p className="text-[10px] uppercase text-inkMuted">Perdues</p>
                <p className="text-base font-bold text-inkPrimary">{game.stats.roundsLost}</p>
              </div>
              <div className="surface-card py-2.5 px-2">
                <p className="text-[10px] uppercase text-inkMuted">Égalités</p>
                <p className="text-base font-bold text-inkSecondary">{game.stats.roundsPush}</p>
              </div>
              <div className="surface-card py-2.5 px-2 col-span-2 sm:col-span-1">
                <p className="text-[10px] uppercase text-inkMuted">Blackjacks</p>
                <p className="text-base font-bold text-accentPink">{game.stats.blackjacks}</p>
              </div>
            </div>

            {showLeaderboard && (
              <GameLeaderboard
                game="blackjack"
                unit="€"
                canSubmit={handsPlayed > 0 && Math.round(peakBalance) > 100}
                currentScore={Math.round(peakBalance)}
                submitPayload={{
                  score: Math.round(peakBalance),
                  handsPlayed: Math.max(1, handsPlayed),
                }}
              />
            )}
          </div>

          {/* Monte-Carlo AI Advisor */}
          {showAiPanel && (
            <aside className="lg:col-span-4 surface-card p-5 flex flex-col gap-4 h-fit">
              <div className="space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-accentPink flex items-center gap-1.5">
                  <Brain size={14} />
                  IA.java · Monte-Carlo
                </p>
                <h2 className="font-display text-lg font-bold text-inkPrimary">
                  Conseiller probabiliste
                </h2>
                <p className="text-xs text-inkSecondary leading-relaxed">
                  100 000 tirages simulés par carte visible du croupier directement depuis la classe Java d’origine.
                </p>
              </div>

              {aiComputing ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs font-mono text-inkMuted">
                  <RefreshCw size={16} className="animate-spin text-accentPink" />
                  Calcul des 1 000 000 simulations...
                </div>
              ) : game.aiReady ? (
                <>
                  <p className="font-mono text-[10.5px] text-inkMuted">
                    Matrices calculées en {game.aiComputeMs} ms dans le navigateur.
                  </p>

                  {game.aiAdvice ? (
                    <div className="space-y-4">
                      <div className="p-3.5 rounded-xl bg-bgElevated border border-borderSubtle space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono text-inkMuted">Coup conseillé</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full border font-mono text-xs font-bold ${recMeta.tone}`}
                          >
                            {recMeta.text}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-borderSubtle font-mono text-xs">
                          <div>
                            <p className="text-[10px] text-inkMuted">E[Rester]</p>
                            <p className="font-bold text-inkPrimary">
                              {formatEv(game.aiAdvice.expectedStand)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-inkMuted">E[Tirer]</p>
                            <p className="font-bold text-inkPrimary">
                              {formatEv(game.aiAdvice.expectedDraw)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-inkMuted">
                          Probabilités du croupier ({dealerUpLabel ? `carte ${dealerUpLabel}` : ''})
                        </p>
                        <div className="space-y-1.5">
                          {game.aiAdvice.dealerProbas.map((prob, idx) => {
                            const pct = Math.round(prob * 1000) / 10;
                            return (
                              <div key={DEALER_OUTCOME_LABELS[idx]} className="space-y-0.5">
                                <div className="flex items-center justify-between text-[11px] font-mono">
                                  <span className="text-inkSecondary">
                                    {DEALER_OUTCOME_LABELS[idx]}
                                  </span>
                                  <span className="text-inkPrimary">{pct.toFixed(1)} %</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-bgElevated overflow-hidden">
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${Math.min(100, pct)}%`,
                                      backgroundColor:
                                        idx === 0
                                          ? 'var(--accent-green)'
                                          : idx === 6
                                            ? 'var(--accent-pink)'
                                            : 'var(--ink-muted)',
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-bgElevated/60 border border-borderSubtle text-xs text-inkSecondary">
                      Distribuez une main pour voir l’espérance de gain et les probabilités du croupier en direct.
                    </div>
                  )}
                </>
              ) : null}
            </aside>
          )}
        </div>
      ) : null}
    </div>
  );
}
