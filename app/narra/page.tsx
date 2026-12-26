import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import CopyButton from "./CopyButton";
import styles from "./narra.module.css";

const repo = "https://github.com/artemiui/narra";
const releases = `${repo}/releases/latest`;
const doc = (file: string) => `${repo}/blob/v0.4.1/docs/${file}`;

// Screens of the app. To update them, replace the files in public/narra/shots/ and keep the names.
const shots = {
  hero: {
    src: "/narra/shots/hero.webp",
    alt: "Narra 0.3: a lecture note on Lagrangian mechanics as four numbered cells with rendered equations, folders in the sidebar and the composer at the bottom",
  },
  later: {
    src: "/narra/shots/later.webp",
    alt: "A Later board in Narra holding saved videos and articles as cards",
  },
};

// Newest first. Each release is tagged v<version> on GitHub.
const changelog = [
  {
    version: "0.4.1",
    date: "December 26, 2026",
    changes: [
      "Redesigned the Appearance theme selector in Preferences with Light, Dark and Custom tabs, an active theme summary bar with palette dots, wider 3-column preview cards with accent colors and full theme names, and a dedicated Custom theme editor with live preview and hex readouts.",
      "Large workspaces (over 200 notes or boards, with no saved folder state) now start with folders collapsed, cutting a 5,000-note workspace's total private working set from ~342 MB to ~161 MB.",
      "The system monitor now initializes lazily when the in-app Memory and CPU readout is first polled.",
    ],
  },
  {
    version: "0.4.0",
    date: "December 18, 2026",
    changes: [
      "New themes, among them Catppuccin, Dracula, Nord, Gruvbox, Solarized, Tokyo Night and Rosé Pine, each with its own accent color.",
      "With a background image, cells, the title bar, menus and dialogs turn to glass too, in light themes as well as dark.",
      "Updates moved into Preferences. A new gear beside Trash opens it, with a dot when an update is waiting.",
    ],
  },
  {
    version: "0.3.2",
    date: "December 9, 2026",
    changes: [
      "Set your own background image, with a dimming control. The sidebar and composer become glass over it.",
      "The Narra logo now shows in an empty Trash and an empty workspace.",
    ],
  },
  {
    version: "0.3.1",
    date: "December 9, 2026",
    changes: ["Cells blend into the page and are numbered more plainly."],
  },
  {
    version: "0.3.0",
    date: "December 9, 2026",
    changes: [
      "Each note is a stack of cells, with a composer at the bottom.",
      "Later boards sit beside notes in the sidebar, and deleted items wait in a Trash.",
      "Inter is the default font, and Narra has a new logo.",
    ],
  },
  {
    version: "0.2.1",
    date: "December 9, 2026",
    changes: ["Switch between workspaces from the sidebar or with Ctrl+Alt+O."],
  },
];

function Chevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M4 2.5 7.5 6 4 9.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Keys({ keys }: { keys: string[] }) {
  return (
    <span className={styles.keys}>
      {keys.map((k, i) => (
        <Fragment key={k}>
          {i > 0 && <span className="sr-only">+</span>}
          <kbd className={styles.kbd}>{k}</kbd>
        </Fragment>
      ))}
    </span>
  );
}

function Terminal({ label, lines }: { label: string; lines: string[] }) {
  return (
    <div className={styles.terminal}>
      <pre>
        {lines.map((line) => (
          <Fragment key={line}>
            <span aria-hidden>$ </span>
            {line}
            {"\n"}
          </Fragment>
        ))}
      </pre>
      <CopyButton text={lines.join("\n")} label={label} />
    </div>
  );
}

function Download() {
  return (
    <div className={styles.split}>
      <a className={styles.primary} href={releases}>
        Download for Windows
      </a>
      <details className={styles.more}>
        <summary aria-label="Other downloads">
          <Chevron />
        </summary>
        <ul className={styles.menu}>
          <li>
            <a href={releases}>
              Windows <small>installer, 6.3 MB</small>
            </a>
          </li>
          <li>
            <a href={releases}>
              Linux <small>.deb, .rpm, AppImage</small>
            </a>
          </li>
          <li>
            <a href="#install">Build from source</a>
          </li>
        </ul>
      </details>
    </div>
  );
}

// Every figure has an entry in the Sources list at the foot of the page.
const stats = [
  { value: "~5", unit: "MB", what: "of memory for Narra itself at idle, as its title bar reports it", note: 1 },
  { value: "6.3", unit: "MB", what: "Windows installer download", note: 2 },
  { value: "~2", unit: "ms", what: "to find a note by name among 5,000", note: 3 },
];

