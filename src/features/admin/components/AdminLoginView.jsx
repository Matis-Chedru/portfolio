import { motion } from 'framer-motion';
import { Loader2, Lock } from 'lucide-react';

export function AdminAuthChecking() {
  return (
    <div className="w-full max-w-6xl pt-32 pb-24 flex items-center justify-center">
      <div className="surface-card px-6 py-5 flex items-center gap-3 text-sm text-inkSecondary">
        <Loader2 size={18} className="animate-spin text-accentPink" />
        Vérification de la session...
      </div>
    </div>
  );
}

export default function AdminLoginView({
  passwordInput,
  loginLoading,
  loginError,
  onPasswordChange,
  onSubmit,
}) {
  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="surface-card w-full max-w-md p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-2 border-l-2 border-accentPink pl-4">
          <p className="font-mono text-xs uppercase tracking-widest text-accentPink flex items-center gap-1.5">
            <Lock size={13} />
            Accès privé
          </p>
          <h1 className="font-display text-3xl font-bold text-inkPrimary">
            Administration
          </h1>
          <p className="text-xs sm:text-sm text-inkSecondary">
            Gestion de la Chambre Noire, des messages de contact et du Raspberry Pi.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-dashboard-password"
              className="block text-xs font-mono uppercase tracking-wider text-inkSecondary"
            >
              Mot de passe
            </label>
            <input
              id="admin-dashboard-password"
              type="password"
              autoFocus
              required
              value={passwordInput}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Mot de passe administrateur"
              className="w-full rounded-xl bg-bgElevated border border-borderStrong px-3.5 py-3 text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentPink"
            />
          </div>

          {loginError && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-accentPink text-onAccentPink font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {loginLoading && <Loader2 size={15} className="animate-spin" />}
            {loginLoading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
