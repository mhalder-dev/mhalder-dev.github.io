"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import {
  AWARD, CV_SKILLS, DEGREES, EMAIL, JOBS, LINKS, NAME, PAPERS, PLACE, PROJECTS, REFEREES, paperUrl, type Paper,
} from "@/lib/content";
import { SECTIONS, defaults, isDefault, parseOptions, pdfName, type CvKind, type CvOptions } from "@/lib/cv";
import { Icon, IconLink } from "./icon";

const bare = (url: string) => url.replace(/^https?:\/\//, "");
const Out = ({ href, children }: { href: string; children?: ReactNode }) => <a href={href}>{children ?? bare(href)}</a>;

const Authors = ({ names }: { names: string[] }) =>
  names.map((n, i) => (
    <span key={n}>
      {i > 0 && ", "}
      {n === NAME ? <b>{n}</b> : n}
    </span>
  ));

type EntryProps = { title: string; where?: string; when?: string; children?: ReactNode };
const Entry = ({ title, where, when, children }: EntryProps) => (
  <article className="cv-entry">
    <h3>
      {title}
      {where && <span> {where}</span>}
    </h3>
    {when && <time>{when}</time>}
    {children}
  </article>
);
const Points = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((p) => (
      <li key={p}>{p}</li>
    ))}
  </ul>
);

const FOOTSTEPS = Array.from({ length: 74 }, (_, i) => {
  const t = i / 73;
  const y = 10 - Math.sin(t * Math.PI * 1.7) * 6.4 + (i % 2 ? 0.8 : -0.8);
  return { x: (1 + t * 176).toFixed(2), y: y.toFixed(2), filled: t > 0.38 && t < 0.64 };
});

/** The thesis topic as a header: solid steps were seen, open steps were filled in. */
const Footsteps = () => (
  <figure className="cv-steps">
    <svg viewBox="0 0 178 20" role="img" aria-label="A walking path whose missing middle part has been filled in">
      {FOOTSTEPS.map((s) => (
        <circle key={s.x} cx={s.x} cy={s.y} r={s.filled ? 0.66 : 0.8} data-filled={s.filled} />
      ))}
    </svg>
    <figcaption>Solid steps were seen, open steps were filled in: the problem my thesis worked on.</figcaption>
  </figure>
);

const IN = [["REST", 7], ["gRPC", 21], ["SOAP", 35]] as const;
const OUT = [["Search", 3], ["Booking", 15], ["Ticketing", 27], ["Refunds", 39]] as const;
const OneApi = () => (
  <svg className="cv-hub" viewBox="0 0 180 42" role="img" aria-label="REST, gRPC and SOAP systems meet in one API that offers search, booking, ticketing and refunds">
    {IN.map(([name, y]) => (
      <g key={name}>
        <path d={`M20 ${y}H34C52 ${y} 50 21 70 21`} />
        <circle cx="20" cy={y} r="1.7" />
        <text x="0" y={y + 1.7}>{name}</text>
      </g>
    ))}
    {OUT.map(([name, y]) => (
      <g key={name} data-out="">
        <path d={`M111 21C130 21 128 ${y} 146 ${y}H154`} />
        <circle cx="154" cy={y} r="1.7" />
        <text x="158.500" y={y + 1.7}>{name}</text>
      </g>
    ))}
    <rect x="69" y="11.500" width="42" height="19" rx="9.500" />
    <text x="90" y="20.300" textAnchor="middle" className="cv-hub-name">One API</text>
    <text x="90" y="25.700" textAnchor="middle" className="cv-hub-note">.NET microservices</text>
  </svg>
);

const papers = Object.values(PAPERS) as Paper[];
const code = papers.find((p) => p.code)!.code!;

const Degree = ({ d, note }: { d: (typeof DEGREES)[number]; note?: string }) => (
  <Entry title={d.title} where={`at ${d.where}`} when={d.when}>
    <p>
      <b>{d.grade}</b>. {note ?? d.note}
    </p>
  </Entry>
);

