import { Link } from '../router.jsx'
import BrandMark from './BrandMark.jsx'
import UiIcon from './UiIcon.jsx'
import './HomeView.css'

const CAPABILITIES = [
  {
    icon: 'shield',
    tag: 'WORKSPACES & RBAC',
    title: 'Multi-tenant team structure',
    description:
      'Keep client teams or departments isolated inside dedicated workspaces with Owner, Admin, Member, and Viewer access levels and clean ownership transfer.',
  },
  {
    icon: 'kanban',
    tag: 'PROJECTS & KANBAN',
    title: 'Tasks, subtasks, and comments',
    description:
      'Organize work across Planning, Active, Hold, and Completed projects with Kanban boards, priority tracking, deadlines, nested subtasks, and team discussions.',
  },
  {
    icon: 'message-square',
    tag: 'REAL-TIME COLLABORATION',
    title: 'Live activity, inbox & team chat',
    description:
      'Stay aligned via STOMP WebSockets — instant activity feeds, unread notification badges, workspace chat channels, and private direct messages.',
  },
  {
    icon: 'calendar',
    tag: 'MEETINGS & ACTION ITEMS',
    title: 'Structured syncs with follow-ups',
    description:
      'Schedule team meetings, track attendee RSVPs (Invited, Accepted, Declined), capture meeting notes and outcomes, and convert decisions into checkable action items.',
  },
  {
    icon: 'file-text',
    tag: 'DOCUMENTS & VERSIONS',
    title: 'Living specs with snapshot restore',
    description:
      'Create searchable workspace documentation with tag filters, automatic revision snapshots on every title or content edit, and one-click version restore.',
  },
  {
    icon: 'teampilot',
    tag: 'TEAMPILOT AI',
    title: 'Project, meeting & task intelligence',
    description:
      'Generate executive health insights, detect overdue or unassigned risks, summarize meeting outcomes into action items, and break complex tasks into subtasks.',
  },
]

const RAG_PILLARS = [
  {
    step: '01',
    title: 'Automatic After-Commit Indexing',
    body: 'Projects, tasks, comments, meetings, documents, and workspace chat sync into the MySQL knowledge_vectors store automatically after every save — while private DMs stay excluded.',
  },
  {
    step: '02',
    title: 'Hybrid Semantic Embeddings',
    body: 'Embeds knowledge with Google Gemini text-embedding-004 when configured, or switches seamlessly to deterministic 256-dim local-semantic-v1 vectors for zero-dependency offline accuracy.',
  },
  {
    step: '03',
    title: 'Cited RAG Synthesis',
    body: 'Retrieve the top matching workspace context by cosine similarity plus lexical overlap, then synthesize grounded answers with clickable [TASK #ID] and [DOCUMENT #ID] citations.',
  },
]

const ROLES = [
  {
    name: 'Owner',
    icon: 'shield',
    badge: 'Full Control',
    points: [
      'Manage workspace settings & deletion',
      'Promote, demote, or remove any member',
      'Transfer workspace ownership safely',
      'Full access to projects, docs, AI & RAG',
    ],
  },
  {
    name: 'Admin',
    icon: 'users',
    badge: 'Team Lead',
    points: [
      'Invite members & adjust team roles',
      'Create, update & delete projects',
      'Run AI action extraction & breakdowns',
      'Moderate tasks, meetings & documents',
    ],
  },
  {
    name: 'Member',
    icon: 'user',
    badge: 'Contributor',
    points: [
      'Create & update tasks, subtasks & comments',
      'Join meetings, RSVP & toggle action items',
      'Author versioned docs & workspace chat',
      'Ask TeamPilot AI & search knowledge base',
    ],
  },
  {
    name: 'Viewer',
    icon: 'eye',
    badge: 'Read Only',
    points: [
      'Browse workspace projects & task boards',
      'Read documents, version history & feeds',
      'Run semantic search & read-only AI Q&A',
      'Protected from making destructive writes',
    ],
  },
]

const STACK = [
  'Java 21',
  'Spring Boot 4.1.2',
  'Spring Security + HS256 JWT',
  'MySQL 8 + Spring Data JPA',
  'STOMP WebSockets',
  'Google Gemini + Offline Fallback',
  'Vector Search & RAG',
  'React + Vite',
]

