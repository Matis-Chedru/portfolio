import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/BrandIcons';
import { profileData } from '../data/profile';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { trackEvent } from '../utils/analytics';

const INITIAL_FORM = {
  name: '',
  email: '',
  company: '',
  subject: '',
  message: '',
  website: '',
};

function copyTextFallback(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function Contact() {
  useDocumentTitle('Contact');

  const [copyStatus, setCopyStatus] = useState('idle'); // 'idle' | 'copied' | 'error'
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);

  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scheduleCopyReset = () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      copyTimerRef.current = null;
    }, 2400);
  };

  const handleCopyEmail = async () => {
    const email = profileData.identity.email;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(email);
        setCopyStatus('copied');
      } else if (copyTextFallback(email)) {
        setCopyStatus('copied');
      } else {
        setCopyStatus('error');
      }
    } catch {
      if (copyTextFallback(email)) {
        setCopyStatus('copied');
      } else {
        setCopyStatus('error');
      }
    }
    scheduleCopyReset();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (submitError) setSubmitError('');
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      form.subject.trim() || `Contact portfolio : ${form.name.trim() || 'Nouveau message'}`
    );
    const companyLine = form.company.trim() ? `\nOrganisation : ${form.company.trim()}` : '';
    const body = encodeURIComponent(
      `Bonjour Matis,\n\n${form.message.trim()}\n\n${form.name.trim()}${companyLine}${
        form.email.trim() ? `\nEmail : ${form.email.trim()}` : ''
      }`
    );
    return `mailto:${profileData.identity.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setShowMailtoFallback(false);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.company.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json().catch(() => ({}))
        : {};

      if (res.status === 429) {
        setSubmitError(
          data.error ||
            'Trop de messages envoyés en peu de temps. Réessayez dans quelques minutes ou écrivez-moi directement par email.'
        );
        setShowMailtoFallback(true);
        return;
      }

      if (!res.ok || !contentType.includes('application/json')) {
        if (res.status >= 400 && res.status < 500 && data.error) {
          setSubmitError(data.error);
        } else {
          setSubmitError(
            'Le serveur de contact est indisponible pour le moment. Vous pouvez m’envoyer votre message directement par email.'
          );
          setShowMailtoFallback(true);
        }
        return;
      }

      setSubmitSuccess(true);
      setForm(INITIAL_FORM);
    } catch {
      setSubmitError(
        'Impossible de joindre le serveur. Vous pouvez ouvrir votre messagerie avec votre texte déjà prêt.'
      );
      setShowMailtoFallback(true);
    } finally {
      setSubmitting(false);
    }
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
          Me contacter
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
          Contact
        </h1>
        <p className="max-w-2xl text-inkSecondary text-sm sm:text-base leading-relaxed">
          Je cherche un <strong>stage de développeur (avril à juillet 2027)</strong> ou une <strong>alternance (2027-2028)</strong> autour de Montpellier ou en hybride. Vous pouvez m’écrire ici directement pour parler d’un poste ou d’un projet.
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
                {copyStatus === 'copied' ? (
                  <>
                    <Check size={14} className="text-accentGreen" /> Copié
                  </>
                ) : copyStatus === 'error' ? (
                  <>
                    <AlertCircle size={14} className="text-red-600 dark:text-red-400" /> Erreur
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
                  {profileData.identity.location}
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
                onClick={() => trackEvent('outbound_linkedin', '/contact')}
                className="p-3.5 rounded-xl bg-bgElevated/75 border border-borderSubtle hover:border-accentPink/60 transition-colors flex items-center gap-3"
              >
                <LinkedinIcon size={18} className="text-accentPink shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-inkPrimary">LinkedIn</p>
                  <p className="text-xs font-mono text-inkMuted truncate">
                    {profileData.identity.linkedin}
                  </p>
                </div>
              </a>

              <a
                href={profileData.identity.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('outbound_github', '/contact')}
                className="p-3.5 rounded-xl bg-bgElevated/75 border border-borderSubtle hover:border-accentGreen/60 transition-colors flex items-center gap-3"
              >
                <GithubIcon size={18} className="text-accentGreen shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-inkPrimary">GitHub</p>
                  <p className="text-xs font-mono text-inkMuted truncate">
                    {profileData.identity.github}
                  </p>
                </div>
              </a>

              <Link
                to="/cv"
                className="p-3.5 rounded-xl bg-bgElevated/75 border border-borderSubtle hover:border-borderStrong transition-colors flex items-center gap-3"
              >
                <FileText size={18} className="text-inkPrimary shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-inkPrimary">CV Studio (PDF)</p>
                  <p className="text-xs font-mono text-inkMuted">
                    Consulter et exporter mon CV
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 surface-card p-6 sm:p-8">
          {submitSuccess ? (
            <div className="py-8 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-accentGreen/15 border border-accentGreen/40 flex items-center justify-center">
                <CheckCircle2 size={24} className="text-accentGreen" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl font-bold text-inkPrimary">
                  Message envoyé et enregistré
                </h2>
                <p className="text-sm text-inkSecondary max-w-md mx-auto">
                  Merci pour votre message. Il est bien arrivé dans ma boîte de réception, je vous réponds dès que possible.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitSuccess(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-bgElevated border border-borderStrong text-xs font-mono text-inkPrimary hover:border-accentGreen transition-colors cursor-pointer"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 relative">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-inkPrimary flex items-center gap-2">
                  <Mail size={20} className="text-accentGreen" />
                  Envoyer un message
                </h2>
              </div>

              {/* Honeypot field against bots */}
              <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px overflow-hidden opacity-0 pointer-events-none"
              >
                <label htmlFor="contact-website">Site web</label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 block">
                  <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                    Nom *
                  </span>
                  <input
                    type="text"
                    name="name"
                    required
                    maxLength={120}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Votre nom"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                    Email *
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    maxLength={180}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="vous@exemple.fr"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 block">
                  <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                    Entreprise (OPTIONNEL)
                  </span>
                  <input
                    type="text"
                    name="company"
                    maxLength={120}
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Entreprise, équipe ou école"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
                  />
                </label>

                <label className="space-y-1.5 block">
                  <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                    Objet *
                  </span>
                  <input
                    type="text"
                    name="subject"
                    required
                    maxLength={180}
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Stage, alternance, projet..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors"
                  />
                </label>
              </div>

              <label className="space-y-1.5 block">
                <span className="text-xs font-mono uppercase tracking-wider text-inkSecondary">
                  Message *
                </span>
                <textarea
                  name="message"
                  required
                  rows={5}
                  maxLength={3000}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Bonjour Matis, je vous contacte au sujet d’un stage ou d’un projet..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-bgBase border border-borderStrong text-sm text-inkPrimary placeholder:text-inkMuted focus:outline-none focus:border-accentGreen transition-colors resize-y"
                />
              </label>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 space-y-2"
                >
                  <p className="text-xs sm:text-sm font-medium text-red-600 dark:text-red-400">
                    {submitError}
                  </p>
                  {showMailtoFallback && (
                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-inkPrimary underline hover:text-accentPink"
                    >
                      <ExternalLink size={13} />
                      Ouvrir mon client mail avec ce message
                    </a>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accentGreen text-onAccentGreen font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      Envoyer le message
                    </>
                  )}
                </button>
              </div>

              <p className="text-[11px] text-inkMuted leading-relaxed pt-1 border-t border-borderSubtle">
                Les informations servent uniquement à vous répondre. Elles ne sont ni partagées ni réutilisées ailleurs. En savoir plus dans les{' '}
                <Link to="/mentions-legales" className="underline hover:text-inkPrimary">
                  mentions légales et confidentialité
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