const Skills = () => (
  <div className="cv-skills">
    {CV_SKILLS.map((g) => (
      <p key={g.group}>
        <b>{g.group}</b>
        {g.items.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </p>
    ))}
  </div>
);

const Job = ({ job }: { job: (typeof JOBS)["engineer"] }) => (
  <Entry title={job.title} where={`at ${job.where}`} when={job.when}>
    <Points items={job.points} />
  </Entry>
);

const BODY: { [K in CvKind]: Record<keyof (typeof SECTIONS)[K], (o: CvOptions) => ReactNode> } = {
  academic: {
    summary: (o) => (
      <p>
        My research interest is machine learning and its applications in different fields. My published work fills gaps in pedestrian
        trajectories, reduces mode collapse in generative adversarial networks, and uses clustering to help classify big data.
        {o.seeking && ` I am applying for ${o.seeking}.`}
      </p>
    ),
    education: () => DEGREES.map((d) => <Degree key={d.title} d={d} />),
    papers: () => (
      <ol className="cv-papers">
        {papers.map((p) => (
          <li key={p.doi}>
            <h3>{p.title}</h3>
            <p>
              <Authors names={p.authors} />
            </p>
            <p>
              <i>{p.venue}</i>, {p.detail}, {p.year}.
            </p>
            <p>
              <Out href={paperUrl(p)} />
              {p.code && (
                <span className="cv-code">
                  Code: <Out href={p.code} />
                </span>
              )}
            </p>
          </li>
        ))}
      </ol>
    ),
    teaching: () => <Job job={JOBS.lecturer} />,
    work: () => <Job job={JOBS.engineer} />,
    award: () => <Entry title={AWARD.title} when={AWARD.when}><p>{AWARD.where}</p></Entry>,
    skills: () => <Skills />,
    references: (o) => (
      <div className="cv-referees">
        {REFEREES.map((r, i) => (
          <p key={r.name}>
            <b>{r.name}</b>
            <span>{r.role}</span>
            <span>{r.where}</span>
            {o.emails[i] && <Out href={`mailto:${o.emails[i]}`}>{o.emails[i]}</Out>}
          </p>
        ))}
      </div>
    ),
  },
  industry: {
    summary: () => (
      <p>
        I connect airline systems that speak different protocols and put them behind one API. I have worked on a multi-tenant flight-booking
        platform since January 2025, after teaching computer science at university.
      </p>
    ),
    work: () => (
      <>
        <Job job={JOBS.engineer} />
        <Job job={JOBS.lecturer} />
      </>
    ),
    projects: () =>
      PROJECTS.slice(0, 3).map((p) => (
        <Entry key={p.id} title={p.title} where={`in ${p.built}`}>
          <p>{p.text}</p>
        </Entry>
      )),
    skills: () => <Skills />,
    education: () => <Degree d={DEGREES[0]} note={`${AWARD.title} ${AWARD.when}.`} />,
    papers: () => (
      <p>
        Four peer-reviewed papers in deep learning and data classification, one as first author, published by MDPI, Springer and IEEE from
        2023 to 2025. <Out href={LINKS.scholar}>See Google Scholar</Out>. PyTorch code for the trajectory papers: <Out href={code} />
      </p>
    ),
  },
};

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const key = (kind: CvKind) => `cv-${kind}`;

/** Used when the browser blocks storage: the editor still works, it just forgets on reload. */
const unsaved = new Map<CvKind, string | null>();
const read = (kind: CvKind) => {
  if (unsaved.has(kind)) return unsaved.get(kind)!;
  try {
    return localStorage.getItem(key(kind));
  } catch {
    return null;
  }
};
const write = (kind: CvKind, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key(kind));
    else localStorage.setItem(key(kind), value);
    unsaved.delete(kind);
  } catch {
    unsaved.set(kind, value);
  }
};

function useOptions(kind: CvKind) {
  const saved = useSyncExternalStore(
    subscribe,
    () => read(kind),
    () => null,
  );
  const save = (o: CvOptions) => {
    write(kind, isDefault(kind, o) ? null : JSON.stringify(o));
    listeners.forEach((fn) => fn());
  };
  return [parseOptions(kind, saved), save] as const;
}

