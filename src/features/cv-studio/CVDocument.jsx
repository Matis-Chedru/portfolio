import { useMemo } from 'react';
import { ExternalLink, Globe, Mail, Phone } from 'lucide-react';

// Minimal ISO/IEC 18004 QR Code encoder (Byte mode, EC Level L, Versions 2 & 3, up to 53 bytes)
const QR_SPECS = [
  { version: 2, size: 25, dataCw: 34, ecCw: 10, align: [6, 18] },
  { version: 3, size: 29, dataCw: 55, ecCw: 15, align: [6, 22] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsRemainder(data, ecCount) {
  let gen = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array(gen.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], factor);
    }
    gen = next;
  }

  const msg = new Uint8Array(data.length + ecCount);
  msg.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef === 0) continue;
    for (let j = 1; j < gen.length; j++) {
      msg[i + j] ^= gfMul(gen[j], coef);
    }
  }
  return msg.slice(data.length);
}

function getFormatBitsL(mask) {
  const data = (0b01 << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function encodeQrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const spec = QR_SPECS.find((s) => bytes.length + 2 <= s.dataCw);
  if (!spec) return null;

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  pushBits(0, Math.min(4, spec.dataCw * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.dataCw);
  for (let i = 0; i < bits.length / 8; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bits[i * 8 + b];
    data[i] = val;
  }
  let padIdx = bits.length / 8;
  const pads = [0xec, 0x11];
  for (let p = 0; padIdx < spec.dataCw; p++, padIdx++) {
    data[padIdx] = pads[p & 1];
  }

  const ec = rsRemainder(data, spec.ecCw);
  const codewords = new Uint8Array(spec.dataCw + spec.ecCw);
  codewords.set(data);
  codewords.set(ec, spec.dataCw);

  const n = spec.size;
  const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
  const reserved = Array.from({ length: n }, () => new Uint8Array(n));

  const setFixed = (r, c, dark) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    grid[r][c] = dark ? 1 : 0;
    reserved[r][c] = 1;
  };

  const placeFinder = (tr, tc) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || c < 0 || r >= n || c >= n) continue;
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFixed(r, c, inside && (border || core));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  for (let i = 8; i < n - 8; i++) {
    setFixed(6, i, i % 2 === 0);
    setFixed(i, 6, i % 2 === 0);
  }

  const [a0, a1] = spec.align;
  for (const ar of [a0, a1]) {
    for (const ac of [a0, a1]) {
      if (reserved[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFixed(ar + dr, ac + dc, dist === 2 || dist === 0);
        }
      }
    }
  }

  // Reserve format info strips + dark module
  for (let i = 0; i <= 8; i++) {
    if (!reserved[8][i]) setFixed(8, i, false);
    if (!reserved[i][8]) setFixed(i, 8, false);
  }
  for (let i = n - 8; i < n; i++) {
    if (!reserved[8][i]) setFixed(8, i, false);
    if (!reserved[i][8]) setFixed(i, 8, false);
  }
  setFixed(n - 8, 8, true);

  // Place data bits in zigzag
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < n; i++) {
      const r = upward ? n - 1 - i : i;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (reserved[r][c]) continue;
        const bit =
          bitIdx < totalBits
            ? (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1
            : 0;
        grid[r][c] = bit;
        bitIdx++;
      }
    }
    upward = !upward;
  }

  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  const writeFormat = (mGrid, mask) => {
    const fmt = getFormatBitsL(mask);
    const bit = (i) => (fmt >> i) & 1;
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    for (let i = 0; i < 15; i++) {
      const [r, c] = coords1[i];
      mGrid[r][c] = bit(14 - i);
    }
    for (let i = 0; i < 7; i++) mGrid[n - 1 - i][8] = bit(14 - i);
    for (let i = 0; i < 8; i++) mGrid[8][n - 8 + i] = bit(7 - i);
  };

  let bestGrid = null;
  let bestScore = Infinity;

  for (let m = 0; m < 8; m++) {
    const candidate = grid.map((row) => Int8Array.from(row));
    const fn = maskFns[m];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!reserved[r][c] && fn(r, c)) {
          candidate[r][c] ^= 1;
        }
      }
    }
    writeFormat(candidate, m);

    // Simple penalty evaluation (adjacent runs + balance)
    let score = 0;
    let darkCount = 0;
    for (let r = 0; r < n; r++) {
      let runH = 1;
      let runV = 1;
      for (let c = 0; c < n; c++) {
        if (candidate[r][c]) darkCount++;
        if (c > 0) {
          if (candidate[r][c] === candidate[r][c - 1]) {
            runH++;
            if (runH === 5) score += 3;
            else if (runH > 5) score += 1;
          } else runH = 1;

          if (candidate[c][r] === candidate[c - 1][r]) {
            runV++;
            if (runV === 5) score += 3;
            else if (runV > 5) score += 1;
          } else runV = 1;
        }
      }
    }
    const ratio = Math.abs((darkCount * 100) / (n * n) - 50);
    score += Math.floor(ratio / 5) * 10;

    if (score < bestScore) {
      bestScore = score;
      bestGrid = candidate;
    }
  }

  return bestGrid;
}