export default function HomeView({ isAuthenticated = false, onLogout }) {
  return (
    <div className="home-page">
      <header className="home-nav-wrap">
        <nav className="home-nav" aria-label="Primary navigation">
          <Link className="home-brand" to="/" aria-label="TeamOS home">
            <BrandMark className="home-brand-mark" />
            <span>
              team<span className="home-brand-accent">OS</span>
            </span>
          </Link>

          <div className="home-nav-links">
            <a href="#platform">Platform</a>
            <a href="#rag">AI &amp; RAG</a>
            <a href="#roles">Roles</a>
            <a href="#architecture">Architecture</a>
          </div>

          <div className="home-nav-actions">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="home-btn home-btn-ghost"
                  onClick={() => onLogout?.(null)}
                >
                  Sign out
                </button>
                <Link className="home-btn home-btn-primary" to="/app/projects">
                  Open workspace <span aria-hidden="true">→</span>
                </Link>
              </>
            ) : (
              <>
                <Link className="home-btn home-btn-ghost" to="/login">
                  Sign in
                </Link>
                <Link className="home-btn home-btn-primary" to="/signup">
                  Get started <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="home-hero">
          <div className="home-hero-copy">
            <span className="home-eyebrow">
              <span className="home-dot" /> MULTI-TENANT TEAM OPERATING SYSTEM
            </span>
            <h1>
              Run projects, teams, and AI knowledge in <span>one calm workspace.</span>
            </h1>
            <p className="home-hero-lead">
              TeamOS brings together workspace permissions, Kanban task execution, real-time STOMP
              collaboration, versioned documentation, structured meetings, and TeamPilot RAG intelligence
              inside one unified platform.
            </p>
            <div className="home-hero-cta">
              {isAuthenticated ? (
                <>
                  <Link className="home-btn home-btn-primary home-btn-lg" to="/app/projects">
                    Open workspace <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="home-btn home-btn-outline home-btn-lg" to="/app/ai">
                    <UiIcon name="teampilot" size={16} />
                    <span>Open TeamPilot AI</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link className="home-btn home-btn-primary home-btn-lg" to="/signup">
                    Create free account <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="home-btn home-btn-outline home-btn-lg" to="/login">
                    Sign in to workspace
                  </Link>
                </>
              )}
            </div>
            <div className="home-metrics" aria-label="Platform highlights">
              <div>
                <strong>6 Modules</strong>
                <span>Workspaces, Tasks, Chat, Meetings, Docs, AI</span>
              </div>
              <div>
                <strong>Real-Time</strong>
                <span>STOMP WebSockets + persistent inbox</span>
              </div>
              <div>
                <strong>RAG Built-In</strong>
                <span>Semantic search across workspace memory</span>
              </div>
            </div>
          </div>

          <aside className="home-preview-card" aria-label="Workspace product preview">
            <div className="home-window-bar" aria-hidden="true">
              <span className="home-window-url">teamos://workspace/core</span>
            </div>

            <div className="home-preview-top">
              <div className="home-preview-brand">
                <img
                  src="/teamos-logo.svg"
                  alt="TeamOS logo"
                  width="26"
                  height="26"
                  style={{ borderRadius: 7, display: 'block' }}
                />
                <strong>TeamOS Core · Sprint Workspace</strong>
              </div>
              <span className="home-pill" style={{ gap: 6 }}>
                <UiIcon name="teampilot" size={14} />
                <span>TeamPilot AI</span>
              </span>
            </div>

            <div className="home-preview-stats">
              <span className="home-stat">Completion <strong>84%</strong></span>
              <span className="home-stat">Active Sprint <strong>12 Tasks</strong></span>
              <span className="home-stat">Indexed Vectors <strong>6 Sources</strong></span>
            </div>

            <div className="home-preview-panel">
              <div className="home-preview-panel-head">
                <small>TEAMPILOT RAG QUERY</small>
                <span className="home-pill-dark">92% match</span>
              </div>
              <p className="home-preview-question">
                “Where did we finalize JWT rotation and Stripe retry deadlines?”
              </p>
              <p className="home-preview-answer">
                Rotation policy is defined in <strong>[DOCUMENT #14] Auth Token RFC</strong> and
                webhook idempotency is tracked in <strong>[TASK #201] Fix Stripe retry</strong>.
              </p>
            </div>

            <div className="home-preview-rows">
              <div className="home-preview-row">
                <span className="home-badge-type">TASK #201</span>
                <span className="home-row-title">Stripe webhook idempotency</span>
                <span className="home-badge-status">IN PROGRESS</span>
              </div>
              <div className="home-preview-row">
                <span className="home-badge-type">MEETING #34</span>
                <span className="home-row-title">Q4 Release Readiness Sync</span>
                <span className="home-badge-status">3 ACTIONS</span>
              </div>
              <div className="home-preview-row">
                <span className="home-badge-type">DOC #14</span>
                <span className="home-row-title">Auth Token RFC (v3)</span>
                <span className="home-badge-status">VERSIONED</span>
              </div>
            </div>
          </aside>
        </section>

        <section id="platform" className="home-section">
          <div className="home-section-head">
            <span className="home-eyebrow">COMPLETE PLATFORM</span>
            <h2>Everything modern engineering &amp; product teams need in sync</h2>
            <p>
              No scattered spreadsheets, detached chat threads, or lost meeting notes. Every artifact lives in
              one workspace graph with fine-grained permissions.
            </p>
          </div>

          <div className="home-feature-grid">
            {CAPABILITIES.map((item) => (
              <article key={item.title} className="home-feature-card">
                <div className="home-feature-top">
                  <span className="home-feature-icon">
                    <UiIcon name={item.icon} size={18} />
                  </span>
                  <span className="home-card-kicker">{item.tag}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="rag" className="home-dark-band">
          <div className="home-dark-inner">
            <div className="home-dark-head">
              <div>
                <span className="home-eyebrow home-eyebrow-light">
                  <span className="home-dot" /> SEMANTIC SEARCH &amp; VECTOR RAG
                </span>
                <h2>
                  Ask natural-language questions across your entire <span>team memory.</span>
                </h2>
              </div>
              <p>
                TeamPilot embeds projects, tasks, comments, meetings, documents, and team chat into a
                persistent vector index — giving instant answers with verifiable source citations, both with
                Google Gemini or offline.
              </p>
            </div>

            <div className="home-rag-grid">
              {RAG_PILLARS.map((pillar) => (
                <article key={pillar.step} className="home-rag-card">
                  <span className="home-rag-step">{pillar.step}</span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className="home-section">
          <div className="home-section-head">
            <span className="home-eyebrow">ACCESS CONTROL</span>
            <h2>Workspace-scoped role permissions built into every endpoint</h2>
            <p>
              Stateless HS256 JWT authentication combined with per-workspace membership validation guarantees
              strict tenant isolation and predictable permissions.
            </p>
          </div>

          <div className="home-role-grid">
            {ROLES.map((role) => (
              <article key={role.name} className="home-role-card">
                <div className="home-role-head">
                  <span className="home-role-title">
                    <UiIcon name={role.icon} size={16} />
                    <h3>{role.name}</h3>
                  </span>
                  <span className="home-pill">{role.badge}</span>
                </div>
                <ul>
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="architecture" className="home-section home-arch-section">
          <div className="home-arch-card">
            <div className="home-arch-copy">
              <span className="home-eyebrow">
                <UiIcon name="layers" size={14} /> ARCHITECTURE &amp; STACK
              </span>
              <h2>Engineered for reliability, speed, and clean modularity</h2>
              <p>
                Built on a modular domain architecture separating Auth, Workspaces, Projects, Tasks,
                Real-Time Collaboration, Meetings, Documents, TeamPilot AI, and Semantic Vector Search.
              </p>
            </div>
            <div className="home-stack-pills">
              {STACK.map((tech) => (
                <span key={tech} className="home-stack-pill">{tech}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="home-cta-banner">
          <div>
            <span className="home-eyebrow home-eyebrow-light">READY WHEN YOUR TEAM IS</span>
            <h2>Bring clarity to every sprint, meeting, and document.</h2>
            <p>Create your workspace in seconds or sign in to continue with your team.</p>
          </div>
          <div className="home-hero-cta">
            {isAuthenticated ? (
              <Link className="home-btn home-btn-gold home-btn-lg" to="/app/projects">
                Go to workspace <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <>
                <Link className="home-btn home-btn-gold home-btn-lg" to="/signup">
                  Get started free <span aria-hidden="true">→</span>
                </Link>
                <Link className="home-btn home-btn-ghost-light home-btn-lg" to="/login">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer-inner">
          <div className="home-brand home-brand-sm">
            <BrandMark className="home-brand-mark" />
            <span>
              team<span className="home-brand-accent">OS</span>
            </span>
          </div>
          <p>TeamOS · TeamPilot AI — Workspaces, Projects, Real-Time Collaboration &amp; Semantic RAG.</p>
        </div>
      </footer>
    </div>
  )
}
