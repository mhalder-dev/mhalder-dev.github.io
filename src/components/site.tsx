"use client";

import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";
import { COURSES, DEGREES, JOBS, PROJECTS, STACK, TOPICS, WORK, paperUrl, type Item, type Topic } from "@/lib/content";
import LOGOS from "@/lib/logos.json";
import type { Shape } from "@/lib/shapes";
import { Contact } from "./contact";
import { DotPicture, PORTRAIT } from "./dot-picture";
import { Icon, IconLink } from "./icon";
import { ThemePicker } from "./theme-picker";
import { setHash, useHash } from "./use-hash";

type Show = (shape: Shape) => void;

/** Pointing at, tapping or tabbing into an entry turns the dots into its picture. */
const Entry = ({ shape, show, children }: { shape: Shape; show: Show; children: ReactNode }) => (
  <li onPointerEnter={() => show(shape)} onFocus={() => show(shape)}>
    {children}
  </li>
);

const Items = ({ items, show }: { items: Item[]; show: Show }) => (
  <ul className="list">
    {items.map((w) => (
      <Entry key={w.id} shape={w.shape} show={show}>
        <h3>
          {w.title}
          {w.code && <IconLink name="github" label={`${w.title} on GitHub`} href={w.code} />}
        </h3>
        <p>{w.text}</p>
        {w.built && <p className="small">{w.built}</p>}
      </Entry>
    ))}
  </ul>
);

const Topics = ({ items, show }: { items: Topic[]; show: Show }) => (
  <ul className="list">
    {items.map((t) => (
      <Entry key={t.id} shape={t.shape} show={show}>
        <h3>{t.title}</h3>
        <p>{t.text}</p>
        {t.papers.map((p) => (
          <div key={p.doi} className="paper">
            <p className="small">
              {p.title}. {p.venue}, {p.year}.
            </p>
            <IconLink name="paper" label="Read the paper" href={paperUrl(p)} />
            {p.code && <IconLink name="github" label="See the code" href={p.code} />}
          </div>
        ))}
      </Entry>
    ))}
  </ul>
);

const Action = ({ href, icon, children }: { href: string; icon: "present" | "cv"; children: ReactNode }) => (
  <Link href={href} className="action">
    <Icon name={icon} />
    {children}
  </Link>
);

type View = { id: string; label: string; shape: Shape; body: (show: Show) => ReactNode };

const VIEWS: View[] = [
  {
    id: "me",
    label: "Me",
    shape: PORTRAIT,
    body: () => (
      <>
        <h1>Mithun Halder</h1>
        <p className="lead">I make software, study machine learning and have taught computer science. I live in Dhaka.</p>
        <Contact />
      </>
    ),
  },
  {
    id: "research",
    label: "Research",
    shape: "walks-filled",
    body: (show) => (
      <>
        <h2>What I have researched</h2>
        <p className="lead">Four published papers in machine learning, on three questions.</p>
        <p className="actions">
          <Action href="/present/" icon="present">Present this</Action>
          <Action href="/cv/academic/" icon="cv">Academic CV</Action>
        </p>
        <Topics items={TOPICS} show={show} />
        <p className="note">
          {DEGREES[0].title}, {DEGREES[0].where}, {DEGREES[0].when}. {DEGREES[0].grade}.
        </p>
      </>
    ),
  },
  {
    id: "industry",
    label: "Industry",
    shape: "streams",
    body: (show) => (
      <>
        <h2>What I have worked on in industry</h2>
        <p className="lead">
          {JOBS.engineer.title} at {JOBS.engineer.where}, {JOBS.engineer.when}. I work on the backend, in .NET.
        </p>
        <p className="actions">
          <Action href="/cv/industry/" icon="cv">Industry CV</Action>
        </p>
        <Items items={WORK} show={show} />
        <h3 className="stack-title">What I work with</h3>
        <dl className="stack">
          {STACK.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              {g.items.map((name) => (
                <dd key={name}>
                  <svg viewBox="0 0 24 24" className="icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: LOGOS[name as keyof typeof LOGOS] }} />
                  {name}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    shape: "/objects/silt.webp",
    body: (show) => (
      <>
        <h2>What I have built on my own</h2>
        <Items items={PROJECTS} show={show} />
      </>
    ),
  },
  {
    id: "teaching",
    label: "Teaching",
    shape: "/objects/teaching.webp",
    body: (show) => (
      <>
        <h2>What I have taught</h2>
        <p className="lead">A semester as a lecturer at United International University, where I had been a student.</p>
        <ul className="list courses">
          {COURSES.map((c) => (
            <Entry key={c.title} shape={c.shape} show={show}>
              <h3>{c.title}</h3>
            </Entry>
          ))}
        </ul>
      </>
    ),
  },
];

const openView = (e: MouseEvent, id: string) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  setHash(id, "push");
  // On a phone the tabs stick to the top, so start the new view at its beginning.
  const start = document.querySelector(".dots-picture")!.getBoundingClientRect().bottom + window.scrollY;
  if (window.scrollY > start) window.scrollTo(0, start);
};

export function Site() {
  const hash = useHash();
  const view = VIEWS.find((v) => v.id === hash) ?? VIEWS[0];
  const [pointed, setPointed] = useState<{ view: string; shape: Shape }>();
  const shape = pointed?.view === view.id ? pointed.shape : view.shape;

  return (
    <main className="split">
      <DotPicture shape={shape} />
      <nav aria-label="Main" className="tabs">
        {VIEWS.map((v) => (
          <a key={v.id} href={`#${v.id}`} onClick={(e) => openView(e, v.id)} aria-current={v === view ? "page" : undefined}>
            {v.label}
          </a>
        ))}
      </nav>
      <div className="tools">
        <IconLink name="present" label="Presentation" href="/present/" />
        <IconLink name="cv" label="CV" href={view.id === "industry" ? "/cv/industry/" : "/cv/academic/"} />
        <ThemePicker />
      </div>
      {VIEWS.map((v) => (
        <section key={v.id} className="text" hidden={v !== view} aria-label={v.label}>
          {v.body((s) => setPointed({ view: v.id, shape: s }))}
        </section>
      ))}
    </main>
  );
}