function Editor({ kind, options, save }: { kind: CvKind; options: CvOptions; save: (o: CvOptions) => void }) {
  const toggle = (id: string) =>
    save({ ...options, hidden: Object.keys(SECTIONS[kind]).filter((s) => (s === id) !== options.hidden.includes(s)) });
  return (
    <form className="cv-editor" onSubmit={(e) => e.preventDefault()} aria-label="Change this copy">
      <fieldset>
        <legend>Sections</legend>
        {Object.entries(SECTIONS[kind]).map(([id, name]) => (
          <label key={id}>
            <input type="checkbox" checked={!options.hidden.includes(id)} onChange={() => toggle(id)} />
            {name}
          </label>
        ))}
      </fieldset>
      <fieldset className="cv-fields">
        <legend>Only in your copy</legend>
        <label>
          Phone
          <input type="tel" value={options.phone} onChange={(e) => save({ ...options, phone: e.target.value })} />
        </label>
        {kind === "academic" && (
          <label>
            Applying for
            <input
              value={options.seeking}
              placeholder="a PhD position in computer vision"
              onChange={(e) => save({ ...options, seeking: e.target.value })}
            />
          </label>
        )}
        {kind === "academic" &&
          !options.hidden.includes("references") &&
          REFEREES.map((r, i) => (
            <label key={r.name}>
              Email of {r.name}
              <input
                type="email"
                value={options.emails[i]}
                onChange={(e) => save({ ...options, emails: options.emails.map((m, k) => (k === i ? e.target.value : m)) })}
              />
            </label>
          ))}
        <p>These stay in this browser. Visitors never see them.</p>
        <button type="button" onClick={() => save(defaults(kind))} disabled={isDefault(kind, options)}>
          Start again
        </button>
      </fieldset>
    </form>
  );
}

export function Cv({ kind }: { kind: CvKind }) {
  const [options, save] = useOptions(kind);
  const [editing, setEditing] = useState(false);
  const academic = kind === "academic";
  const body: Record<string, (o: CvOptions) => ReactNode> = BODY[kind];

  return (
    <div className="cv">
      <header className="cv-tools">
        <IconLink name="home" label="Home" href="/" />
        <nav aria-label="CV format" className="tabs">
          <Link href="/cv/academic/" aria-current={academic ? "page" : undefined}>
            Academic
          </Link>
          <Link href="/cv/industry/" aria-current={academic ? undefined : "page"}>
            Industry
          </Link>
        </nav>
        <button type="button" className="icon-button" aria-label="Change this copy" data-tip="Change this copy" aria-expanded={editing} onClick={() => setEditing(!editing)}>
          <Icon name="edit" />
        </button>
        {isDefault(kind, options) ? (
          <a className="action" href={`/cv/${pdfName(kind)}`} download>
            <Icon name="download" />
            Download PDF
          </a>
        ) : (
          <button type="button" className="action" onClick={() => window.print()}>
            <Icon name="download" />
            Save as PDF
          </button>
        )}
      </header>
      {editing && <Editor kind={kind} options={options} save={save} />}
      <main className={`cv-sheet cv-${kind}`}>
        <header className="cv-head">
          <div>
            <h1>{NAME}</h1>
            <p>{academic ? "Machine learning and computer vision" : "Backend engineer, .NET microservices"}</p>
          </div>
          <address>
            <Out href={`mailto:${EMAIL}`}>{EMAIL}</Out>
            {options.phone && <Out href={`tel:${options.phone.replace(/[^+\d]/g, "")}`}>{options.phone}</Out>}
            <span>{PLACE}</span>
            {academic && <Out href={LINKS.scholar}>Google Scholar</Out>}
            <Out href={LINKS.website} />
            <Out href={LINKS.github} />
            <Out href={LINKS.linkedin} />
          </address>
        </header>
        {academic && <Footsteps />}
        {Object.entries(SECTIONS[kind])
          .filter(([id]) => !options.hidden.includes(id))
          .map(([id, name]) => (
            <section key={id} data-section={id}>
              {(academic || id !== "summary") && <h2>{name}</h2>}
              {body[id](options)}
              {!academic && id === "summary" && <OneApi />}
            </section>
          ))}
      </main>
    </div>
  );
}
