"use client";
import React from 'react';
import { Eyebrow, ProjectCard } from "@/components/Primitives";
/* WorkPage.jsx — projects index */

const LINKEDIN_EXPERIENCE = "https://www.linkedin.com/in/agriya-yadav/details/experience/";

const WORK_ITEMS = [
  { num: "08", date: "ASHOKA UNIVERSITY", title: "Teaching assistant · Machine Learning",
    desc: "Teaching assistant for Machine Learning at Ashoka University.",
    href: LINKEDIN_EXPERIENCE,
    cat: "Work" },
  { num: "07", date: "SEP 2026", title: "TaskBound — a prompt-injection defense for AgentDojo",
    desc: "Checks each tool call against the user’s request. On 12 development cases, successful attacks fell from six to zero.",
    href: "/work/taskbound",
    cat: "Project" },
  { num: "06", date: "MAY — JUN 2026", title: "Wipro · AI intern",
    desc: "How much of a team’s reward should each agent share? I measured when cooperation broke down in a simulated supply chain.",
    href: "/work/wipro",
    cat: "Work" },
  { num: "05", date: "DEC 2025 — PRESENT", title: "h-ShARC",
    desc: "A routing model that cut tail risk by 14% under changing demand, travel costs, and service availability.",
    href: "/work/h-sharc",
    cat: "Project" },
  { num: "04", date: "MAY — JUL 2025", title: "Austere · ML SDE intern",
    desc: "Built fuzzy matching for database queries, extracted tables from scanned documents, and fine-tuned Mistral-7B.",
    href: LINKEDIN_EXPERIENCE,
    cat: "Work" },
  { num: "03", date: "FEB — MAY 2025", title: "turnsports.ai",
    desc: "A surface-aware Elo model picked 64% of ATP match winners before play began.",
    href: "/work/turnsports",
    cat: "Project" },
  { num: "02", date: "OCT 2025 — JAN 2026", title: "Order matching engine",
    desc: "A Python exchange simulator matching orders by price and time across 20 securities and 200 traders.",
    href: "/work/order-matching-engine",
    cat: "Project" },
  { num: "01", date: "2023 — PRESENT", title: "Quant championship · Stage 1",
    desc: "Placed 3,000th out of 152,000 entrants in the International Quant Championship.",
    cat: "Project" },
];

function WorkPage() {
  const [filter, setFilter] = React.useState("All");
  const cats = ["All", "Work", "Project"];
  const items = filter === "All" ? WORK_ITEMS : WORK_ITEMS.filter(i => i.cat === filter);

  return (
    <div>
      <section className="container" style={{ padding: "64px var(--s-7) 32px" }}>
        <Eyebrow section="01">Work</Eyebrow>
        <h1 style={{ marginTop: 14, marginBottom: 16 }}>
          Work and projects.
        </h1>
      </section>

      <section className="container" style={{ padding: "0 var(--s-7) 16px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", padding: "16px 0", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)", marginBottom: 24 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--ink-3)", marginRight: 8 }}>Filter</span>
          {cats.map(c => {
            const on = filter === c;
            const count = c === "All" ? WORK_ITEMS.length : WORK_ITEMS.filter(i => i.cat === c).length;
            return (
              <button key={c} aria-pressed={on} onClick={() => setFilter(c)} style={{
                fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 500,
                padding: "5px 10px", borderRadius: "var(--r-1)",
                background: on ? "var(--ink)" : "var(--paper)",
                color: on ? "var(--paper)" : "var(--ink-2)",
                boxShadow: on ? "none" : "inset 0 0 0 1px var(--rule)",
                border: 0, cursor: "pointer",
              }}>{c} · {count}</button>
            );
          })}
        </div>
        <div className="stack-sm" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {items.map(it => (
            <ProjectCard key={it.num} {...it}/>
          ))}
        </div>
      </section>
    </div>
  );
}



export default WorkPage;
