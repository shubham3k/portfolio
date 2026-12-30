# Shubham Kushwaha — Portfolio

Personal portfolio for Shubham Kushwaha, AI Engineer focused on agentic AI, real-time voice agents, RAG pipelines, chatbots, and GenAI automation.

## Highlights

- **WebGL header** — red halftone wave shader, ported from saadb.me's flowing dither field (light and dark themes).
- **Experience → Projects → Skills → Education & Certifications** — a concise, editorial layout built to be skimmed in a glimpse.
- **Case-study drawer** — problem, architecture flow, outcomes, and stack for each selected project.
- **Cloud footer** — interactive WebGL clouds with a grass, clover, and wildflower garden bed growing along the bottom edge.

## Tech stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Framer Motion
- Raw WebGL / GLSL shaders

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
```

## Project structure

```
src/
  app/            layout, page, global styles and theme tokens
  components/     DitherHeader, PortfolioApp, CaseStudyDrawer, CloudFooter, GardenBed, cloud + wave shaders
  data/           profile, experience, projects, skills, education & certifications
public/
  footer-clouds.jpg, textures/clover.webp
```

Content lives in `src/data/portfolio.ts`.
