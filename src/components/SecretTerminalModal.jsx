import { useCallback, useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { Award, Download, Terminal as TerminalIcon, X } from 'lucide-react';
import { useEasterEggs } from '../context/EasterEggContext';
import { useTheme } from '../context/ThemeContext';

const ASCII_PI = [
  '   .~~.   .~~.    visiteur@pi-matis',
  "  '. \\ ' ' / .'   -----------------",
  '   .~ .~~~..~.    OS: Debian Bookworm (arm64)',
  "  : .~.'~'.~. :   Host: Raspberry Pi (matis-chedru.fr)",
  ' ~ (   ) (   ) ~  Stack: React 19 / Express 5 / SQLite',
  "( : '~'.~.'~' : ) Proxy: Cloudflare Tunnel (0 port ouvert)",
  ' ~ .~ (   ) ~. ~  Backup: rclone -> Google Drive (03h00)',
  '  (  : ~~~ :  )',
];

const ASCII_TROPHY = [
  '    ___________    ',
  "   '._==_==_=_.'   ",
  '   .-\\:      /-.   ',
  '  | (|:.     |) |  ',
  "   '-|:.     |-'   ",
  '     \\::.    /     ',
  "      '::. .'      ",
  '        ) (        ',
  "      _.' '._      ",
  '     `"""""""`     ',
];

function downloadCertificate() {
  const dateStr = new Date().toLocaleDateString('fr-FR');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="520" viewBox="0 0 900 520">
    <rect width="900" height="520" fill="#110e15" />
    <rect x="28" y="28" width="844" height="464" rx="18" fill="#18141f" stroke="#6be140" stroke-width="2" />
    <rect x="42" y="42" width="816" height="436" rx="12" fill="none" stroke="#eb77ba" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="6 5" />
    <text x="450" y="108" text-anchor="middle" font-family="Consolas, monospace" font-size="14" fill="#6be140" letter-spacing="4">CERTIFICAT OFFICIEL NON OFFICIEL</text>
    <text x="450" y="176" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="700" fill="#f3efe6">Fouilleur de pi-matis</text>
    <text x="450" y="232" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#bdb6c8">A réussi à tenter un sudo rm -rf / puis à résoudre la mini-enquête</text>
    <text x="450" y="264" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="#bdb6c8">cachée dans le terminal de matis-chedru.fr</text>
    <rect x="260" y="302" width="380" height="54" rx="10" fill="#110e15" stroke="#f5c518" stroke-opacity="0.6" />
    <text x="450" y="336" text-anchor="middle" font-family="Consolas, monospace" font-size="22" fill="#f5c518">FLAG : 974-MONTPELLIER</text>
    <text x="450" y="418" text-anchor="middle" font-family="Consolas, monospace" font-size="14" fill="#8b829a">Délivré le ${dateStr} · La carte SD du Raspberry Pi est sauve.</text>
  </svg>`;

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'certificat-pi-matis.svg';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function formatUptimeShort(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return 'inconnu';
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const parts = [];
  if (d > 0) parts.push(`${d}j`);
  if (h > 0 || d > 0) parts.push(`${h}h`);
  parts.push(`${Math.max(1, m)}m`);
  return parts.join(' ');
}

function TerminalDialog({ initialCmd, onClose }) {
  const lenis = useLenis();
  const { setTheme, theme } = useTheme();
  const { unlockEgg, toggleStormMode, openRougail } = useEasterEggs();

  const [lines, setLines] = useState([
    { type: 'muted', text: 'Connexion établie vers visiteur@pi-matis (session bac à sable)' },
    { type: 'muted', text: "Tapez 'help' pour voir les commandes disponibles." },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [ctfSolved, setCtfSolved] = useState(false);

  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const ranInitialRef = useRef(false);

  const pushLines = useCallback((entries) => {
    setLines((prev) => [...prev, ...entries]);
  }, []);

  const runCommand = useCallback(
    async (raw) => {
      const cmd = String(raw || '').trim();
      if (!cmd) return;

      setHistory((prev) => [...prev, cmd]);
      setHistoryIdx(-1);

      const lower = cmd.toLowerCase();
      pushLines([{ type: 'prompt', text: `visiteur@pi-matis:~$ ${cmd}` }]);

      if (lower === 'clear') {
        setLines([]);
        return;
      }

      if (lower === 'exit' || lower === 'quit') {
        onClose();
        return;
      }

      if (lower === 'help') {
        pushLines([
          { type: 'info', text: 'Commandes connues :' },
          { type: 'out', text: '  ls, ls -a, cat <fichier>, unlock <code>' },
          { type: 'out', text: '  neofetch, whoami, pwd, uname -a, uptime, ping, coffee' },
          { type: 'out', text: '  gotham, storm, rougail, clear, exit' },
        ]);
        return;
      }

      if (lower.startsWith('sudo rm') || lower.includes('rm -rf')) {
        pushLines([
          {
            type: 'warn',
            text: "Bien essayé mais... la carte SD du Raspberry Pi n'a pas prévu de s'auto-détruire aujourd'hui.",
          },
          {
            type: 'info',
            text: "Par contre, vous venez de réveiller une petite trace cachée dans ce dossier. Tapez 'ls -a' pour jeter un œil.",
          },
        ]);
        return;
      }

      if (lower === 'ls' || lower === 'dir') {
        pushLines([{ type: 'out', text: 'projets/   photos/   note.txt' }]);
        return;
      }

      if (lower === 'ls -a' || lower === 'ls -la' || lower === 'ls -al') {
        pushLines([
          { type: 'out', text: './   ../   projets/   photos/   note.txt' },
          { type: 'accent', text: '.trace_pi.log   .verrou' },
        ]);
        return;
      }

      if (lower === 'cat note.txt') {
        pushLines([
          {
            type: 'out',
            text: "Rappel à moi-même : ne jamais pousser directement sur main sans vérifier en local. Les fichiers qui commencent par un point restent cachés pour une raison.",
          },
        ]);
        return;
      }

      if (lower === 'cat .trace_pi.log') {
        pushLines([
          { type: 'muted', text: '[03:00:01] backup-gdrive: snapshot SQLite OK' },
          { type: 'muted', text: '[03:00:14] cloudflared: tunnel actif sur matis-chedru.fr' },
          {
            type: 'info',
            text: "[TRACE] Quelqu'un a cherché à effacer le Pi. La clé d'urgence assemble :",
          },
          { type: 'accent', text: "  1) Le code départemental de La Réunion (indice : rougail)" },
          { type: 'accent', text: "  2) La ville où Matis fait son BUT Informatique (en minuscules)" },
          { type: 'out', text: "Lisez maintenant '.verrou' avec : cat .verrou" },
        ]);
        return;
      }

      if (lower === 'cat .verrou') {
        pushLines([
          { type: 'info', text: 'Verrou de démonstration pi-matis' },
          { type: 'out', text: 'Format attendu : unlock <code_ile>-<ville_etudes>' },
          { type: 'muted', text: 'Exemple fictif : unlock 750-paris' },
        ]);
        return;
      }

      if (lower.startsWith('cat ')) {
        pushLines([{ type: 'warn', text: `cat: ${cmd.slice(4)}: fichier introuvable.` }]);
        return;
      }

      if (lower.startsWith('unlock ')) {
        const key = lower.slice(7).trim();
        if (key === '974-montpellier' || key === '974') {
          setCtfSolved(true);
          pushLines([
            ...ASCII_TROPHY.map((line) => ({ type: 'gold', text: line })),
            { type: 'success', text: 'ACCÈS ROOT FICTIF DÉBLOQUÉ' },
            {
              type: 'out',
              text: 'Bien joué. Aucune donnée réelle n’a été touchée, mais voici vos petites récompenses :',
            },
          ]);
        } else {
          pushLines([
            {
              type: 'warn',
              text: `Clé "${key}" refusée. Relisez 'cat .trace_pi.log' et 'cat .verrou'.`,
            },
          ]);
        }
        return;
      }

      if (lower === 'neofetch') {
        let extra = ['Temp CPU: aperçu statique', 'Uptime: local', 'Photos SQLite: N/A'];
        try {
          const res = await fetch('/api/status');
          if (res.ok) {
            const data = await res.json();
            extra = [
              `Temp CPU: ${data.cpuTempC != null ? `${data.cpuTempC}°C` : 'capteur non Linux'}`,
              `RAM: ${data.memoryUsedMb ?? '?'} / ${data.memoryTotalMb ?? '?'} Mo`,
              `Uptime: ${formatUptimeShort(data.uptimeSec)}`,
              `Photos SQLite: ${data.photoCount ?? 0} · Commit: ${String(data.gitSha || 'dev').slice(0, 7)}`,
            ];
          }
        } catch {
          // Keep static fallback lines
        }
        pushLines([
          ...ASCII_PI.map((line) => ({ type: 'accent', text: line })),
          ...extra.map((line) => ({ type: 'out', text: `                  ${line}` })),
        ]);
        return;
      }

      if (lower === 'whoami') {
        pushLines([{ type: 'out', text: 'visiteur@matis-chedru.fr (curieux certifié)' }]);
        return;
      }

      if (lower === 'pwd') {
        pushLines([{ type: 'out', text: '/srv/matis-chedru/bac-a-sable' }]);
        return;
      }

      if (lower.startsWith('uname')) {
        pushLines([
          { type: 'out', text: 'Linux pi-matis 6.6-rpt-rpi-v8 #1 SMP aarch64 GNU/Linux' },
        ]);
        return;
      }

      if (lower === 'uptime') {
        try {
          const res = await fetch('/api/status');
          if (res.ok) {
            const data = await res.json();
            pushLines([{ type: 'out', text: `up ${formatUptimeShort(data.uptimeSec)}, 1 curieux connecté` }]);
            return;
          }
        } catch {
          // Fallback
        }
        pushLines([{ type: 'out', text: 'up assez longtemps pour finir ce portfolio, 1 curieux connecté' }]);
        return;
      }

      if (lower === 'ping' || lower.startsWith('ping ')) {
        pushLines([
          { type: 'out', text: 'PING matis-chedru.fr (tunnel cloudflare) : 56 octets.' },
          { type: 'success', text: '64 octets reçus : temps=12.4 ms (0 % perte, la box tient bon)' },
        ]);
        return;
      }

      if (lower === 'coffee' || lower === 'cafe') {
        pushLines([
          { type: 'out', text: '    (  )' },
          { type: 'out', text: '  ________' },
          { type: 'out', text: ' |        |]' },
          { type: 'out', text: '  \\______/' },
          { type: 'info', text: 'Erreur 418 : je suis une théière, mais un café ne ferait pas de mal.' },
        ]);
        return;
      }

      if (lower === 'gotham' || lower === 'batman') {
        const nextTheme = theme === 'gotham' ? 'dark' : 'gotham';
        setTheme(nextTheme);
        if (nextTheme === 'gotham') unlockEgg('gotham');
        pushLines([
          {
            type: 'gold',
            text:
              nextTheme === 'gotham'
                ? 'Protocole Gotham activé. Le Raspberry Pi veille sur la ville.'
                : 'Retour au thème normal.',
          },
        ]);
        return;
      }

      if (lower === 'storm' || lower === 'tempete') {
        toggleStormMode();
        pushLines([{ type: 'info', text: 'Houle 3D basculée.' }]);
        return;
      }

      if (lower === 'rougail') {
        openRougail();
        pushLines([{ type: 'accent', text: 'Marmite de rougail saucisse ouverte.' }]);
        return;
      }

      pushLines([
        { type: 'warn', text: `Commande inconnue : "${cmd}". Tapez 'help' pour la liste.` },
      ]);
    },
    [onClose, pushLines, theme, setTheme, unlockEgg, toggleStormMode, openRougail]
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenis?.stop();
    inputRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lenis, onClose]);

  useEffect(() => {
    if (ranInitialRef.current || !initialCmd) return;
    ranInitialRef.current = true;
    const t = window.setTimeout(() => {
      runCommand(initialCmd);
    }, 80);
    return () => window.clearTimeout(t);
  }, [initialCmd, runCommand]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [lines, ctfSolved]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cmd = input;
    setInput('');
    runCommand(cmd);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIdx === -1 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === -1) return;
      const nextIdx = historyIdx + 1;
      if (nextIdx >= history.length) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  const lineClass = (type) => {
    switch (type) {
      case 'prompt':
        return 'text-[#6be140] font-semibold';
      case 'warn':
        return 'text-[#ff7b72]';
      case 'info':
        return 'text-[#79c0ff]';
      case 'accent':
        return 'text-[#eb77ba]';
      case 'gold':
        return 'text-[#f5c518]';
      case 'success':
        return 'text-[#6be140] font-bold';
      case 'muted':
        return 'text-white/50';
      default:
        return 'text-[#e6e1f0]';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Terminal pi-matis"
      className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b0d12] text-[#e6e1f0] shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        <div className="px-4 py-3 border-b border-white/10 bg-[#121620] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <span className="font-mono text-xs text-white/80 flex items-center gap-1.5 ml-1">
              <TerminalIcon size={13} className="text-[#6be140]" />
              visiteur@pi-matis:~
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le terminal"
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="p-4 sm:p-5 overflow-y-auto flex-grow space-y-1 font-mono text-xs sm:text-[13px] leading-relaxed min-h-[260px]"
        >
          {lines.map((entry, idx) => (
            <pre key={idx} className={`whitespace-pre-wrap break-words font-mono m-0 ${lineClass(entry.type)}`}>
              {entry.text}
            </pre>
          ))}

          {ctfSolved && (
            <div className="mt-4 p-3.5 rounded-xl border border-[#f5c518]/45 bg-[#f5c518]/10 space-y-3">
              <p className="text-xs text-[#f5c518] font-semibold flex items-center gap-1.5">
                <Award size={15} />
                Récompenses débloquées
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadCertificate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f5c518] text-[#08090d] font-semibold text-xs hover:opacity-90 cursor-pointer"
                >
                  <Download size={13} />
                  Télécharger le certificat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('gotham');
                    unlockEgg('gotham');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#f5c518]/50 text-[#f5c518] text-xs hover:bg-[#f5c518]/15 cursor-pointer"
                >
                  Mode Gotham
                </button>
                <button
                  type="button"
                  onClick={toggleStormMode}
                  className="px-3 py-1.5 rounded-lg border border-[#5ba4e5]/50 text-[#5ba4e5] text-xs hover:bg-[#5ba4e5]/15 cursor-pointer"
                >
                  Houle tempête
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openRougail();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#eb77ba]/50 text-[#eb77ba] text-xs hover:bg-[#eb77ba]/15 cursor-pointer"
                >
                  Recette Rougail
                </button>
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="px-4 py-3 border-t border-white/10 bg-[#0f131b] flex items-center gap-2 font-mono text-xs sm:text-sm"
        >
          <span className="text-[#6be140] shrink-0">visiteur@pi-matis:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
            placeholder="help, ls -a, neofetch..."
            aria-label="Commande du terminal"
            className="w-full bg-transparent text-white placeholder:text-white/30 focus:outline-none"
          />
        </form>
      </div>
    </div>
  );
}

export default function SecretTerminalModal() {
  const { terminalOpen, terminalInitialCmd, closeTerminal } = useEasterEggs();
  if (!terminalOpen) return null;
  return <TerminalDialog initialCmd={terminalInitialCmd} onClose={closeTerminal} />;
}
