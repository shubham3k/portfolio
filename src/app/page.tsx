'use client'

import Image from 'next/image'
import { useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  MoveUpRight,
  Sparkles,
} from 'lucide-react'

const projects = [
  {
    number: '01',
    category: 'MULTIMODAL RAG · PERSONAL KNOWLEDGE',
    title: 'Personal Life OS',
    description: 'A multimodal retrieval system that searches text, OCR-extracted images, and audio transcripts across a personal knowledge base.',
    stack: ['Python', 'FastAPI', 'LangChain', 'ChromaDB', 'pgvector', 'Whisper'],
    visual: 'sonar',
    mark: '92% retrieval · 01',
    result: '92% retrieval accuracy · 1,000+ documents · sub-500 ms queries',
  },
  {
    number: '02',
    category: 'AGENTIC SYSTEMS · VOICE AI',
    title: 'Voice Agents for Enterprise',
    description: 'Bilingual English and Hindi voice agents for real estate and insurance, handling lead qualification, objection handling, and CRM handoff.',
    stack: ['LLM APIs', 'Voice AI', 'Prompt design', 'CRM APIs'],
    visual: 'sentiment',
    mark: 'English + Hindi · 02',
    result: 'Production deployments for real estate and insurance clients',
  },
  {
    number: '03',
    category: 'WORKFLOW AUTOMATION · PRODUCTION',
    title: 'n8n Agency Automation Suite',
    description: 'Three client-serving AI workflows deployed over HTTPS: client onboarding, platform-specific caption generation, and weekly campaign reports.',
    stack: ['n8n', 'Gemini API', 'Docker', 'Nginx', 'AWS EC2'],
    visual: 'auth',
    mark: '3 live workflows · 03',
    result: 'Live on AWS EC2 · onboarding strategy brief in 60 seconds',
  },
  {
    number: '04',
    category: 'LLM RELIABILITY · AGENTIC RAG',
    title: 'Fallback, memory & semantic cache',
    description: 'A resilient LLM layer combining provider fallbacks, circuit breakers, validated outputs, semantic caching, and persistent agent memory.',
    stack: ['Groq', 'Cerebras', 'Gemini', 'Ollama', 'Pydantic', 'pgvector'],
    visual: 'fallback',
    mark: '89% cache hit · 04',
    result: 'Four-provider fallback · 89% cache hit rate',
  },
]

