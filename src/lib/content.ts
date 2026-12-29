import type { Shape } from "./shapes";

export const NAME = "Mithun Halder";
export const EMAIL = "mithunhalder397@gmail.com";
export const PLACE = "Dhaka, Bangladesh";
export const LINKS = {
  scholar: "https://scholar.google.com/citations?user=lJZWnVsAAAAJ&hl=en",
  github: "https://github.com/mhalder-dev",
  linkedin: "https://linkedin.com/in/mhalder007",
  website: "https://mhalder-dev.github.io",
};
const TRAJECTORY_CODE = "https://github.com/mhalder-dev/Trajectory_inpainting";

export type Paper = { title: string; authors: string[]; venue: string; detail: string; year: number; doi: string; code?: string };

/** Newest first. */
export const PAPERS = {
  htim: {
    title: "Human Trajectory Imputation Model: A Hybrid Deep Learning Approach for Pedestrian Trajectory Imputation",
    authors: ["Deb Kanti Barua", "Mithun Halder", "Shayanta Shopnil", "Md. Motaharul Islam"],
    venue: "Applied Sciences",
    detail: "MDPI, 15(2):745",
    year: 2025,
    doi: "10.3390/app15020745",
    code: TRAJECTORY_CODE,
  },
  hinge: {
    title: "HingeRLC-GAN: Combatting Mode Collapse with Hinge Loss and RLC Regularization",
    authors: ["Osman Goni", "Himadri Saha Arka", "Mithun Halder", "Mir Moynuddin Ahmed Shibly", "Swakkhar Shatabda"],
    venue: "International Conference on Pattern Recognition (ICPR)",
    detail: "Springer, pp. 370–385",
    year: 2024,
    doi: "10.1007/978-3-031-78389-0_25",
  },
  ptin: {
    title: "PTIN: Enriching Pedestrian Safety with an LSTM–GRU–Transformer Based Trajectory Imputation System for Autonomous Vehicles",
    authors: ["Deb Kanti Barua", "Mithun Halder", "Shayanta Shopnil", "Md. Motaharul Islam"],
    venue: "International Conference on Computer and Information Technology (ICCIT)",
    detail: "IEEE",
    year: 2023,
    doi: "10.1109/ICCIT60459.2023.10441523",
    code: TRAJECTORY_CODE,
  },
  ccbc: {
    title: "Clustering as a Catalyst for Big Data Classification (CC-BC)",
    authors: ["Mithun Halder", "Shayanta Shopnil", "Yeasir Arafat", "Md Muzadded Chowdhury", "Sayed Hossain Jobayer", "Dewan Md. Farid"],
    venue: "International Conference on Computer and Information Technology (ICCIT)",
    detail: "IEEE",
    year: 2023,
    doi: "10.1109/ICCIT60459.2023.10441188",
  },
} satisfies Record<string, Paper>;

export const paperUrl = (p: Paper) => `https://doi.org/${p.doi}`;

export type Topic = { id: string; title: string; text: string; shape: Shape; papers: Paper[] };

export const TOPICS: Topic[] = [
  {
    id: "gaps",
    title: "Filling in missing footsteps",
    text: "Sensors lose sight of people, so recorded walking paths are full of holes. These papers use hybrid deep-learning models to fill in the missing part. My undergraduate thesis was on the same problem.",
    shape: "walks-filled",
    papers: [PAPERS.htim, PAPERS.ptin],
  },
  {
    id: "modes",
    title: "Image generators that repeat themselves",
    text: "A generative adversarial network can settle on a few outputs and ignore the rest, a failure called mode collapse. This paper combines hinge loss with RLC regularization to reduce it.",
    shape: "modes-all",
    papers: [PAPERS.hinge],
  },
  {
    id: "clusters",
    title: "Grouping data before classifying it",
    text: "Labelling very large datasets by hand is slow and costly. My first-author paper groups similar data first and builds the classifier on those groups.",
    shape: "grouped",
    papers: [PAPERS.ccbc],
  },
];

export type Item = { id: string; title: string; text: string; shape: Shape; code?: string; built?: string };

/** What the industry view shows. Everything here is in the CV too. */
export const WORK: Item[] = [
  {
    id: "suppliers",
    title: "Many airline systems behind one API",
    text: "Airlines and booking networks each speak their own protocol. I integrate them over REST, gRPC and SOAP, so one API can search, book, ticket and refund.",
    shape: "streams",
  },
  {
    id: "reservations",
    title: "A reservation system",
    text: "Built the service that holds bookings, including the void, cancel and refund flows.",
    shape: "seats",
  },
  {
    id: "users",
    title: "A user-management system",
    text: "Built it for Travilo, a flight-booking platform that several businesses share.",
    shape: "people",
  },
];

export const STACK = [
  { group: "Languages", items: ["C#", "TypeScript", "Python", "Java"] },
  { group: "Frameworks and APIs", items: [".NET", "gRPC", "PyTorch"] },
  { group: "Data and cloud", items: ["SQL Server", "PostgreSQL", "Redis", "Docker", "Kubernetes", "Azure", "AWS"] },
  { group: "Tools", items: ["Rider", "DataGrip", "Git", "Claude"] },
];

