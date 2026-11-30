import { Fragment, type ReactNode } from "react";
import { ArrowDown, ArrowUpRight, Github } from "lucide-react";
import CopyButton from "./CopyButton";
import styles from "./narra.module.css";

const repo = "https://github.com/artemiui/narra";
const releases = `${repo}/releases/latest`;
const doc = (file: string) => `${repo}/blob/master/docs/${file}`;

// The Narra seed on its 32 × 32 grid, from brand/narra-icon.svg in the Narra repository.
const seed =
  "M17 5h3v1h-3zM7 6h4v1h-4zM15 6h5v1h-5zM7 7h5v1h-5zM15 7h4v1h-4zM6 8h7v1h-7zM14 8h4v1h-4zM9 9h8v1h-8zM11 10h3v1h-3zM12 11h2v1h-2zM12 12h2v1h-2zM12 13h2v1h-2zM11 14h10v1h-10zM9 15h14v1h-14zM7 16h18v1h-18zM6 17h20v1h-20zM6 18h20v1h-20zM6 19h11v1h-11zM20 19h2v1h-2zM25 19h1v1h-1zM6 20h20v1h-20zM6 21h20v1h-20zM6 22h20v1h-20zM7 23h18v1h-18zM9 24h14v1h-14zM11 25h10v1h-10z";

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const keycap =
  "inline-flex h-6 min-w-6 items-center justify-center rounded-[5px] border border-zinc-900/15 bg-zinc-50 px-1.5 font-sans text-xs font-medium leading-none text-zinc-700 shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-300 dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)]";

function Icon() {
  return (
    <svg
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      aria-hidden
      className="size-16 rounded-[14px] dark:ring-1 dark:ring-white/15"
    >
      <rect width="32" height="32" rx="7" fill="#0B0B0B" />
      <path fill="#FFFFFF" d={seed} className={styles.sprout} />
    </svg>
  );
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <kbd className="mx-0.5 inline-flex translate-y-[-1px] items-center gap-1 align-middle font-sans">
      {keys.map((key, i) => (
        <Fragment key={key}>
          {i > 0 && <span className="sr-only">+</span>}
          <kbd className={keycap}>{key}</kbd>
        </Fragment>
      ))}
    </kbd>
  );
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-[5px] bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-900 [font-variant-ligatures:none] dark:bg-zinc-800 dark:text-zinc-100">
      {children}
    </code>
  );
}

type Line = { text: string; prompt?: string; note?: boolean };

function Command({ lines, label }: { lines: Line[]; label?: string }) {
  const commands = lines.filter((line) => !line.note).map((line) => line.text);
  return (
    <div
      className={`${styles.tile} flex items-start gap-2 rounded-xl bg-[#0b0b0b] py-3 pl-4 pr-2 text-zinc-50 dark:ring-1 dark:ring-white/15`}
    >
      <pre className="min-w-0 flex-1 overflow-x-auto py-1 font-mono text-[13px] leading-6 [font-variant-ligatures:none] sm:text-sm sm:leading-6">
        <code>
          {lines.map((line, i) => (
            // Long commands wrap on narrow screens with a hanging indent past the prompt.
            <span
              key={i}
              className={`block whitespace-pre-wrap [overflow-wrap:anywhere] ${line.note ? "text-zinc-400" : ""}`}
              style={line.prompt ? { paddingLeft: `${line.prompt.length + 1}ch`, textIndent: `-${line.prompt.length + 1}ch` } : undefined}
            >
              {line.prompt && (
                <span aria-hidden className="select-none text-[#85858b]">
                  {line.prompt}{" "}
                </span>
              )}
              {line.text}
            </span>
          ))}
        </code>
      </pre>
      {label && <CopyButton text={commands.join("\n")} label={label} />}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 sm:grid-cols-[3rem_minmax(0,1fr)]">
      <span aria-hidden className={`${keycap} mt-px size-7 justify-self-start px-0 text-[13px] tabular-nums`}>
        {n}
      </span>
      <div className="min-w-0">
        <h3 className="text-base font-semibold leading-7 text-zinc-950 dark:text-zinc-50">{title}</h3>
        <div className="mt-2 space-y-3 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{children}</div>
      </div>
    </li>
  );
}

