// Prints both CV pages of the finished site to PDF, so the downloads always match the content.
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, stat } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const ROOT = path.resolve("out");
const FILES = { academic: "Mithun_Halder_Academic_CV.pdf", industry: "Mithun_Halder_Industry_CV.pdf" };
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const BROWSERS = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

let browser;
for (const candidate of BROWSERS.filter(Boolean)) {
  if (await stat(candidate).catch(() => null)) {
    browser = candidate;
    break;
  }
}
if (!browser) throw new Error("Chrome or Edge is needed to make the CV PDFs. Set CHROME_PATH to its location.");

const server = http.createServer(async (req, res) => {
  const file = path.join(ROOT, new URL(req.url, "http://localhost").pathname.replace(/\/$/, "/index.html"));
  const body = file.startsWith(ROOT) ? await readFile(file).catch(() => null) : null;
  res.writeHead(body ? 200 : 404, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body);
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));

try {
  await Promise.all(["out/cv", "public/cv"].map((dir) => mkdir(dir, { recursive: true })));
  const results = await Promise.allSettled(
    Object.entries(FILES).map(async ([kind, name]) => {
      const profile = await mkdtemp(path.join(tmpdir(), "cv-"));
      const target = path.join(ROOT, "cv", name);
      try {
        await stat(path.join(ROOT, "cv", kind, "index.html")); // otherwise the browser would print its error page
        await rm(target, { force: true });
        await promisify(execFile)(
          browser,
          ["--headless=new", "--no-pdf-header-footer", "--virtual-time-budget=5000", `--user-data-dir=${profile}`, `--print-to-pdf=${target}`, `http://127.0.0.1:${server.address().port}/cv/${kind}/`],
          { timeout: 60_000 },
        );
        if ((await stat(target)).size < 10_000) throw new Error(`${name} came out empty`);
        await copyFile(target, path.join("public/cv", name)); // so the download also works in `npm run dev`
        console.log(`Made ${name}`);
      } finally {
        await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => {});
      }
    }),
  );
  const failed = results.find((r) => r.status === "rejected");
  if (failed) throw failed.reason;
} finally {
  server.close();
}