export default function NarraPage() {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={`${styles.wrap} ${styles.barInner}`}>
          <a href="#top" className={styles.brand}>
            <Image src="/narra/narra-mark.svg" alt="" width={20} height={20} className={styles.brandMark} />
            Narra
          </a>
          <nav className={styles.nav} aria-label="Narra">
            <a href="#notes">Notes</a>
            <a href="#later">Later</a>
            <a href="#changelog">Changelog</a>
            <a href="#install">Install</a>
            <a href={repo}>GitHub</a>
          </nav>
          <a className={styles.barCta} href={releases}>
            Download
          </a>
        </div>
      </header>

      <main id="top">
        <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="headline">
          {/* eslint-disable-next-line @next/next/no-img-element -- an <img> keeps the SVG's own animation and its reduced-motion rule */}
          <img
            className={styles.logo}
            src="/narra/narra-animated.svg"
            alt="Narra"
            width={160}
            height={160}
            fetchPriority="high"
          />
          <p className={styles.eyebrow}>Narra 0.4 for Windows and Linux</p>
          <h1 id="headline" className={styles.headline}>
            Biter-sized notetaking
            <br />
            designed for your thoughts
          </h1>
          <p className={styles.pitch}>
            A small, quiet notes app. Press <Keys keys={["Ctrl", "N"]} /> and type. Short notes, kept as plain files you
            own.
          </p>
          <div className={styles.actions}>
            <Download />
            <a className={styles.secondary} href={repo}>
              View source <Arrow />
            </a>
          </div>
          <figure className={styles.shot}>
            <Image
              src={shots.hero.src}
              alt={shots.hero.alt}
              width={2560}
              height={1600}
              priority
              sizes="(max-width: 1228px) 100vw, 1180px"
            />
          </figure>
        </section>

        <section className={`${styles.wrap} ${styles.section}`} aria-labelledby="light-title">
          <h2 id="light-title" className={styles.title}>
            Light enough to leave open
          </h2>
          <p className={styles.lede}>Narra starts small and stays small, so it is there the moment a thought shows up.</p>
          <dl className={styles.stats}>
            {stats.map((s) => (
              <div key={s.what} className={styles.stat}>
                <dd>
                  {s.value}
                  <span className={styles.unit}>{s.unit}</span>
                </dd>
                <dt>
                  {s.what}
                  <a href={`#source-${s.note}`} className={styles.ref} aria-label={`Source ${s.note}`}>
                    {s.note}
                  </a>
                </dt>
              </div>
            ))}
          </dl>
        </section>

        <section id="notes" className={`${styles.wrap} ${styles.section}`} aria-labelledby="notes-title">
          <h2 id="notes-title" className={styles.title}>
            Capture first, sort later
          </h2>
          <p className={styles.lede}>
            Notes stay short and quick to write. Folders and links keep them together without getting in the way.
          </p>
          <ul className={styles.points}>
            <li>
              <b>One shortcut to a new note</b> <Keys keys={["Ctrl", "N"]} /> opens a blank note, ready for typing.
            </li>
            <li>
              <b>Link as you go</b> Type <code className={styles.code}>[[</code> to link a note. Renaming a note
              updates every link to it.
            </li>
            <li>
              <b>Math as you type</b> LaTeX renders live, and <Keys keys={["Ctrl", "M"]} /> finds any symbol.
            </li>
            <li>
              <b>Find it again</b> <Keys keys={["Ctrl", "O"]} /> finds a note by name and{" "}
              <Keys keys={["Ctrl", "Shift", "F"]} /> searches every note.
            </li>
          </ul>
        </section>

        <section id="later" className={`${styles.wrap} ${styles.section} ${styles.duo}`} aria-labelledby="later-title">
          <div>
            <h2 id="later-title" className={styles.title}>
              Later, for everything else
            </h2>
            <p className={styles.lede}>
              Boards for the reels, videos, articles and images you mean to get back to. Copy one and press{" "}
              <Keys keys={["Ctrl", "V"]} />.
            </p>
          </div>
          <figure className={styles.shot}>
            <Image src={shots.later.src} alt={shots.later.alt} width={2560} height={1600} sizes="(max-width: 960px) 100vw, 720px" />
          </figure>
        </section>

        <section className={`${styles.wrap} ${styles.section}`} aria-labelledby="quiet-title">
          <h2 id="quiet-title" className={styles.title}>
            Quiet by default
          </h2>
          <ul className={styles.quiet}>
            <li>
              <h3>Dark and calm</h3>
              <p>Near-black surfaces and hairline borders. Nothing blinks for attention.</p>
            </li>
            <li>
              <h3>Workspaces</h3>
              <p>Keep several note folders and switch between them from the sidebar.</p>
            </li>
            <li>
              <h3>Updates itself</h3>
              <p>New versions install from inside the app.</p>
            </li>
            <li>
              <h3>Your files</h3>
              <p>Every note is a Markdown file in a folder you choose. Open source under MIT.</p>
            </li>
          </ul>
        </section>

        <section id="next" className={`${styles.wrap} ${styles.section}`} aria-labelledby="next-title">
          <h2 id="next-title" className={styles.title}>
            Notes in cells
          </h2>
          <p className={styles.lede}>
            Each note is a stack of short cells, like a notebook. Folders hold your notes, and a small icon marks a note
            or a Later board.
          </p>
          <ul className={styles.points}>
            <li>
              <b>Write at the bottom</b> Enter starts a new line, <Keys keys={["Ctrl", "Enter"]} /> adds the cell.
              Type <code className={styles.code}>/</code> for headings, lists, math and tables.
            </li>
            <li>
              <b>Paste anything</b> Images, videos and links become previews inside the cell.
            </li>
            <li>
              <b>Move cells around</b> Drag a cell, or use its arrows. The info icon shows when you wrote it.
            </li>
            <li>
              <b>A Trash of its own</b> Deleted cells and notes wait in Trash. Restore them, or delete them for good.
            </li>
            <li>
              <b>Your own background</b> Set any image behind your notes. Panels turn to frosted glass over it.
            </li>
          </ul>
        </section>

        <section id="changelog" className={`${styles.wrap} ${styles.section}`} aria-labelledby="changelog-title">
          <h2 id="changelog-title" className={styles.title}>
            Changelog
          </h2>
          <ol className={styles.log}>
            {changelog.map((r) => (
              <li key={r.version}>
                <div>
                  <h3>
                    <a href={`${repo}/releases/tag/v${r.version}`}>{r.version}</a>
                  </h3>
                  <p>{r.date}</p>
                </div>
                <ul>
                  {r.changes.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section id="install" className={`${styles.wrap} ${styles.section}`} aria-labelledby="install-title">
          <h2 id="install-title" className={styles.title}>
            Install
          </h2>
          <p className={styles.lede}>
            The Windows installer and Linux packages are on <a href={releases}>GitHub Releases</a>. To build from
            source you need Node.js 22 and Rust (<a href={doc("getting-started.md")}>all prerequisites</a>).
          </p>
          <div className={styles.terminals}>
            <Terminal label="clone commands" lines={["git clone https://github.com/artemiui/narra.git", "cd narra"]} />
            <Terminal label="Windows install command" lines={["./scripts/install.ps1"]} />
            <Terminal label="Linux install command" lines={["sh scripts/install.sh"]} />
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.closing}`} aria-labelledby="close-title">
          <Image src="/narra/narra-icon.svg" alt="" width={72} height={72} />
          <h2 id="close-title" className={styles.title}>
            Start writing
          </h2>
          <div className={styles.actions}>
            <Download />
            <a className={styles.secondary} href={doc("user-guide.md")}>
              User guide <Arrow />
            </a>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <h2 className={styles.sourcesTitle}>Sources</h2>
          <ol className={styles.sources}>
            <li id="source-1">
              Private working set of Narra 0.2.1&rsquo;s own process, the figure its title-bar monitor shows, read as
              Task Manager does on Windows 11, 10 seconds after opening a 9-note workspace. The WebView2 renderer runs
              in separate processes; the monitor lists them on hover.
            </li>
            <li id="source-2">
              Size of <code className={styles.code}>Narra_0.4.0_x64-setup.exe</code> on{" "}
              <a href={`${repo}/releases/tag/v0.4.0`}>the v0.4.0 release</a> (6,323,963 bytes). The Linux .deb is 9.6 MB.
            </li>
            <li id="source-3">
              <code className={styles.code}>bench_large_workspace</code> in the Narra repository: a generated
              5,000-note (10 MB) workspace, release build. Searching every note takes under 20 ms.
            </li>
          </ol>
          <div className={styles.footRow}>
            <span>Narra, open source under MIT</span>
            <nav aria-label="Footer">
              <a href={repo}>GitHub</a>
              <a href={doc("user-guide.md")}>User guide</a>
              <Link href="/">artemiui</Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
