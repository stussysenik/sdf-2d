import React from "react";
import SdfViewport from "@shared/react/sdf-viewport.js";

const cards = [
  {
    eyebrow: "interaction idea",
    title: "Keep the shell calm and move the energy inside the field.",
    detail: "The page uses grid and flexbox for structure, while the pointer remaps contour pressure inside the live canvas.",
    accent: "var(--color-accent-lime)"
  },
  {
    eyebrow: "storybook use",
    title: "Tune the visual language without touching the ClojureScript shell.",
    detail: "This makes the surface easy to evolve as a design asset rather than a one-off sketch.",
    accent: "var(--color-accent-ice)"
  }
];

const metrics = [
  { label: "blend radius", value: "0.14", tone: "lime" },
  { label: "pointer lock", value: "46 ms", tone: "ice" },
  { label: "field memory", value: "stateless", tone: "ember" }
];

export interface SdfLabSurfaceProps {
  /** Small label above the main hero line. */
  eyebrow: string;
  /** Main concept title used in the story shell. */
  title: string;
  /** Supporting copy describing the interaction intent. */
  body: string;
}

export function SdfLabSurface({ eyebrow, title, body }: SdfLabSurfaceProps) {
  return (
    <main className="page-shell story-shell">
      <section className="hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">{eyebrow}</p>
          <h1 className="hero-title">{title}</h1>
          <p className="hero-body">{body}</p>
          <div className="signal-grid">
            {cards.map((card) => (
              <article
                key={card.title}
                className="signal-card"
                style={{ "--card-accent": card.accent } as React.CSSProperties}
              >
                <p className="signal-eyebrow">{card.eyebrow}</p>
                <h3 className="signal-title">{card.title}</h3>
                <p className="signal-detail">{card.detail}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="hero-stage-wrap">
          <SdfViewport
            label="Storybook stage"
            caption="Use this story to tune motion density, glow reserve, and blend mood before changing the app shell."
            metrics={metrics}
          />
        </div>
      </section>
    </main>
  );
}
