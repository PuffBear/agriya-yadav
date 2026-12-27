"use client";
import React from 'react';
import Link from "next/link";
import { Eyebrow } from "@/components/Primitives";
import { PAPERS } from "./papers";

/* ResearchPage.jsx — index of papers. Detail pages at /research/<slug>. */

function PaperRow({ p }) {
  const [hover, setHover] = React.useState(false);

  const Row = p.hasDetail ? Link : "article";
  const props = p.hasDetail ? { href: `/research/${p.slug}` } : {};
  return (
    <Row
      {...props}
      onMouseEnter={() => setHover(p.hasDetail)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        padding: "28px 0",
        borderBottom: "1px solid var(--rule)",
        transition: "opacity var(--dur-fast) var(--ease-standard)",
      }}
    >
      {/* meta line */}
      <div style={{
        display: "flex", gap: 10, alignItems: "baseline", flexWrap: "wrap",
        fontFamily: "var(--font-mono)", fontSize: 10,
        letterSpacing: "0.14em", textTransform: "uppercase",
        color: "var(--ink-3)", marginBottom: 10,
      }}>
        <span style={{ color: "var(--clay)" }}>№ {p.num}</span>
        <span>{[p.venue, p.collab].filter(Boolean).join(" · ")}</span>
        <span style={{ marginLeft: "auto", color: hover ? "var(--clay)" : "var(--ink-3)" }}>
          {p.hasDetail ? "read →" : "Write-up coming soon"}
        </span>
      </div>

      <h2 style={{
        fontSize: 28, lineHeight: 1.18, margin: "0 0 6px",
        textDecoration: hover ? "underline" : "none",
        textDecorationColor: "var(--clay)",
        textUnderlineOffset: "4px",
      }}>
        {p.title}
      </h2>

      {p.teaser && (
        <p style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--ink-2)", lineHeight: 1.6, margin: "10px 0 0", maxWidth: 680 }}>
          {p.teaser}
        </p>
      )}
    </Row>
  );
}

export default function ResearchPage() {
  return (
    <div>
      <section className="container" style={{ padding: "64px var(--s-7) 24px" }}>
        <Eyebrow section="01">Research · 2026 → 2027</Eyebrow>
        <h1 style={{ marginTop: 14, marginBottom: 16, maxWidth: 900 }}>
          Questions on what agents do when working alongside other agents.
        </h1>
        <p style={{
          fontFamily: "var(--font-serif)", fontSize: 19, lineHeight: 1.6,
          margin: 0, color: "var(--ink-2)", maxWidth: 720,
        }}>
          For some reason most questions I think about revolve around the same topic from different sides: failure and coordination.
        </p>
      </section>

      <section className="container" style={{ padding: "0 var(--s-7) 48px" }}>
        <div style={{ borderTop: "1px solid var(--rule)" }}>
          {PAPERS.map((p) => <PaperRow key={p.slug} p={p} />)}
        </div>

        <p className="t-caption" style={{ marginTop: 24, maxWidth: 680 }}>
          To get a hold on the longer write-ups, reach out by email - ask me for whichever one interests you and I’d love to talk to you about them, at{" "}
          <a href="mailto:agriya.yadav_ug2023@ashoka.edu.in">agriya.yadav_ug2023@ashoka.edu.in</a>.
        </p>
      </section>
    </div>
  );
}
