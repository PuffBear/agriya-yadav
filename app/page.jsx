"use client";
import React from 'react';
import Link from "next/link";
import Image from "next/image";
import { Eyebrow, StatBlock, Footnote } from "@/components/Primitives";
import { PAPERS } from "./research/papers";
/* HomePage.jsx — landing page */

function HomePage() {
  const featured = PAPERS.filter(p => p.hasDetail).slice(0, 2);

  return (
    <div>
      {/* Hero — portrait left, name + bio + links right */}
      <section className="grid-bg" style={{ borderBottom: "1px solid var(--rule)" }}>
        <div className="container stack-sm" style={{
          padding: "64px var(--s-7) 72px",
          display: "grid",
          gridTemplateColumns: "minmax(0, 300px) minmax(0, 1fr)",
          gap: 56,
          alignItems: "start",
        }}>
          <Image
            className="hero-portrait"
            src="/assets/agriya.jpg"
            alt="Agriya Yadav sitting on the steps of a stone monument"
            width={739}
            height={1600}
            sizes="(max-width: 768px) 260px, 300px"
            priority
          />
          <div style={{ maxWidth: 640 }}>
            <Eyebrow section="01">Index · 2026</Eyebrow>
            <h1 style={{
              fontFamily: "var(--font-serif)", fontSize: "clamp(34px, 4vw, 44px)", fontWeight: 500,
              letterSpacing: "-0.02em", lineHeight: 1.1, margin: "14px 0 0",
            }}>
              Agriya Yadav
            </h1>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: 22, lineHeight: 1.35, margin: "10px 0 0", color: "var(--ink-2)" }}>
              Math, code, and the occasional <em>winning</em><span className="t-fnref">¹</span> shot.
            </p>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: 18, lineHeight: 1.6, margin: "28px 0 0", color: "var(--ink-2)" }}>
              I&rsquo;m a senior at <a href="https://www.ashoka.edu.in/" target="_blank" rel="noopener noreferrer">Ashoka</a> reading mathematics and computer science. My work sits mostly on deep learning, game theory, and reinforcement learning. Most recently I’ve tackled questions specifically on how agents coordinate. Lately been working and reading a lot on physical AI.
            </p>
            <p style={{ fontFamily: "var(--font-serif)", fontSize: 18, lineHeight: 1.6, margin: "16px 0 0", color: "var(--ink-2)" }}>
              Away from the work it’s mostly music, architecture, and watching sport — MLB, NBA, and tennis — along with an uncontrollable run of movies and TV shows. What’s currently on rotation is on the <Link href="/shelf">shelf</Link>. Before all of this I was a tennis player — ranked first in India in the AITA U-14/U-16, semifinalist at the Junior Australian Open.
            </p>
            <div className="pill-links">
              <a href="https://github.com/PuffBear" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://x.com/aggubandar" target="_blank" rel="noopener noreferrer">X</a>
              <a href="https://www.linkedin.com/in/agriya-yadav/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="/agriya-yadav-cv.pdf" target="_blank" rel="noopener noreferrer">CV (PDF)</a>
            </div>
          </div>
        </div>
      </section>

      {/* Research — two featured papers side by side */}
      <section className="container" style={{ padding: "56px var(--s-7) 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
          <Eyebrow section="02">Research</Eyebrow>
          <Link href="/research" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink-2)" }}>
            all {PAPERS.length} papers →
          </Link>
        </div>
        <div className="stack-sm" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start" }}>
          {featured.map((p) => (
            <div key={p.slug}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--ink-3)", marginBottom: 8 }}>
                {[p.collab, p.venue].filter(Boolean).join(" · ")}
              </div>
              <h2 style={{ fontSize: 28, marginBottom: 14 }}>
                {p.title}
              </h2>
              <p style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--ink-2)", lineHeight: 1.6, margin: 0 }}>
                {p.teaser}
              </p>
              <Link href={`/research/${p.slug}`} style={{
                display: "inline-block",
                marginTop: 18, padding: "8px 14px", borderRadius: "var(--r-2)",
                background: "var(--ink)", color: "var(--paper)", border: 0,
                fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 500,
                textDecoration: "none",
              }}>
                Read the note &nbsp;→
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ padding: "72px var(--s-7) 0" }}>
        <Eyebrow section="03" style={{ marginBottom: 18 }}>Recent little wins</Eyebrow>
        <div className="stack-sm" style={{
          display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)",
        }}>
          <StatBlock
            num={<a href="https://www.imdb.com/title/tt24053860/">The Day of the Jackal</a>}
            label="Just finished watching"
          />
          <StatBlock
            num={<a href="https://www.imdb.com/title/tt13918446/">Harry Potter</a>}
            label="Now watching · HBO"
            footnote="struggled to leave the old harry potter movies behind, but mostly definitely loving the HBO show"
          />
        </div>
      </section>

      <section className="container" style={{ padding: "72px var(--s-7) 0" }}>
        <Eyebrow section="04" style={{ marginBottom: 18 }}>Lately</Eyebrow>
        <div className="stack-sm" style={{
          borderTop: "1px solid var(--rule)",
          borderBottom: "1px solid var(--rule)",
          padding: "28px 0",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.4fr)",
          gap: 40,
          alignItems: "baseline",
        }}>
          <div>
            <div style={{
              fontFamily: "var(--font-serif)",
              fontSize: 34,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
            }}>
              *****
            </div>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--clay)",
              marginTop: 8,
            }}>
              Physical AI &nbsp;·&nbsp; early
            </div>
          </div>
          <p style={{
            fontFamily: "var(--font-serif)",
            fontSize: 19,
            lineHeight: 1.6,
            margin: 0,
            color: "var(--ink-2)",
          }}>
            been reading up a lot on physical ai, specifically in a multi-agent setting. too early to write the page it deserves, so this is the whole announcement - the work above is most of the reason it exists.
          </p>
        </div>
      </section>

      {/* Footnotes */}
      <section className="container" style={{ padding: "72px var(--s-7) 24px" }}>
        <div style={{ borderTop: "1px solid var(--rule)", paddingTop: 18, display: "flex", flexDirection: "column", gap: 8, maxWidth: 720 }}>
          <Footnote n="1">Winning is a strong word. Before the match, my <Link href="/work/turnsports">tennis model</Link> picks the winner about two times in three, and on grass it does worse.</Footnote>
        </div>
      </section>
    </div>
  );
}



export default HomePage;
