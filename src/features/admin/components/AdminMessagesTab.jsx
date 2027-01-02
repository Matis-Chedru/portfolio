import { Archive, Building2, Inbox, Mail, MailOpen, RefreshCw, Reply, Trash2 } from 'lucide-react';
import { formatDateFr, isUnreadStatus } from '../adminFormatters';

export default function AdminMessagesTab({
  messages,
  unreadCount,
  messageFilter,
  messagesLoading,
  updatingMsgId,
  confirmDeleteMsgId,
  onFilterChange,
  onRefresh,
  onUpdateStatus,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les messages">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'unread', label: `Non lus (${unreadCount})` },
            { id: 'archived', label: 'Archivés' },
          ].map((opt) => {
            const pressed = messageFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => onFilterChange(opt.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono border transition-colors cursor-pointer ${
                  pressed
                    ? 'bg-accentGreen text-onAccentGreen border-accentGreen font-semibold'
                    : 'bg-bgElevated/70 text-inkSecondary border-borderSubtle hover:text-inkPrimary'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={messagesLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderStrong text-xs font-mono text-inkSecondary hover:text-inkPrimary cursor-pointer"
        >
          <RefreshCw size={12} className={messagesLoading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {messages.length === 0 ? (
        <div className="surface-card p-10 text-center space-y-2">
          <Inbox size={26} className="mx-auto text-inkMuted" />
          <p className="font-display text-lg font-bold text-inkPrimary">
            Aucun message dans cette vue
          </p>
          <p className="text-xs sm:text-sm text-inkSecondary">
            Les messages envoyés depuis la page Contact apparaissent ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => {
            const unread = isUnreadStatus(msg.status);
            const archived = msg.status === 'archived';
            const busy = updatingMsgId === msg.id;
            const mailtoHref = `mailto:${encodeURIComponent(msg.email || '')}?subject=${encodeURIComponent(
              `Re: ${msg.subject || 'Contact portfolio'}`
            )}`;

            return (
              <article
                key={msg.id}
                className={`surface-card p-5 space-y-3.5 ${
                  unread ? 'border-accentGreen/60' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold ${
                          unread
                            ? 'bg-accentGreen text-onAccentGreen'
                            : archived
                              ? 'bg-bgElevated text-inkMuted'
                              : 'bg-bgElevated text-inkSecondary'
                        }`}
                      >
                        {unread ? 'Non lu' : archived ? 'Archivé' : 'Lu'}
                      </span>
                      <h3 className="font-display font-bold text-base sm:text-lg text-inkPrimary">
                        {msg.subject || '(Sans objet)'}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-inkSecondary">
                      <span className="font-medium text-inkPrimary">{msg.name}</span>
                      <a
                        href={`mailto:${msg.email}`}
                        className="font-mono text-accentPink hover:underline"
                      >
                        {msg.email}
                      </a>
                      {msg.company && (
                        <span className="inline-flex items-center gap-1 text-inkMuted">
                          <Building2 size={12} />
                          {msg.company}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="font-mono text-[11px] text-inkMuted shrink-0">
                    {formatDateFr(msg.created_at)}
                  </span>
                </div>

                <p className="text-sm text-inkSecondary whitespace-pre-wrap leading-relaxed bg-bgElevated/60 rounded-xl p-3.5 border border-borderSubtle">
                  {msg.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accentPink text-onAccentPink text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <Reply size={13} />
                      Répondre
                    </a>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onUpdateStatus(msg.id, unread ? 'read' : 'unread')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgElevated border border-borderSubtle text-xs text-inkPrimary hover:border-accentGreen disabled:opacity-50 cursor-pointer"
                    >
                      {unread ? <MailOpen size={13} /> : <Mail size={13} />}
                      {unread ? 'Marquer lu' : 'Marquer non lu'}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onUpdateStatus(msg.id, archived ? 'read' : 'archived')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgElevated border border-borderSubtle text-xs text-inkSecondary hover:text-inkPrimary disabled:opacity-50 cursor-pointer"
                    >
                      <Archive size={13} />
                      {archived ? 'Désarchiver' : 'Archiver'}
                    </button>
                  </div>

                  {confirmDeleteMsgId === msg.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onConfirmDelete(msg.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={onCancelDelete}
                        className="px-2 py-1.5 rounded-lg bg-bgElevated text-xs text-inkSecondary hover:text-inkPrimary cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestDelete(msg.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-inkMuted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={13} />
                      Supprimer
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