function MiniQrBadge({ url, displayLabel }) {
  const matrix = useMemo(() => encodeQrMatrix(url), [url]);

  if (!matrix) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[9px] text-zinc-700">
        <Globe className="h-3 w-3 text-[#277e16] shrink-0" />
        <span className="truncate">{displayLabel}</span>
      </div>
    );
  }

  const size = matrix.length;
  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c] === 1) {
        cells.push(`M${c} ${r}h1v1h-1z`);
      }
    }
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white p-1.5 hover:border-zinc-400 transition-colors"
      title={`Ouvrir ${displayLabel}`}
    >
      <svg
        viewBox={`-2 -2 ${size + 4} ${size + 4}`}
        className="h-11 w-11 shrink-0"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`QR code vers ${displayLabel}`}
      >
        <rect x="-2" y="-2" width={size + 4} height={size + 4} fill="#ffffff" />
        <path d={cells.join('')} fill="#18181b" />
      </svg>
      <div className="min-w-0 leading-tight">
        <p className="font-mono text-[8.5px] uppercase tracking-wider text-zinc-500">
          Portfolio en ligne
        </p>
        <p className="font-mono text-[9.5px] font-semibold text-zinc-800 break-all">
          {displayLabel}
        </p>
      </div>
    </a>
  );
}

export default function CVDocument({
  profile,
  config,
  selectedProjectIds,
  showPhone = true,
}) {
  const { identity, education, experiences, languages, interests } = profile;
  const projectIds = selectedProjectIds ?? config.selectedProjectIds;
  const projects = projectIds.map((id) => profile.projects[id]).filter(Boolean);

  const skillRows = profile.skillGroups.map((group) => ({
    ...group,
    items: config.prioritySkills?.[group.id] ?? group.items,
  }));

  const portfolioTarget = useMemo(() => {
    const defaultUrl = identity.websiteUrl || 'https://matis-chedru.fr';
    const defaultLabel = identity.website || 'matis-chedru.fr';
    if (
      typeof window !== 'undefined' &&
      /^https?:\/\//.test(window.location.origin) &&
      !/^(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
        window.location.hostname
      )
    ) {
      return {
        url: window.location.origin,
        label: window.location.host,
      };
    }
    return {
      url: defaultUrl,
      label: defaultLabel,
    };
  }, [identity.website, identity.websiteUrl]);

  return (
    <article className="cv-print-sheet mx-auto w-full max-w-[210mm] min-h-[297mm] bg-white px-7 py-6 sm:px-[14mm] sm:py-[11mm] text-zinc-900 shadow-2xl rounded-xl print:rounded-none print:m-0 print:w-[210mm] print:min-h-[297mm] print:h-[297mm] print:px-[14mm] print:py-[11mm] print:shadow-none flex flex-col justify-between">
      <div>
        <header className="border-b-2 border-zinc-900 pb-3.5">
          <div className="flex flex-col sm:flex-row print:flex-row sm:items-baseline print:items-baseline justify-between gap-3">
            <div>
              <h1 className="font-sans text-[26px] font-bold tracking-tight text-zinc-950 leading-none">
                {identity.firstName} <span className="uppercase">{identity.lastName}</span>
              </h1>
              <p className="mt-1.5 text-[13.5px] font-semibold text-[#b32b78]">
                {config.targetRole}
              </p>
            </div>
            <div className="sm:text-right print:text-right font-mono text-[10.5px] text-zinc-600 space-y-0.5">
              <p>
                {identity.city} - {identity.license}
              </p>
              <div>
                <a
                  href={`https://${identity.github}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#b32b78]"
                >
                  {identity.github}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
              <div>
                <a
                  href={`https://${identity.linkedin}`}
                  target="_blank"
                  rel="noreferrer"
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
            {showPhone && (
              <a
                href={`tel:${identity.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5 text-[#277e16]" />
                <span>{identity.phone}</span>
              </a>
            )}
          </div>

          <p className="mt-3 text-[11.2px] leading-[1.45] text-zinc-700">
            {config.summary}
          </p>
        </header>

        <section className="mt-4">
          <h2 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#b32b78] border-b border-zinc-200 pb-1">
            Compétences techniques
          </h2>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-5 gap-y-2">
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
          <div className="mt-2.5 space-y-2.5">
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
                <ul className="mt-1 space-y-0.5 text-[10.8px] print:text-[10.8px] leading-[1.38] text-zinc-700 list-disc pl-4">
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

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-5 border-t border-zinc-200 pt-3">
        <section className="sm:col-span-7 print:col-span-7 flex flex-col justify-between gap-3">
          <div>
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
          </div>

          <div className="pt-1">
            <MiniQrBadge url={portfolioTarget.url} displayLabel={portfolioTarget.label} />
          </div>
        </section>

        <section className="sm:col-span-5 print:col-span-5 space-y-2.5 sm:border-l print:border-l border-zinc-200 sm:pl-4 print:pl-4">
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
              {interests.map((interest) => (
                <li key={interest}>- {interest}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </article>
  );
}
