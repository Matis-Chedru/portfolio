import { ExternalLink, Mail, Phone } from 'lucide-react';

export default function CVDocument({ profile, config }) {
  const { identity, education, experiences, languages, interests } = profile;
  const projects = config.selectedProjectIds
    .map((id) => profile.projects[id])
    .filter(Boolean);

  const skillRows = profile.skillGroups.map((group) => ({
    ...group,
    items: config.prioritySkills?.[group.id] ?? group.items,
  }));

  return (
    <article className="mx-auto w-full max-w-[210mm] min-h-[297mm] bg-white px-7 py-6 sm:px-[14mm] sm:py-[11mm] text-zinc-900 shadow-2xl rounded-xl print:rounded-none print:m-0 print:w-[210mm] print:min-h-[297mm] print:h-[297mm] print:px-[14mm] print:py-[11mm] print:shadow-none flex flex-col justify-between">
      <div>
        <header className="border-b-2 border-zinc-900 pb-3.5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
            <div>
              <h1 className="font-sans text-[26px] font-bold tracking-tight text-zinc-950 leading-none">
                {identity.firstName} <span className="uppercase">{identity.lastName}</span>
              </h1>
              <p className="mt-1.5 text-[13.5px] font-semibold text-[#b32b78]">
                {config.targetRole}
              </p>
            </div>
            <div className="sm:text-right font-mono text-[10.5px] text-zinc-600 space-y-0.5">
              <p>
                {identity.city} - {identity.license}
              </p>
              <div>
                <a
                  href={`https://${identity.github}`}
                  className="inline-flex items-center gap-1 hover:text-[#b32b78]"
                >
                  {identity.github}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
              <div>
                <a
                  href={`https://${identity.linkedin}`}
                  className="inline-flex items-center gap-1 hover:text-[#b32b78]"
                >
                  {identity.linkedin}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-zinc-600">
            <a href={`mailto:${identity.email}`} className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#277e16]" />
              <span>{identity.email}</span>
            </a>
            <a
              href={`tel:${identity.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5"
            >
              <Phone className="h-3.5 w-3.5 text-[#277e16]" />
              <span>{identity.phone}</span>
            </a>
          </div>

          <p className="mt-3 text-[11.2px] leading-[1.45] text-zinc-700">
            {config.summary}
          </p>
        </header>

        <section className="mt-4">
          <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78] border-b border-zinc-200 pb-1">
            Compétences techniques
          </h2>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
            {skillRows.map((group) => (
              <div key={group.id}>
                <p className="text-[11px] font-semibold text-zinc-900">{group.label}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-800"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78] border-b border-zinc-200 pb-1">
            Projets informatiques
          </h2>
          <div className="mt-2.5 space-y-3">
            {projects.map((project) => (
              <div key={project.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-sans text-[12.2px] font-semibold text-zinc-950">
                    {project.title}
                  </h3>
                  <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                    {project.period}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10.5px] text-zinc-500">{project.context}</span>
                  <div className="flex flex-wrap gap-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-[#eef7ec] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[#216b13]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <ul className="mt-1 space-y-0.5 text-[10.8px] leading-[1.4] text-zinc-700 list-disc pl-4">
                  {project.highlights.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78] border-b border-zinc-200 pb-1">
            Formation
          </h2>
          <div className="mt-2 space-y-1.5">
            {education.map((item, index) => (
              <div key={index} className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[11.2px] font-semibold text-zinc-900">
                    {item.degree}{' '}
                    <span className="font-normal text-zinc-600">- {item.school}</span>
                  </p>
                  <p className="text-[10.2px] text-zinc-500">{item.details}</p>
                </div>
                <span className="font-mono text-[9.8px] text-zinc-500 shrink-0">
                  {item.period}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-5 border-t border-zinc-200 pt-3">
        <section className="sm:col-span-7">
          <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78]">
            Expériences professionnelles
          </h2>
          <div className="mt-1.5 space-y-2">
            {experiences.map((exp, index) => (
              <div key={index}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[11px] font-semibold text-zinc-900">{exp.role}</p>
                  <span className="font-mono text-[9.5px] text-zinc-500 shrink-0">
                    {exp.period}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-500">{exp.company}</p>
                <p className="mt-0.5 text-[10.2px] leading-[1.35] text-zinc-700">
                  {exp.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="sm:col-span-5 space-y-2.5 sm:border-l border-zinc-200 sm:pl-4">
          <div>
            <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78]">
              Langues
            </h2>
            <ul className="mt-1 space-y-0.5 text-[10.2px] text-zinc-700">
              {languages.map((lang) => (
                <li key={lang.name}>
                  <span className="font-semibold text-zinc-900">{lang.name} :</span> {lang.level}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78]">
              Centres d’intérêt
            </h2>
            <ul className="mt-1 space-y-0.5 text-[10.2px] text-zinc-700">
              {interests.slice(0, 3).map((interest) => (
                <li key={interest}>- {interest}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </article>
  );
}
