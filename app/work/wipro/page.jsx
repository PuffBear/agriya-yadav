"use client";
import React from 'react';
import {
  SectionRule, PaperHeader, RequestFullWriteup,
} from "@/components/Paper";
import { CollapseBoundaryChart, HorizonSlideChart, LossAversionTransferChart } from "@/components/Charts";

export default function WiproPage() {
  return (
    <article className="container-prose" style={{ padding: "48px var(--s-7) 32px" }}>

      <PaperHeader
        backHref="/work"
        backLabel="All work"
        venue="Internship"
        year="May – June 2026"
        title="Wipro · AI intern"
        authors={["A. YADAV", "GURGAON"]}
        abstract="How much should a team share its rewards before cooperation breaks down?"
      />

      <p className="t-prose">
        In a supply chain, each agent can earn a reward for its own performance or
        for how well the whole chain does. I varied the weight w on the team reward
        and measured how often agents stopped doing their share of the work.
      </p>
      <p className="t-prose">
        I defined the threshold as the point where half the runs met the same
        pre-set criterion for low cooperation. On the six-node supply chain, that
        point was w<sub>crit</sub> = 0.666, with a bootstrap confidence interval
        of [0.635, 0.694]. I then tested how the result changed with training time,
        loss aversion and the curvature of the value function.
      </p>

      <SectionRule />

      <CollapseBoundaryChart />

      <p className="t-prose">
        At a fixed training budget the boundary is tightly estimated, with a 10–90 transition
        width of about a fifth of the mixture axis — a resolved, non-flat crossing rather
        than phase-like sharpness. Three independent estimators agree to within 0.02.
      </p>

      <HorizonSlideChart />

      <p className="t-prose">
        It is also finite-horizon, which matters for anyone wanting to quote a number: the
        boundary slides left log-linearly with the training budget, and the same slide
        recurs in both transfer environments under a centralized critic. At any fixed budget
        w<sub>crit</sub> is well-defined, so horizon dependence does not make it arbitrary —
        but a threshold without its budget is meaningless.
      </p>

      <LossAversionTransferChart />

      <p className="t-prose">
        Loss aversion moves the boundary right and value curvature moves it left, which is
        why the two are decomposed rather than reported as one prospect-theoretic treatment:
        folded together they partially cancel, under-reporting the loss-aversion effect by
        roughly half. The direction transfers across all four environment–algorithm
        combinations; the levels, the curvature sign and the functional form do not.
      </p>

      <RequestFullWriteup
        paper="Wipro — shared rewards and cooperation"
        covers={[
          "The instrument: pre-registered collapse labels, the estimator, and the bootstrap and Firth CI machinery",
          "Why the attractor language was dropped — the bimodality and dip tests that failed to reject unimodality",
          "The curvature / loss-aversion decomposition table, and the three matched controls it survives",
          "Transfer across supply chain, MPE and LBF, and the action-granularity scope condition",
          "The minority-node result: one loss-averse node nearly setting the team boundary",
          "The deconfounded position sweep that rules out a topological reading of it",
        ]}
      />
    </article>
  );
}