const skillGroups = [
  { title: 'Languages', skills: ['JavaScript', 'TypeScript', 'Python', 'Java', 'C'] },
  { title: 'Frontend', skills: ['React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS'] },
  { title: 'Backend & data', skills: ['Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'GraphQL'] },
  { title: 'Tools & foundations', skills: ['Git', 'Docker', 'Postman', 'Jupyter', 'Linux', 'Data structures', 'OOP'] },
]

const experience = [
  {
    roman: 'I', period: 'MAR 2026 — PRESENT', company: 'digiPanda Consulting Pvt. Ltd.', role: 'AI Automation Engineer', focus: 'Agentic Systems & Voice AI', place: 'Noida, India · Onsite',
    points: [
      'Built and deployed bilingual English/Hindi voice agents for real estate and insurance, automating lead qualification, objection handling, and CRM handoff.',
      'Created 50+ multi-step n8n, Make.com, and Zapier workflows to replace manual information extraction, classification, and content-processing handoffs.',
      'Integrated LLM agents with CRM APIs and owned delivery from requirements through deployment, monitoring, and documentation.',
    ],
  },
  {
    roman: 'II', period: 'AUG 2025 — JAN 2026', company: 'Seceon Inc.', role: 'Software Engineer Intern', focus: 'AI Platform & MCP Server', place: 'Hybrid',
    points: [
      'Built MCP integrations and tool-calling pipelines so LLMs could query live security data in an AI-driven SIEM platform.',
      'Developed Python log-parsing and ingestion services that normalized firewall and network-device logs into structured, AI-ready formats.',
      'Contributed to scalable backend services for high-volume event streams and AI-based classification.',
    ],
  },
  {
    roman: 'III', period: 'JUL 2025 — AUG 2025', company: 'KPB Support Solution Pvt. Ltd.', role: 'Backend Developer Intern', focus: 'Node.js & Express.js', place: 'Remote',
    points: [
      'Designed backend architecture and REST APIs for an ERP system with JWT authentication and role-based access control.',
      'Designed PostgreSQL schemas and MongoDB aggregation queries, and improved API performance with query optimization and structured data modeling.',
    ],
  },
]

function SectionHeading({ index, eyebrow, title, accent }: { index: string; eyebrow: string; title: string; accent?: string }) {
  return (
    <div className="editorial-heading">
      <div className="editorial-kicker"><span>{index}</span><i />{eyebrow}</div>
      <h2>{title}{accent && <> <em>{accent}</em></>}</h2>
    </div>
  )
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <main id="top" className="editorial-site">
      <header className="editorial-header">
        <a href="#top" className="editorial-brand">SK<span>.</span></a>
        <button className={`mobile-menu-toggle${menuOpen ? ' is-open' : ''}`} type="button" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen((open) => !open)}><span /><span /></button>
        <nav className={menuOpen ? 'is-open' : ''} aria-label="Main navigation">
          <a href="#journey" onClick={() => setMenuOpen(false)}><span>I</span> Journey</a>
          <a href="#work" onClick={() => setMenuOpen(false)}><span>II</span> Work</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}><span>III</span> Experience</a>
          <a href="#instruments" onClick={() => setMenuOpen(false)}><span>IV</span> Instruments</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}><span>V</span> Contact</a>
        </nav>
        <a className="header-availability" href="mailto:shubhamkushwaha2536@gmail.com"><span /> Open to work</a>
      </header>

      <section className="editorial-hero">
        <div className="hero-artwork" aria-hidden="true">
          <div className="art-haze" />
          <div className="art-moon" />
          <div className="art-horizon" />
          <div className="art-water" />
          <div className="art-landscape" />
          <div className="art-grain" />
          <span className="art-caption">A STUDY IN CURIOSITY · 2026</span>
        </div>
        <div className="hero-content">
          <div className="hero-overline"><span /> AI AUTOMATION ENGINEER <i /> NOIDA, INDIA</div>
          <h1>Shubham<br /><em>Kushwaha</em></h1>
          <div className="hero-bottom-line"><span />AI systems, built for the real world.</div>
          <p className="hero-description">I build LLM-integrated applications and automation workflows, taking AI from prototype to production with reliable APIs, retrieval, voice agents, and thoughtful engineering.</p>
          <div className="hero-links">
            <a className="primary-link" href="https://drive.google.com/file/d/1kZCLOSbtTa63ecW8r6O_0M84srmIU_T8/view?usp=drive_link" target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15} /></a>
            <a className="secondary-link" href="#work">Explore my work <ArrowDown size={14} /></a>
          </div>
          <div className="hero-socials">
            <a href="https://github.com/shubham3k" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17} /></a>
            <a href="https://www.linkedin.com/in/shubham-kushwaha-bb1712251/" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>
            <a href="https://leetcode.com/shubham_3k/" target="_blank" rel="noreferrer" aria-label="LeetCode"><span className="leetcode-mark">LC</span></a>
          </div>
        </div>
          <div className="hero-index">AI · AUTOMATION · BACKEND<br /><span>THE PORTFOLIO OF SHUBHAM KUSHWAHA</span></div>
      </section>

      <section id="journey" className="journey-section editorial-section">
        <div className="content-shell">
          <SectionHeading index="I" eyebrow="THE JOURNEY" title="From APIs to" accent="agentic systems." />
          <div className="journey-intro">
            <p className="journey-lede">Building the systems that make AI useful, dependable, and ready for production.</p>
            <p>My work spans LLM integrations, retrieval pipelines, voice agents, backend services, and workflow automation. I care about what happens beyond the prototype: validation, reliability, observability, and the handoff to real systems.</p>
          </div>
          <div className="journey-stats">
            <div><strong>50<span>+</span></strong><span>automation workflows built</span></div>
            <div><strong>200<span>K+</span></strong><span>embeddings in retrieval pipeline</span></div>
            <div><strong>&lt;500<span>ms</span></strong><span>multimodal RAG query latency</span></div>
            <div><strong>3</strong><span>production AI pipelines on AWS</span></div>
          </div>
          <div className="journey-education"><div className="journey-marker"><span>✳</span><i /></div><div className="journey-year">2022 — 2026</div><div className="journey-description"><h3>Kashi Institute of Technology, Varanasi</h3><p>B.Tech in Computer Science and Engineering <span className="education-score">CGPA 7.49</span></p></div><span className="journey-detail">EDUCATION</span></div>
          <div className="achievement-strip"><span>ALSO IN THE TOOLKIT</span><p>160+ LeetCode problems <i /> DevOps on Google Cloud · KodeKloud <i /> GIS · IIRS & ISRO <i /> McKinsey Forward Program</p></div>
        </div>
      </section>

      <section id="work" className="work-section editorial-section">
        <div className="content-shell">
          <SectionHeading index="II" eyebrow="SELECTED WORK" title="Systems that do" accent="the work." />
          <div className="work-intro"><p>Retrieval, voice, and automation systems designed around real workflows, measurable outcomes, and the details that make a deployment hold up.</p><span>AI SYSTEMS · AUTOMATION · RETRIEVAL</span></div>
          <div className="project-list">
            {projects.map((project) => (
              <article className="editorial-project" key={project.number}>
                <a href="https://github.com/shubham3k" target="_blank" rel="noreferrer" className={`project-art ${project.visual}`} aria-label={`Explore ${project.title} on GitHub`}>
                  <span className="project-art-index">FIG. {project.number}</span>
                  {project.visual === 'sonar' && <div className="sonar-disc"><i /><i /><i /><b /></div>}
                  {project.visual === 'sentiment' && <div className="sentiment-art"><span>thought</span><span>feeling</span><span>meaning</span><i /></div>}
                  {project.visual === 'auth' && <div className="auth-art"><i /><i /><i /><span>AUTH / VERIFIED</span></div>}
                  {project.visual === 'fallback' && <div className="fallback-art"><span>QUERY</span><i /><b>LLM ROUTER</b><i /><div><em>GROQ</em><em>GEMINI</em><em>OLLAMA</em></div><small>RETRY · CACHE · VALIDATE</small></div>}
                  <span className="project-art-label">{project.mark}</span>
                  <span className="project-art-open"><ArrowUpRight size={18} /></span>
                </a>
                <div className="project-copy">
                  <div className="project-category">{project.category} <span>· {project.number}</span></div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="project-result"><Sparkles size={12} />{project.result}</div>
                  <div className="project-stack">{project.stack.map((tool) => <span key={tool}>{tool}</span>)}</div>
                  <a className="project-detail-link" href="https://github.com/shubham3k" target="_blank" rel="noreferrer">View project <ArrowUpRight size={14} /></a>
                </div>
              </article>
            ))}
          </div>
          <a className="all-work-link" href="https://github.com/shubham3k" target="_blank" rel="noreferrer">More experiments and code on GitHub <ArrowUpRight size={15} /></a>
        </div>
      </section>

      <section id="experience" className="experience-section editorial-section">
        <div className="content-shell">
          <SectionHeading index="III" eyebrow="EXPERIENCE" title="Work that ships to" accent="production." />
          <div className="experience-grid">
            <div className="experience-column">
              <div className="subsection-label">CAREER NOTES <span>2025 — NOW</span></div>
              <div className="career-summary"><span className="career-rule" /><p>Three teams, one consistent thread: taking intelligent software beyond a demo and into the workflows people rely on.</p><a className="experience-resume" href="https://drive.google.com/file/d/1kZCLOSbtTa63ecW8r6O_0M84srmIU_T8/view?usp=drive_link" target="_blank" rel="noreferrer">Full résumé <ArrowUpRight size={14} /></a></div>
            </div>
            <div className="instruments-column">
              <div className="subsection-label">CAREER TIMELINE <span>03 ROLES</span></div>
              <div className="experience-list">
                {experience.map((role) => <article className="role-entry" key={role.company}><div className="role-topline"><span className="role-index">{role.roman}</span><span className="role-period">{role.period}</span><span className="role-place">{role.place}</span></div><h3>{role.company}</h3><div className="role-title">{role.role} <span>· {role.focus}</span></div><ul>{role.points.map((point) => <li key={point}>{point}</li>)}</ul></article>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="instruments" className="instrument-section editorial-section">
        <div className="content-shell">
          <SectionHeading index="IV" eyebrow="INSTRUMENTS" title="A practical" accent="toolkit." />
          <div className="instrument-grid">{skillGroups.map((group, index) => <article className="instrument-card" key={group.title}><span>0{index + 1} / {group.title.toUpperCase()}</span><div className="instrument-list">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div></article>)}</div>
          <div className="specialist-stack"><span>LLM & AI</span><p>OpenAI · Anthropic · Gemini · LangChain · LangGraph · CrewAI · MCP · Prompt design · Structured outputs · Tool calling · Pydantic</p></div>
          <div className="specialist-stack"><span>RETRIEVAL & AUTOMATION</span><p>RAG · Embeddings · ChromaDB · pgvector · HNSW · Hybrid search · Semantic caching · n8n · Make.com · Zapier</p></div>
          <div className="specialist-stack"><span>RELIABILITY & INFRA</span><p>JWT · RBAC · Rate limits · Retries · Logging · AWS EC2/S3 · Docker · Nginx · GitHub Actions · Linux</p></div>
        </div>
      </section>

      <section id="contact" className="contact-section">
        <div className="contact-art" aria-hidden="true"><Image src="/data/img2.jpeg" alt="" fill sizes="100vw" /></div>
        <div className="content-shell contact-content">
          <div className="editorial-kicker"><span>V</span><i />CONTACT</div>
          <p className="contact-overline">BUILDING SOMETHING THOUGHTFUL?</p>
          <h2>Let&apos;s make<br /><em>it matter.</em></h2>
          <p className="contact-copy">I&apos;m always open to a good conversation, a fresh challenge, or the right opportunity.</p>
          <a className="contact-email" href="mailto:shubhamkushwaha2536@gmail.com">shubhamkushwaha2536@gmail.com <MoveUpRight size={17} /></a>
          <div className="contact-socials">
            <a href="https://github.com/shubham3k" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a>
            <a href="https://www.linkedin.com/in/shubham-kushwaha-bb1712251/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a>
            <a href="https://leetcode.com/shubham_3k/" target="_blank" rel="noreferrer">LeetCode <ArrowUpRight size={13} /></a>
          </div>
          <footer className="editorial-footer"><a href="#top" className="editorial-brand">SK<span>.</span></a><span>MADE WITH CURIOSITY · INDIA</span><span>© {new Date().getFullYear()} SHUBHAM KUSHWAHA</span></footer>
        </div>
      </section>
    </main>
  )
}