const features: { term: string; body: ReactNode }[] = [
  {
    term: "Workspaces",
    body: (
      <>
        Open any folder of notes. The sidebar lists them, <Keys keys={["Ctrl", "O"]} /> finds one by name, and notes
        swap in place with back and forward history.
      </>
    ),
  },
  {
    term: "Wiki links",
    body: (
      <>
        Type <Code>[[</Code> to link another note, with autocomplete. Every note lists its backlinks, and links follow a
        note when you rename it.
      </>
    ),
  },
  {
    term: "Search",
    body: (
      <>
        <Keys keys={["Ctrl", "Shift", "F"]} /> searches the text of every note. <Keys keys={["Ctrl", "Shift", "O"]} />{" "}
        jumps to a heading in the outline.
      </>
    ),
  },
  {
    term: "Math",
    body: (
      <>
        Markdown and KaTeX render live as you write. Math keywords expand as you type, and{" "}
        <Keys keys={["Ctrl", "M"]} /> opens a dictionary of symbols.
      </>
    ),
  },
  {
    term: "Images and links",
    body: (
      <>
        Paste or drop images into a note. A URL on its own line becomes a preview card, fetched once and cached, so it
        still shows offline.
      </>
    ),
  },
  {
    term: "Terminal",
    body: (
      <>
        <p>Open folders and files from the shell, or make Narra your Git editor.</p>
        <div className="mt-3">
          <Command
            lines={[
              { text: "narra ~/notes", prompt: "$" },
              { text: "narra file.md", prompt: "$" },
              { text: 'git config core.editor "narra --wait"', prompt: "$" },
            ]}
          />
        </div>
      </>
    ),
  },
  {
    term: "Speed",
    body: (
      <>
        Measured on a generated workspace of 5,000 notes (10&nbsp;MB): finding a note by name takes about 2&nbsp;ms,
        full-text search under 20&nbsp;ms, and backlinks about 5&nbsp;ms.
      </>
    ),
  },
];

const links = [
  { href: repo, title: "Repository", note: "Source, issues and the MIT license" },
  { href: doc("getting-started.md"), title: "Getting started", note: "Prerequisites and build steps" },
  { href: doc("user-guide.md"), title: "User guide", note: "Workspaces, shortcuts and writing" },
  { href: `${repo}/releases`, title: "Releases", note: "Prebuilt downloads, once published" },
];

export default function NarraPage() {
  return (
    <div className={`${styles.page} pb-8 text-zinc-950 text-pretty dark:text-zinc-50`}>
      <section aria-labelledby="narra-title" className="pt-6 sm:pt-10">
        <Icon />
        <h1
          id="narra-title"
          className="mt-6 mr-[-0.42em] text-4xl font-semibold uppercase leading-none tracking-[0.42em] sm:text-5xl"
        >
          Narra
        </h1>
        <p className="mt-6 max-w-[34rem] text-xl leading-8 text-zinc-950 [text-wrap:balance] dark:text-zinc-50">
          A fast, keyboard-native Markdown and LaTeX notes app for Windows and Linux.
        </p>
        <p className="mt-2 max-w-[34rem] text-[15px] leading-7 text-zinc-600 dark:text-zinc-400">
          Notes are plain <Code>.md</Code> files in a folder you choose. Open source under the MIT license.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#install"
            className={`inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#0b0b0b] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-white ${focusRing}`}
          >
            Install
            <ArrowDown className="size-4" strokeWidth={1.5} aria-hidden />
          </a>
          <a
            href={repo}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-11 items-center gap-2 rounded-[10px] border border-zinc-900/15 px-5 text-sm font-semibold text-zinc-900 transition-[background-color,transform] duration-150 hover:bg-zinc-100 active:scale-[0.98] dark:border-white/15 dark:text-zinc-100 dark:hover:bg-zinc-900 ${focusRing}`}
          >
            <Github className="size-4" strokeWidth={1.5} aria-hidden />
            View on GitHub
          </a>
        </div>
      </section>

      <section id="install" aria-labelledby="install-title" className="mt-20 scroll-mt-8 sm:mt-24">
        <h2 id="install-title" className="text-2xl font-semibold leading-tight">
          Install
        </h2>
        <p className="mt-3 max-w-[38rem] text-[15px] leading-7 text-zinc-600 dark:text-zinc-400">
          There is no packaged release yet, so Narra builds from source. The install script compiles a release build
          and installs the <Code>narra</Code> command.
        </p>

        <ol className="mt-10 space-y-10">
          <Step n={1} title="Install the prerequisites">
            <p>
              Node.js 22 with npm, and a stable Rust toolchain. Windows also needs the MSVC C++ Build Tools and
              WebView2. On Linux, install the Tauri v2 WebKitGTK 4.1 development packages.
            </p>
            <p>
              <a
                href={doc("getting-started.md")}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded font-medium text-zinc-950 underline decoration-zinc-900/25 underline-offset-4 transition-colors duration-150 hover:decoration-zinc-900 dark:text-zinc-50 dark:decoration-white/30 dark:hover:decoration-white ${focusRing}`}
              >
                Package list in the getting started&nbsp;guide
                <ArrowUpRight className="ml-1 inline size-4 align-[-3px] text-zinc-500" strokeWidth={1.5} aria-hidden />
              </a>
            </p>
          </Step>

          <Step n={2} title="Clone the repository">
            <Command
              label="clone commands"
              lines={[
                { text: "git clone https://github.com/artemiui/narra.git", prompt: "$" },
                { text: "cd narra", prompt: "$" },
              ]}
            />
          </Step>

          <Step n={3} title="Run the install script">
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-zinc-950 dark:text-zinc-50">Windows, in PowerShell</p>
                <Command label="Windows install command" lines={[{ text: "./scripts/install.ps1", prompt: "PS>" }]} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-zinc-950 dark:text-zinc-50">Linux</p>
                <Command label="Linux install command" lines={[{ text: "sh scripts/install.sh", prompt: "$" }]} />
              </div>
            </div>
            <p>
              On Windows, open a new terminal afterwards so the PATH change applies. On Linux, the script tells you if{" "}
              <Code>~/.local/bin</Code> needs adding to your PATH.
            </p>
          </Step>

          <Step n={4} title="Start Narra">
            <Command label="start command" lines={[{ text: "narra", prompt: "$" }]} />
            <p>With no arguments it reopens your last workspace, or shows the welcome screen the first time.</p>
          </Step>
        </ol>

        <div className="mt-14">
          <h3 className="text-base font-semibold leading-7">Downloads</h3>
          <p className="mt-1 max-w-[38rem] text-[15px] leading-7 text-zinc-600 dark:text-zinc-400">
            Prebuilt Windows and Linux builds will be published on GitHub Releases. None is published yet.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["Windows", "Linux"].map((os) => (
              <a
                key={os}
                href={releases}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex h-14 items-center justify-between gap-4 rounded-xl border border-dashed border-zinc-900/25 px-4 transition-colors duration-150 hover:border-zinc-900/50 hover:bg-zinc-50 dark:border-white/20 dark:hover:border-white/40 dark:hover:bg-zinc-900 ${focusRing}`}
              >
                <span className="text-[15px] font-medium text-zinc-700 dark:text-zinc-300">Download for {os}</span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">Coming soon</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="features-title" className="mt-20 sm:mt-24">
        <h2 id="features-title" className="text-2xl font-semibold leading-tight">
          What it does
        </h2>
        <dl className="mt-6 border-t border-zinc-900/10 dark:border-white/10">
          {features.map(({ term, body }) => (
            <div
              key={term}
              className="grid gap-1 border-b border-zinc-900/10 py-5 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 dark:border-white/10"
            >
              <dt className="text-[15px] font-semibold leading-7">{term}</dt>
              <dd className="text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="source-title" className="mt-20 sm:mt-24">
        <h2 id="source-title" className="text-2xl font-semibold leading-tight">
          Source and docs
        </h2>
        <ul className="mt-6 grid gap-x-6 sm:grid-cols-2">
          {links.map(({ href, title, note }) => (
            <li key={title} className="border-t border-zinc-900/10 dark:border-white/10">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-start justify-between gap-4 rounded-md py-4 ${focusRing}`}
              >
                <span>
                  <span className="block text-[15px] font-semibold leading-6 underline decoration-transparent underline-offset-4 transition-colors duration-150 group-hover:decoration-current">
                    {title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{note}</span>
                </span>
                <ArrowUpRight
                  className="mt-1 size-4 shrink-0 text-zinc-500 transition-[transform,color] duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-950 dark:group-hover:text-zinc-50"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
