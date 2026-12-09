import katex from "katex";
import Link from "next/link";
import { Fragment } from "react";
import CopyButton from "./CopyButton";
import Image from "next/image";
import styles from "./narra.module.css";

const repo = "https://github.com/artemiui/narra";
const releases = `${repo}/releases/latest`;
const doc = (file: string) => `${repo}/blob/v0.2.1/docs/${file}`;

// The Seed on its 32 × 32 grid, from brand/narra-icon.svg in the Narra repository.
const seed =
  "M17 5h3v1h-3zM7 6h4v1h-4zM15 6h5v1h-5zM7 7h5v1h-5zM15 7h4v1h-4zM6 8h7v1h-7zM14 8h4v1h-4zM9 9h8v1h-8zM11 10h3v1h-3zM12 11h2v1h-2zM12 12h2v1h-2zM12 13h2v1h-2zM11 14h10v1h-10zM9 15h14v1h-14zM7 16h18v1h-18zM6 17h20v1h-20zM6 18h20v1h-20zM6 19h11v1h-11zM20 19h2v1h-2zM25 19h1v1h-1zM6 20h20v1h-20zM6 21h20v1h-20zM6 22h20v1h-20zM7 23h18v1h-18zM9 24h14v1h-14zM11 25h10v1h-10z";

function Seed({ size, tile = true }: { size: number; tile?: boolean }) {
  return (
    <svg className={styles.sprite} width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      {tile && <rect width="32" height="32" rx="7" fill="#000" stroke="#fff" strokeWidth={size >= 96 ? 0.5 : 1} />}
      <path fill="#fff" d={seed} />
    </svg>
  );
}

function Chevron() {
  return (
    <svg width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden>
      <path fill="currentColor" d="M0 2h1v1H0zM1 3h1v1H1zM2 4h1v1H2zM3 5h1v1H3zM4 4h1v1H4zM5 3h1v1H5zM6 2h1v1H6z" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden>
      <path fill="currentColor" d="M2 0h5v5H6V2H5v1H4v1H3v1H2v1H1v1H0V6h1V5h1V4h1V3h1V2h1V1H2z" />
    </svg>
  );
}

const math = (tex: string, display = true) => ({
  __html: katex.renderToString(tex, { displayMode: display, throwOnError: false, output: "html" }),
});

function Keys({ keys }: { keys: string[] }) {
  return (
    <>
      {keys.map((k, i) => (
        <Fragment key={k}>
          {i > 0 && <span className="sr-only">+</span>}
          <kbd className={styles.kbd}>{k}</kbd>
        </Fragment>
      ))}
    </>
  );
}

