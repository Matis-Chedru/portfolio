import { useEffect, useState } from 'react';
import { BadgeCheck, KeyRound, Loader2, Trophy } from 'lucide-react';
import { fetchLeaderboard, submitLeaderboardScore } from '../services/portfolioApi';
import {
  getPlayerToken,
  getSavedPseudo,
  savePlayerPseudo,
  savePlayerToken,
} from '../utils/playerIdentity';

function formatRankScore(score, unit) {
  const num = Number(score) || 0;
  return `${num.toLocaleString('fr-FR')} ${unit}`;
}

export default function GameLeaderboard({
  game,
  unit = 'pts',
  canSubmit = false,
  currentScore = 0,
  submitPayload = {},
  defaultPseudo = '',
  onPseudoChange,
  compact = false,
}) {
  const [entries, setEntries] = useState([]);
  const [loadedGame, setLoadedGame] = useState('');
  const [pseudo, setPseudo] = useState(() => defaultPseudo || getSavedPseudo());
  const [pin, setPin] = useState('');
  const [showPinField, setShowPinField] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const loading = loadedGame !== game;

  useEffect(() => {
    let active = true;
    fetchLeaderboard(game)
      .then((res) => {
        if (!active) return;
        if (res.ok && Array.isArray(res.data.entries)) {
          setEntries(res.data.entries);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadedGame(game);
      });
    return () => {
      active = false;
    };
  }, [game]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPseudo = pseudo.trim();
    if (cleanPseudo.length < 2) {
      setSubmitError('Entrez un pseudo d’au moins 2 caractères.');
      return;
    }
    if (pin && !/^\d{4}$/.test(pin.trim())) {
      setSubmitError('Le code PIN optionnel doit contenir exactement 4 chiffres.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await submitLeaderboardScore(game, {
        pseudo: cleanPseudo,
        pin: pin.trim(),
        playerToken: getPlayerToken(),
        ...submitPayload,
      });

      if (!res.ok) {
        if (res.data?.hasPin) setShowPinField(true);
        setSubmitError(res.error || 'Enregistrement impossible.');
        return;
      }

      if (res.data.playerToken) savePlayerToken(res.data.playerToken);
      if (res.data.pseudo) {
        savePlayerPseudo(res.data.pseudo);
        setPseudo(res.data.pseudo);
        onPseudoChange?.(res.data.pseudo);
      }
      if (Array.isArray(res.data.entries)) {
        setEntries(res.data.entries);
      }
      setSubmittedInfo({
        pseudo: res.data.pseudo || cleanPseudo,
        score: res.data.score ?? currentScore,
        isVerified: Boolean(res.data.isVerified),
      });
    } catch {
      setSubmitError('Impossible de joindre le serveur pour le moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`surface-card ${compact ? 'p-4' : 'p-5'} space-y-4 w-full text-left`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display font-bold text-base sm:text-lg text-inkPrimary flex items-center gap-2">
          <Trophy size={17} className="text-accentPink shrink-0" />
          Classement
        </h3>
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-inkMuted">
          Top 15
        </span>
      </div>

      {canSubmit && !submittedInfo && (
        <form onSubmit={handleSubmit} className="space-y-2.5 pb-3 border-b border-borderSubtle">
          <p className="text-xs text-inkSecondary">
            Enregistrer votre score ({formatRankScore(currentScore, unit)}) sans créer de compte :
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={16}
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              placeholder="Votre pseudo (2-16 car.)"
              aria-label="Pseudo pour le classement"
              className="flex-1 min-w-0 rounded-lg bg-bgBase border border-borderStrong px-3 py-2 text-xs sm:text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-accentGreen text-onAccentGreen font-semibold text-xs sm:text-sm hover:opacity-90 disabled:opacity-50 transition-opacity shrink-0 cursor-pointer"
            >
              {submitting ? 'Envoi...' : 'Publier'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowPinField((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-inkMuted hover:text-inkPrimary cursor-pointer"
            >
              <KeyRound size={11} />
              {showPinField ? 'Masquer le PIN' : 'Code PIN optionnel (4 chiffres)'}
            </button>
          </div>

          {showPinField && (
            <div className="space-y-1">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="PIN à 4 chiffres (optionnel)"
                aria-label="Code PIN à 4 chiffres optionnel"
                className="w-full sm:w-52 rounded-lg bg-bgBase border border-borderStrong px-3 py-1.5 text-xs font-mono text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
              />
              <p className="text-[10.5px] text-inkMuted">
                Permet de retrouver votre pseudo sur un autre appareil, sans email.
              </p>
            </div>
          )}

          {submitError && (
            <p role="alert" className="text-xs text-red-500 dark:text-red-400 font-medium">
              {submitError}
            </p>
          )}
        </form>
      )}

      {submittedInfo && (
        <div
          role="status"
          className="px-3 py-2 rounded-lg border border-accentGreen/45 bg-accentGreen/10 text-xs text-inkPrimary flex flex-wrap items-center gap-1.5"
        >
          <span>Score enregistré pour</span>
          <strong className="font-mono text-accentGreen">{submittedInfo.pseudo}</strong>
          {submittedInfo.isVerified && (
            <BadgeCheck size={13} className="text-accentGreen inline" />
          )}
          <span>({formatRankScore(submittedInfo.score, unit)}).</span>
        </div>
      )}

      {loading ? (
        <div className="py-5 flex items-center justify-center gap-2 text-xs font-mono text-inkMuted">
          <Loader2 size={14} className="animate-spin text-accentPink" />
          Chargement du classement...
        </div>
      ) : entries.length === 0 ? (
        <p className="py-4 text-xs text-inkMuted text-center">
          Aucun score enregistré pour le moment. Soyez le premier !
        </p>
      ) : (
        <ol className={`space-y-1.5 ${compact ? 'max-h-48' : 'max-h-60'} overflow-y-auto pr-1`}>
          {entries.map((entry, idx) => {
            const rankTone =
              idx === 0
                ? 'text-accentPink font-bold'
                : idx === 1
                  ? 'text-accentGreen font-bold'
                  : idx === 2
                    ? 'text-inkPrimary font-semibold'
                    : 'text-inkMuted';

            return (
              <li
                key={entry.player_id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-bgElevated/70 border border-borderSubtle text-xs sm:text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`font-mono text-xs w-6 shrink-0 ${rankTone}`}>
                    #{idx + 1}
                  </span>
                  <span className="font-medium text-inkPrimary truncate">
                    {entry.pseudo}
                  </span>
                  {entry.is_verified && (
                    <span
                      title="Score vérifié du créateur"
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-accentGreen/15 border border-accentGreen/40 text-[9.5px] font-mono text-accentGreen shrink-0"
                    >
                      <BadgeCheck size={10} />
                      Créateur
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0 font-mono text-xs">
                  {entry.games_played > 1 && (
                    <span className="hidden sm:inline text-[10.5px] text-inkMuted">
                      {entry.games_played} part.
                    </span>
                  )}
                  <span className="font-semibold text-inkPrimary">
                    {formatRankScore(entry.score, unit)}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
