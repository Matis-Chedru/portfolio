import { BadgeCheck, RefreshCw, Trash2, Trophy } from 'lucide-react';
import { formatDateFr } from '../adminFormatters';

export default function AdminLeaderboardTab({
  players,
  loading,
  confirmDeleteId,
  deletingId,
  onRefresh,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-inkPrimary flex items-center gap-2">
            <Trophy size={18} className="text-accentPink" />
            Modération des classements
          </h2>
          <p className="text-xs text-inkSecondary">
            Supprimer un joueur retire aussi tous ses scores d’IUT Guessr et de Blackjack.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderStrong text-xs font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {players.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-2">
          <Trophy size={24} className="mx-auto text-inkMuted" />
          <p className="font-display text-lg font-bold text-inkPrimary">
            Aucun joueur enregistré
          </p>
          <p className="text-xs text-inkSecondary">
            Les pseudos apparaîtront ici dès la première publication d’un score.
          </p>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-borderSubtle text-[10.5px] font-mono uppercase text-inkMuted bg-bgElevated/50">
                  <th className="py-3 px-4">Pseudo</th>
                  <th className="py-3 px-4">IUT Guessr</th>
                  <th className="py-3 px-4">Blackjack</th>
                  <th className="py-3 px-4">Parties</th>
                  <th className="py-3 px-4 hidden md:table-cell">Créé le</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderSubtle">
                {players.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-medium text-inkPrimary">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{p.pseudo}</span>
                        {p.is_verified && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-accentGreen/15 border border-accentGreen/40 text-[9.5px] font-mono text-accentGreen">
                            <BadgeCheck size={10} />
                            Créateur
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-inkSecondary">
                      {p.iut_guessr_best !== null
                        ? `${p.iut_guessr_best.toLocaleString('fr-FR')} pts`
                        : '-'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-inkSecondary">
                      {p.blackjack_best !== null
                        ? `${p.blackjack_best.toLocaleString('fr-FR')} €`
                        : '-'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-inkMuted">
                      {p.total_games}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-inkMuted hidden md:table-cell">
                      {formatDateFr(p.created_at)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {confirmDeleteId === p.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={deletingId === p.id}
                            onClick={() => onConfirmDelete(p)}
                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                          >
                            Confirmer
                          </button>
                          <button
                            type="button"
                            onClick={onCancelDelete}
                            className="px-2 py-1 rounded-lg bg-bgElevated text-xs text-inkSecondary hover:text-inkPrimary cursor-pointer"
                          >
                            Non
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRequestDelete(p.id)}
                          aria-label={`Supprimer ${p.pseudo}`}
                          className="p-1.5 rounded-lg text-inkMuted hover:text-red-500 transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
