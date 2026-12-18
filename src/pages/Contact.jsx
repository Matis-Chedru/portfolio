import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  FileText,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/BrandIcons';
import { profileData } from '../data/profile';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [sentHint, setSentHint] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profileData.identity.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      form.subject.trim() || `Contact portfolio - ${form.name.trim() || 'Nouveau message'}`
    );
    const body = encodeURIComponent(
      `Bonjour Matis,\n\n${form.message.trim()}\n\n--\n${form.name.trim()}${
        form.email.trim() ? `\nEmail : ${form.email.trim()}` : ''
      }`
    );
    window.location.href = `mailto:${profileData.identity.email}?subject=${subject}&body=${body}`;
    setSentHint(true);
    setTimeout(() => setSentHint(false), 5000);
  };

  return (
    <div className="w-full max-w-6xl pt-28 md:pt-36 pb-24 flex flex-col gap-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-4 border-l-2 border-accentPink pl-5 sm:pl-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-accentPink">
          Échanger & collaborer
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
          Contact
        </h1>
        <p className="max-w-2xl text-inkSecondary text-sm sm:text-base leading-relaxed">
          Je cherche un <strong>stage de développeur (janvier à avril 2027)</strong> puis une <strong>alternance (2027-2028)</strong> autour de Montpellier ou en hybride. Vous pouvez m’écrire directement pour parler d’un poste ou d’un projet.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="surface-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-inkPrimary">
              Coordonnées directes
            </h2>

            <div className="p-4 rounded-xl bg-bgElevated/80 border border-borderSubtle flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase text-inkMuted">Email</p>
                <a
                  href={`mailto:${profileData.identity.email}`}
                  className="text-sm sm:text-base font-medium text-inkPrimary hover:text-accentPink transition-colors break-all"
                >
                  {profileData.identity.email}
                </a>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copier l’adresse email"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderStrong bg-bgBase text-xs font-mono text-inkPrimary hover:border-accentGreen transition-colors shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-accentGreen" /> Copié
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copier
                  </>
                )}
              </button>
            </div>

            <div className="flex items-start gap-2.5 text-sm text-inkSecondary px-1">
              <MapPin size={16} className="text-accentGreen mt-0.5 shrink-0" />
              <div>
                <p className="text-inkPrimary font-medium">
                  {profileData.identity.location} · {profileData.identity.license}
                </p>
                <p className="text-xs text-inkMuted">{profileData.identity.availability}</p>
              </div>
            </div>
          </div>

          <div className="surface-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-inkPrimary">
              Profils professionnels
            </h2>

            <div className="flex flex-col gap-2.5">
              <a
                href={profileData.identity.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl bg-bgElevated/75 border border-borderSubtle hover:border-accentPink/60 transition-colors flex items-center gap-3"
              >
                <LinkedinIcon size={18} className="text-accentPink shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-inkPrimary">LinkedIn</p>
                  <p className="text-xs font-mono text-inkMuted truncate">{profileData.identity.linkedin}</p>
                </div>
              </a>

              <a
                href={profileData.identity.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-xl bg-bgElevated/75 border border-borderSubtle hover:border-accentGreen/60 transition-colors flex items-center gap-3"
              >
                <GithubIcon size={18} className="text-accentGreen shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-inkPrimary">GitHub</p>
                  <p className="text-xs font-mono text-inkMuted truncate">{profileData.identity.github}</p>
                </div>
              </a>

              <Link
                to="/cv"
                className="p-3.5 rounded-xl bg-bgElevated/75 border border-borderSubtle hover:border-borderStrong transition-colors flex items-center gap-3"
              >
                <FileText size={18} className="text-inkPrimary shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-inkPrimary">CV Studio (PDF A4)</p>
                  <p className="text-xs font-mono text-inkMuted">Consulter et exporter mon CV à jour</p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 surface-card p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-inkPrimary flex items-center gap-2">
              <Mail size={20} className="text-accentGreen" />
              Envoyer un message
            </h2>
            <p className="text-xs sm:text-sm text-inkMuted">
              Ce formulaire ouvre votre messagerie avec un mail pré-rempli. Rien n’est stocké sur le site.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                Nom
              </span>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Votre nom"
                className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                Email
              </span>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="vous@exemple.fr"
                className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
              Objet
            </span>
            <input
              type="text"
              name="subject"
              required
              value={form.subject}
              onChange={handleChange}
              placeholder="Proposition de stage, échange, question…"
              className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
              Message
            </span>
            <textarea
              name="message"
              required
              rows={5}
              value={form.message}
              onChange={handleChange}
              placeholder="Bonjour Matis, ..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-inkPrimary text-bgBase font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Send size={15} />
              Préparer l’email
            </button>

            {sentHint && (
              <span className="text-xs font-mono text-accentGreen">
                Votre client mail devrait s’ouvrir.
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