function Terminal({ label, lines }: { label: string; lines: string[] }) {
  return (
    <div className={styles.terminal}>
      <pre className={styles.code}>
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

// Measured on a generated 5,000-note (10 MB) workspace, release build: bench_large_workspace.
const bench = [
  { what: "Find a note by name", time: "2", size: "128px" },
  { what: "List a note's backlinks", time: "5", size: "112px" },
  { what: "Search every note", time: "19", size: "96px" },
  { what: "Rename a note and update its links", time: "40", size: "80px" },
];

export default function NarraPage() {
  return (
    <div className={styles.page}>
      <div className={styles.dark}>
        <header className={`${styles.wrap} ${styles.bar}`}>
          <a href="#top" className={styles.brand} aria-label="Narra">
            <Seed size={32} />
            <span className={styles.wordmark} aria-hidden>
              NARRA
            </span>
          </a>
          <nav className={styles.nav} aria-label="Narra">
            <a href="#speed">Speed</a>
            <a href="#features">Features</a>
            <a href="#install">Install</a>
            <a href={repo}>GitHub</a>
          </nav>
        </header>

        <main id="top">
          <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="headline">
            <div>
              <h1 id="headline" className={styles.headline}>
                Find any note in{" "}
                <b>
                  2<span className={styles.unit}>ms</span>
                </b>
              </h1>
              <p className={styles.pitch}>A keyboard-first notes app with live math, for Windows and Linux</p>
              <p className={styles.source}>
                <a href="#speed">Measured on 5,000 notes</a>
              </p>
              <div className={styles.actions}>
                <div className={styles.split}>
                  <a className={styles.button} href={releases}>
                    Download for Windows
                  </a>
                  <details className={styles.more}>
                    <summary aria-label="Other downloads">
                      <Chevron />
                    </summary>
                    <ul className={styles.menu}>
                      <li>
                        <a href={releases}>
                          Windows <small>installer</small>
                        </a>
                      </li>
                      <li>
                        <a href={releases}>
                          Linux <small>AppImage, .deb</small>
                        </a>
                      </li>
                      <li>
                        <a href="#install">Build from source</a>
                      </li>
                    </ul>
                  </details>
                </div>
                <a className={styles.ghost} href={repo}>
                  <span>View source</span>
                  <Arrow />
                </a>
              </div>
            </div>

            <figure className={styles.shot}>
              <Image
                src="/narra/narra-finder.png"
                alt="Narra with the Ctrl+O finder open over a lecture note, matching “lag” to Lecture 4 — Lagrangian mechanics"
                width={2560}
                height={1600}
                priority
                sizes="(max-width: 960px) 100vw, 640px"
              />
            </figure>
          </section>
        </main>
      </div>

      <section id="speed" className={`${styles.light} ${styles.section}`} aria-labelledby="speed-title">
        <div className={styles.wrap}>
          <h2 id="speed-title" className={styles.title}>
            Times on 5,000 notes
          </h2>
          <dl className={styles.bench}>
            {bench.map((b) => (
              <div key={b.what} className={styles.row}>
                <dt>{b.what}</dt>
                <dd style={{ fontSize: b.size }}>
                  {b.time}
                  <span className={styles.unit}>ms</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className={styles.ticket}>
            Source: <code className={styles.code}>bench_large_workspace</code>, release build
          </p>
        </div>
      </section>

      <section id="features" className={`${styles.dark} ${styles.section}`} aria-labelledby="features-title">
        <div className={styles.wrap}>
          <h2 id="features-title" className={styles.title}>
            Built for notes with math
          </h2>
          <figure className={styles.shotWide}>
            <Image
              src="/narra/narra-workspace.png"
              alt="A lecture note in Narra: equations rendered with KaTeX, links to other notes, and the notes folder in the sidebar"
              width={2560}
              height={1600}
              sizes="(max-width: 1180px) 100vw, 1180px"
            />
          </figure>
          <div className={styles.grid}>
            <article className={styles.feature}>
              <div className={styles.vignette} aria-hidden>
                <div className={styles.titlebar}>
                  <i className={styles.closebox} />
                  <span>Lecture 4</span>
                </div>
                <div className={styles.vbody}>
                  <div>
                    Related: [[lec<span className={styles.wiki}>|</span>]]
                  </div>
                  <ul>
                    <li className={styles.on}>Lecture 3 — Newton</li>
                    <li>Lecture 4 — Lagrangian</li>
                    <li>Lecture 5 — Hamilton</li>
                  </ul>
                </div>
              </div>
              <div>
                <h3>Links and backlinks</h3>
                <p>
                  Type <code className={styles.code}>[[</code> to link a note. Renaming a note updates every link to it.
                </p>
              </div>
            </article>
            <article className={styles.feature}>
              <div className={styles.vignette} aria-hidden>
                <div className={styles.titlebar}>
                  <i className={styles.closebox} />
                  <span>Problem set 3</span>
                </div>
                <div className={styles.vbody}>
                  <div className={styles.code}>$\int_0^1 x^2\,dx$</div>
                  <div className={styles.math} dangerouslySetInnerHTML={math("\\int_0^1 x^2\\,dx = \\tfrac{1}{3}")} />
                </div>
              </div>
              <div>
                <h3>Math as you type</h3>
                <p>
                  LaTeX renders live. <Keys keys={["Ctrl", "M"]} /> finds any symbol.
                </p>
              </div>
            </article>
            <article className={styles.feature}>
              <div className={styles.vignette} aria-hidden>
                <div className={styles.titlebar}>
                  <i className={styles.closebox} />
                  <span>Shortcuts</span>
                </div>
                <div className={styles.vbody}>
                  <dl className={styles.keys}>
                    <dt>
                      <Keys keys={["Ctrl", "O"]} />
                    </dt>
                    <dd>Find a note</dd>
                    <dt>
                      <Keys keys={["Ctrl", "Shift", "F"]} />
                    </dt>
                    <dd>Search every note</dd>
                    <dt>
                      <Keys keys={["Ctrl", "Shift", "O"]} />
                    </dt>
                    <dd>Jump to a heading</dd>
                    <dt>
                      <Keys keys={["Alt", "←"]} />
                    </dt>
                    <dd>Go back</dd>
                  </dl>
                </div>
              </div>
              <div>
                <h3>Keyboard first</h3>
                <p>Every command has a shortcut.</p>
              </div>
            </article>
          </div>
          <section className={styles.next} aria-labelledby="next-title">
            <h3 id="next-title">New in 0.2</h3>
            <dl>
              <dt>Later</dt>
              <dd>Boards for reels, videos, articles and images. Copy one, press Ctrl+V.</dd>
              <dt>Dark theme</dt>
              <dd>Near-black surfaces and hairline borders</dd>
              <dt>Workspaces</dt>
              <dd>Keep several note folders and switch from the sidebar</dd>
              <dt>Updates</dt>
              <dd>Narra updates itself from here on</dd>
            </dl>
          </section>
        </div>
      </section>

      <section id="install" className={`${styles.light} ${styles.section}`} aria-labelledby="install-title">
        <div className={styles.wrap}>
          <h2 id="install-title" className={styles.title}>
            Install
          </h2>
          <p className={styles.lede}>
            Windows installer, Linux AppImage and .deb on <a href={releases}>GitHub Releases</a>
          </p>
          <div className={styles.fromSource}>
            <div>
              <h3>Or build from source</h3>
              <p>
                Needs Node.js 22 and Rust. <a href={doc("getting-started.md")}>All prerequisites</a>
              </p>
            </div>
            <div className={styles.terminals}>
              <Terminal label="clone commands" lines={["git clone https://github.com/artemiui/narra.git", "cd narra"]} />
              <Terminal label="Windows install command" lines={["./scripts/install.ps1"]} />
              <Terminal label="Linux install command" lines={["sh scripts/install.sh"]} />
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.ditherField} ${styles.dark} ${styles.closing}`} aria-labelledby="close-title">
        <div className={styles.wrap}>
          <Seed size={128} />
          <h2 id="close-title" className={styles.title}>
            Open source under MIT
          </h2>
          <div className={styles.actions}>
            <a className={styles.button} href={repo}>
              View on GitHub
            </a>
            <a className={styles.ghost} href={doc("user-guide.md")}>
              <span>User guide</span>
              <Arrow />
            </a>
          </div>
        </div>
      </section>

      <footer className={`${styles.dark}`}>
        <div className={`${styles.wrap} ${styles.footer}`}>
          <span>Narra</span>
          <Link href="/">artemiui</Link>
        </div>
      </footer>
    </div>
  );
}
