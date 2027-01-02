import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import { profileData } from '../data/profile';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Legal() {
  useDocumentTitle('Mentions légales & Confidentialité');

  return (
    <div className="w-full max-w-4xl pt-28 md:pt-36 pb-24 flex flex-col gap-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="space-y-4 border-l-2 border-accentGreen pl-5 sm:pl-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-accentGreen flex items-center gap-1.5">
          <ShieldCheck size={14} />
          Informations légales & RGPD
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-inkPrimary">
          Mentions légales & confidentialité
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-inkSecondary leading-relaxed">
          Ce document résume de manière simple qui édite matis-chedru.fr, comment le site est hébergé et ce qui est fait des quelques données traitées.
        </p>
      </motion.div>

      <div className="flex flex-col gap-6">
        <section className="surface-card p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold text-inkPrimary">
            1. Éditeur du site
          </h2>
          <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
            Le site <strong>matis-chedru.fr</strong> est un portfolio personnel et non commercial édité par <strong>Matis Chedru</strong>, particulier et étudiant en BUT Informatique à Montpellier (France).
          </p>
          <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
            Contact direct :{' '}
            <a
              href={`mailto:${profileData.identity.email}`}
              className="text-accentPink hover:underline font-medium"
            >
              {profileData.identity.email}
            </a>{' '}
            ou via le{' '}
            <Link to="/contact" className="text-accentGreen hover:underline font-medium">
              formulaire de contact
            </Link>
            .
          </p>
          <p className="text-xs sm:text-sm text-inkMuted leading-relaxed">
            Conformément à la loi pour la confiance dans l’économie numérique (LCEN, article 6-III-2), l’adresse postale personnelle d’un éditeur non professionnel n’est pas publiée sur le site. Elle peut être communiquée sur demande légitime des autorités compétentes par l’intermédiaire du bureau d’enregistrement.
          </p>
        </section>

        <section className="surface-card p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold text-inkPrimary">
            2. Hébergement & infrastructure
          </h2>
          <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
            Le site et sa base de données sont auto-hébergés en France sur un serveur personnel (Raspberry Pi exécutant l’application sous Docker).
          </p>
          <ul className="space-y-2 text-sm sm:text-[15px] text-inkSecondary leading-relaxed list-disc pl-5">
            <li>
              <strong>Nom de domaine :</strong> enregistré auprès d’<strong>OVH SAS</strong> (2 rue Kellermann, 59100 Roubaix, France).
            </li>
            <li>
              <strong>Réseau & HTTPS :</strong> le trafic est chiffré et routé jusqu’au serveur via <strong>Cloudflare Tunnel</strong> (Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis). Aucun port n’est ouvert directement sur le réseau domestique.
            </li>
          </ul>
        </section>

        <section className="surface-card p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-2xl font-bold text-inkPrimary">
            3. Propriété intellectuelle
          </h2>
          <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
            Les textes de présentation, la conception de l’interface, les démonstrations originales et le code source du portfolio appartiennent à Matis Chedru, à l’exception des bibliothèques open-source utilisées qui restent soumises à leurs licences respectives (React, Three.js, Express, Leaflet, Tailwind CSS, etc.).
          </p>
          <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
            Les photographies affichées dans la galerie Chambre Noire et sur les pages du site sont personnelles. Toute reproduction ou réutilisation sans accord préalable est interdite.
          </p>
        </section>

        <section className="surface-card p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl font-bold text-inkPrimary">
            4. Données personnelles & confidentialité (RGPD)
          </h2>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Formulaire de contact
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Lorsque vous envoyez un message depuis la page Contact, votre nom, votre adresse email, votre entreprise (facultative), l’objet et le contenu du message sont enregistrés dans la base SQLite du serveur afin de pouvoir vous répondre. Ces informations ne sont ni vendues, ni cédées, ni utilisées à des fins commerciales. Elles sont conservées 12 mois maximum ou supprimées plus tôt sur simple demande.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Cookies & stockage local
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Ce site ne dépose aucun cookie publicitaire ni traceur de suivi marketing. Seul le stockage local de votre navigateur (<code className="font-mono text-xs text-accentPink">localStorage</code>) est utilisé pour mémoriser des préférences fonctionnelles : thème choisi (sombre, clair ou mode secret), progression des easter eggs et meilleurs scores locaux des mini-jeux (IUT Guessr et Blackjack). Vous pouvez effacer ces données à tout moment depuis les réglages de votre navigateur.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Mesure d’audience sans cookie
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Le site mesure sa fréquentation en interne (pages vues, provenance, pays transmis par Cloudflare, type d’appareil et navigateur) sans déposer de cookie ni faire appel à une régie publicitaire. Les visiteurs uniques quotidiens sont estimés via un hachage HMAC renouvelé chaque jour : l’adresse IP n’est jamais enregistrée en base. Ces statistiques sont purgées automatiquement au bout de 90 jours.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Classement des mini-jeux
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Pour enregistrer un score dans IUT Guessr ou Blackjack, seul un pseudo libre est demandé (aucun email ni mot de passe obligatoire). Un jeton aléatoire est stocké dans le navigateur pour protéger ce pseudo, avec un code PIN à 4 chiffres optionnel (haché en base) pour le retrouver sur un autre appareil. Tout pseudo ou score peut être supprimé sur simple demande.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Sécurité & métadonnées photo
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Pour limiter le spam et les tentatives de connexion répétées, l’adresse IP transmise par Cloudflare est conservée uniquement en mémoire vive sur une fenêtre glissante de 15 minutes, puis effacée. Elle n’est pas stockée en base de données. Par ailleurs, chaque photo importée dans la galerie passe par un traitement serveur qui supprime automatiquement les métadonnées EXIF sensibles (comme la géolocalisation GPS) avant sauvegarde.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Services tiers
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Le site fait appel à Cloudflare pour la résolution DNS, la protection réseau et le tunnel HTTPS (ainsi que des statistiques agrégées sans cookie si activées). Les polices d’écriture sont chargées depuis Google Fonts, et les tuiles cartographiques d’OpenStreetMap ou Esri ne sont appelées que lorsque vous ouvrez le mini-jeu IUT Guessr.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-bold text-inkPrimary">
              Vos droits
            </h3>
            <p className="text-sm sm:text-[15px] text-inkSecondary leading-relaxed">
              Conformément au RGPD et à la loi Informatique et Libertés, vous disposez d’un droit d’accès, de rectification, d’effacement et d’opposition sur les données que vous avez transmises. Pour l’exercer, écrivez à{' '}
              <a
                href={`mailto:${profileData.identity.email}`}
                className="text-accentPink hover:underline font-medium"
              >
                {profileData.identity.email}
              </a>{' '}
              (réponse sous 30 jours). Si vous estimez que vos droits ne sont pas respectés, vous pouvez contacter la{' '}
              <a
                href="https://www.cnil.fr"
                target="_blank"
                rel="noreferrer"
                className="text-accentGreen hover:underline font-medium"
              >
                CNIL
              </a>
              .
            </p>
          </div>
        </section>

        <section className="surface-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-wider text-inkMuted">
              Dernière mise à jour
            </p>
            <p className="text-sm font-medium text-inkPrimary">
              2 janvier 2027
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-borderStrong bg-bgElevated/70 text-xs sm:text-sm font-medium text-inkSecondary hover:text-inkPrimary transition-colors"
            >
              <ArrowLeft size={15} />
              Accueil
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accentGreen text-onAccentGreen text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Mail size={15} />
              Me contacter
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