export const PROJECTS: Item[] = [
  {
    id: "silt",
    title: "Silt",
    text: "Shows where the space on a Windows disk went, app by app, and how it grew. It rehearses every cleanup before deleting anything.",
    built: "C#",
    shape: "/objects/silt.webp",
    code: "https://github.com/mhalder-dev/silt",
  },
  {
    id: "fintrack",
    title: "FinTrack",
    text: "Keeps track of income, spending, loans to other people and investments, all in taka.",
    built: "TypeScript, React, PostgreSQL",
    shape: "/objects/fintrack.webp",
  },
  {
    id: "dayline",
    title: "Dayline",
    text: "A ledger for time instead of money. It notes what the computer was doing and leaves room for the parts of the day it can’t see.",
    built: "TypeScript, PostgreSQL",
    shape: "/objects/dayline.webp",
  },
  {
    id: "gym",
    title: "Health Master",
    text: "Runs a gym in Bangladesh: members, subscriptions, bKash and Nagad payments, attendance and workout plans.",
    built: "Python, Django, React",
    shape: "/objects/gym.webp",
  },
  {
    id: "sketch",
    title: "Sketch to Image",
    text: "A university project that trains a pix2pix network to turn a sketch into a picture.",
    built: "Python, TensorFlow",
    shape: "/objects/sketch.webp",
    code: "https://github.com/mhalder-dev/Sketch-to-image",
  },
];

export const COURSES: { title: string; shape: Shape }[] = [
  { title: "Object-Oriented Programming", shape: "classes" },
  { title: "Data Structures and Algorithms", shape: "tree" },
  { title: "Computer Networks", shape: "network" },
];

export const JOBS = {
  engineer: {
    title: "Software Engineer",
    where: "Akij iBOS Ltd., Dhaka",
    when: "Jan 2025 to present",
    points: [
      "Integrate airline and GDS suppliers over REST, gRPC and SOAP behind one API for search, booking, ticketing and refunds.",
      "Built the user-management system and the reservation system, including void, cancel and refund flows.",
      "Build and maintain .NET microservices for Travilo, the company’s multi-tenant SaaS flight-booking platform.",
    ],
  },
  lecturer: {
    title: "Lecturer (Contractual)",
    where: "United International University, Dhaka",
    when: "Jun to Dec 2024",
    points: [
      "Taught theory and laboratory courses in Object-Oriented Programming, Data Structures and Algorithms, and Computer Networks.",
      "Prepared course materials and contributed to the department’s BAETE accreditation.",
    ],
  },
};

export const DEGREES = [
  {
    title: "B.Sc. in Computer Science and Engineering",
    where: "United International University, Dhaka",
    when: "2024",
    grade: "CGPA 3.92 out of 4.00",
    note: "Thesis: Hybrid deep learning for pedestrian trajectory imputation.",
  },
  {
    title: "Higher Secondary Certificate, Science",
    where: "Government Science College, Dhaka",
    when: "2018",
    grade: "GPA 4.58 out of 5.00",
    note: "",
  },
];

export const AWARD = {
  title: "1st Runner-Up, CSE Project Show",
  where: "Microprocessors & Micro-controllers Lab, United International University",
  when: "2024",
};

export const REFEREES = [
  { name: "Dr. Md. Motaharul Islam", role: "Professor, Computer Science and Engineering", where: "United International University" },
  { name: "Prof. Dr. Dewan Md. Farid", role: "Dean, School of Engineering", where: "Southeast University" },
];

export const CV_SKILLS = [
  { group: "Languages", items: ["C#, Python"] },
  { group: "Backend", items: [".NET 9, ASP.NET Core", "REST, gRPC, SOAP"] },
  { group: "Data and cloud", items: ["SQL Server, Azure", "Docker, Kubernetes"] },
  { group: "Machine learning", items: ["PyTorch, GANs", "Computer vision"] },
];

export type Result = { caption: string; source: string; unit: string; rows: { name: string; value: string; ours?: boolean }[] };

/** Numbers are copied from the published tables named in `source`. */
export const RESULTS = {
  htim: {
    caption: "Error when filling the gap",
    unit: "L1 loss, lower is better",
    source: "Table 5, Applied Sciences 15(2):745",
    rows: [
      { name: "HTIM, our model", value: "0.226", ours: true },
      { name: "GRU encoder and decoder", value: "0.306" },
      { name: "BRITS", value: "0.312" },
      { name: "Two-block RNN", value: "0.363" },
    ],
  },
  hinge: {
    caption: "Distance from real images",
    unit: "FID on CIFAR-10, lower is better",
    source: "Table 4, ICPR 2024",
    rows: [
      { name: "HingeRLC-GAN, our model", value: "18", ours: true },
      { name: "DFM", value: "52" },
      { name: "DRAGAN", value: "52" },
      { name: "DCGAN", value: "53" },
    ],
  },
} satisfies Record<string, Result>;
