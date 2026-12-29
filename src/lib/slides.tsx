import type { ReactNode } from "react";
import { Contact } from "@/components/contact";
import { IconLink } from "@/components/icon";
import { COURSES, DEGREES, JOBS, NAME, PAPERS, RESULTS, WORK, paperUrl, type Paper, type Result } from "./content";
import type { Shape } from "./shapes";

export type Slide = { id: string; title: string; shape: Shape; body: ReactNode };

const Table = ({ result }: { result: Result }) => (
  <table className="result">
    <caption>{result.unit}</caption>
    <tbody>
      {result.rows.map((r) => (
        <tr key={r.name} data-ours={r.ours}>
          <th scope="row">{r.name}</th>
          <td>{r.value}</td>
        </tr>
      ))}
    </tbody>
    <tfoot>
      <tr>
        <td colSpan={2}>{result.source}</td>
      </tr>
    </tfoot>
  </table>
);

const Steps = ({ items }: { items: [string, string][] }) => (
  <ol className="steps">
    {items.map(([head, text]) => (
      <li key={head}>
        <strong>{head}</strong> {text}
      </li>
    ))}
  </ol>
);

/** One talk, in order. The dots on the right act out each step. */
export const SLIDES: Slide[] = [
  {
    id: "title",
    title: NAME,
    shape: "/me/bust.webp",
    body: <p>Machine learning and computer vision</p>,
  },
  {
    id: "path",
    title: "How I got here",
    shape: "/me/arms.webp",
    body: (
      <dl className="path">
        <dt>{DEGREES[0].when}</dt>
        <dd>
          <strong>{DEGREES[0].title}</strong> {DEGREES[0].where}. {DEGREES[0].grade}.
        </dd>
        <dt>{JOBS.lecturer.when}</dt>
        <dd>
          <strong>Lecturer</strong> {JOBS.lecturer.where}
        </dd>
        <dt>{JOBS.engineer.when}</dt>
        <dd>
          <strong>{JOBS.engineer.title}</strong> {JOBS.engineer.where}
        </dd>
      </dl>
    ),
  },
  {
    id: "questions",
    title: "Three questions I have worked on",
    shape: "questions",
    body: (
      <ul>
        <li>Can a model fill in the part of a walk that nobody recorded?</li>
        <li>Why do image generators repeat themselves, and what stops it?</li>
        <li>Does grouping data first make it easier to classify?</li>
      </ul>
    ),
  },
  {
    id: "gaps",
    title: "Where did the pedestrian go?",
    shape: "walks-lost",
    body: (
      <>
        <p>A self-driving car plans its route around the people it can see.</p>
        <p>Bad weather, interference and lost signals leave holes in the recorded paths.</p>
      </>
    ),
  },
  {
    id: "gaps-method",
    title: "Read the path, then write the missing part",
    shape: "walks-filled",
    body: (
      <>
        <Steps
          items={[
            ["An LSTM encoder", "reads the incomplete path."],
            ["A GRU decoder", "writes the missing points one by one."],
            ["A regressor", "turns each one into a position."],
          ]}
        />
        <p className="small">Trained on drone recordings of people crossing roads (the inD dataset), with a stretch removed from each path.</p>
      </>
    ),
  },
  {
    id: "gaps-result",
    title: "Closer to the real path than earlier models",
    shape: "walks-filled",
    body: <Table result={RESULTS.htim} />,
  },
  {
    id: "modes",
    title: "Why does it keep making the same picture?",
    shape: "modes-collapsed",
    body: (
      <>
        <p>A generator learns by trying to fool a second network.</p>
        <p>If a few outputs work, it can stop trying anything else. This is called mode collapse.</p>
      </>
    ),
  },
  {
    id: "modes-method",
    title: "Change what the networks are rewarded for",
    shape: "modes-all",
    body: (
      <Steps
        items={[
          ["ResNet blocks", "in both networks, which gave more varied images."],
          ["Hinge loss", "instead of the original loss."],
          ["RLC regularization,", "a penalty on the gradients that keeps training stable."],
        ]}
      />
    ),
  },
  {
    id: "modes-result",
    title: "Much closer to real images",
    shape: "modes-all",
    body: <Table result={RESULTS.hinge} />,
  },
  {
    id: "clusters",
    title: "Labelling big data by hand is slow",
    shape: "mixed",
    body: (
      <>
        <p>A classifier usually learns from examples that people have labelled.</p>
        <p>With very large datasets, that labelling is the expensive part.</p>
      </>
    ),
  },
  {
    id: "clusters-method",
    title: "Group first, then classify",
    shape: "grouped",
    body: (
      <>
        <Steps
          items={[
            ["Group", "the data by how similar it is."],
            ["Train", "the classifier on those groups instead of the labels."],
            ["Match", "each group back to a class."],
          ]}
        />
        <p className="small">
          Tested on Kaggle datasets with decision trees, naive Bayes, random forest, bagging and boosting. The classifiers performed better.
        </p>
      </>
    ),
  },
  {
    id: "papers",
    title: "Four papers",
    shape: "papers",
    body: (
      <ul className="papers">
        {(Object.values(PAPERS) as Paper[]).map((p) => (
          <li key={p.doi}>
            <span>
              {p.title.split(":")[0]}
              <small>
                {p.venue}, {p.year}
                {p.authors[0] === NAME && ", first author"}
              </small>
            </span>
            <IconLink name="paper" label="Read the paper" href={paperUrl(p)} />
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "teaching",
    title: "I have taught what I learned",
    shape: "tree",
    body: (
      <>
        <ul>
          {COURSES.map((c) => (
            <li key={c.title}>{c.title}</li>
          ))}
        </ul>
        <p className="small">Theory and laboratory classes at United International University, June to December 2024.</p>
      </>
    ),
  },
  {
    id: "industry",
    title: "What I do in industry",
    shape: "streams",
    body: (
      <>
        <ul>
          {WORK.map((w) => (
            <li key={w.id}>{w.title}</li>
          ))}
        </ul>
        <p className="small">Backend services in .NET for a flight-booking platform, since January 2025.</p>
      </>
    ),
  },
  {
    id: "next",
    title: "What I want to do next",
    shape: "questions",
    body: <p>Keep working on machine learning, and on how it can be applied in different fields.</p>,
  },
  {
    id: "end",
    title: "Thank you. Any questions?",
    shape: "/me/bust.webp",
    body: <Contact />,
  },
];
