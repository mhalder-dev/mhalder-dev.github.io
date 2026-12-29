# Portfolio

Next.js 16 (static export), React 19, TypeScript, Tailwind 4, React Three Fiber.

- `npm run dev` starts it locally.
- `npm run verify` runs types, lint, tests and the production build. The site is written to `out/`.
- `/` is the home page, `/present/` the research talk, `/cv/academic/` and `/cv/industry/` the CVs.

## Changing things

- **Facts** (papers, jobs, projects, skills): `src/lib/content.ts`. The home page, the talk and both CVs read from it.
- **Slides**: `src/lib/slides.tsx`. Result tables quote the published papers; keep the source line correct.
- **Colours**: `src/lib/themes.ts` for the list, `src/app/globals.css` for the values.
- **Dot pictures**: `src/lib/shapes.ts` draws them. A shape can also be the path of a transparent picture in `public/`.

## CV PDFs

The build prints both CV pages to PDF with Chrome or Edge (`scripts/make-cv.mjs`), so the downloads match the content.
Set `CHROME_PATH` if the browser is somewhere unusual. In `npm run dev` the download is the PDF from the last build.
Phone number and referees' emails are never in the source: type them into the CV editor, which keeps them in that browser only.
