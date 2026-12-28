import { Link } from '../router.jsx'
import BrandMark from './BrandMark.jsx'
import UiIcon from './UiIcon.jsx'
import './HomeView.css'

const CAPABILITIES = [
  {
    icon: 'shield',
    tag: 'WORKSPACES',
    title: 'Workspaces & permissions',
    description: 'Separate teams and projects with Owner, Admin, Member, and Viewer roles.',
  },
  {
    icon: 'kanban',
    tag: 'PROJECTS & TASKS',
    title: 'Kanban boards & subtasks',
    description: 'Track priorities, deadlines, nested subtasks, and discussions in one place.',
  },
  {
    icon: 'message-square',
    tag: 'COLLABORATION',
    title: 'Team chat & live updates',
    description: 'Channels, direct messages, activity feeds, and instant notifications.',
  },
  {
    icon: 'calendar',
    tag: 'MEETINGS',
    title: 'Syncs, RSVPs & actions',
    description: 'Schedule meetings, capture notes, and track follow-up action items.',
  },
  {
    icon: 'file-text',
    tag: 'DOCUMENTS',
    title: 'Versioned team docs',
    description: 'Write shared docs with automatic revision history and one-click restore.',
  },
  {
    icon: 'teampilot',
    tag: 'TEAMPILOT AI',
    title: 'Insights & smart search',
    description: 'Summarize meetings, break down tasks, and search across workspace history.',
  },
]

const AI_PILLARS = [
  {
    step: '01',
    title: 'Always up to date',
    body: 'Projects, tasks, meetings, documents, and team chat stay searchable as your team works.',
  },
  {
    step: '02',
    title: 'Search by meaning',
    body: 'Find relevant tasks, decisions, and docs even when you do not remember exact keywords.',
  },
  {
    step: '03',
    title: 'Source-backed answers',
    body: 'Ask questions and jump directly to the referenced tasks, meetings, or documents.',
  },
]

const ROLES = [
  {
    name: 'Owner',
    icon: 'shield',
    badge: 'Full Access',
    points: [
      'Workspace settings & ownership transfer',
      'Full member, project, and data control',
    ],
  },
  {
    name: 'Admin',
    icon: 'users',
    badge: 'Team Lead',
    points: [
      'Invite members and manage team roles',
      'Create, edit, and organize projects',
    ],
  },
  {
    name: 'Member',
    icon: 'user',
    badge: 'Contributor',
    points: [
      'Manage tasks, meetings, docs, and chat',
      'Use TeamPilot AI and workspace search',
    ],
  },
  {
    name: 'Viewer',
    icon: 'eye',
    badge: 'Read Only',
    points: [
      'Browse projects, tasks, docs, and feeds',
      'Search knowledge without making edits',
    ],
  },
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
            <a href="#platform">Features</a>
            <a href="#ai">TeamPilot AI</a>
            <a href="#roles">Roles</a>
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
              <span className="home-dot" /> TEAM WORKSPACE
            </span>
            <h1>
              Projects, chat, docs, and AI in <span>one calm workspace.</span>
            </h1>
            <p className="home-hero-lead">
              Keep tasks, meetings, team discussions, and documentation organized in one place with built-in AI assistance.
            </p>
            <div className="home-hero-cta">
              {isAuthenticated ? (
                <>
                  <Link className="home-btn home-btn-primary home-btn-lg" to="/app/projects">
                    Open workspace <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="home-btn home-btn-outline home-btn-lg" to="/app/ai">
                    <UiIcon name="teampilot" size={16} />
                    <span>TeamPilot AI</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link className="home-btn home-btn-primary home-btn-lg" to="/signup">
                    Create account <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="home-btn home-btn-outline home-btn-lg" to="/login">
                    Sign in
                  </Link>
                </>
              )}
            </div>
            <div className="home-metrics" aria-label="Platform highlights">
              <div>
                <strong>Projects &amp; Tasks</strong>
                <span>Kanban boards, subtasks, and filters</span>
              </div>
              <div>
                <strong>Live Collaboration</strong>
                <span>Team channels, DMs, and inbox</span>
              </div>
              <div>
                <strong>TeamPilot AI</strong>
                <span>Insights, summaries, and search</span>
              </div>
            </div>
          </div>

          <aside className="home-preview-card" aria-label="Workspace product preview">
            <div className="home-window-bar" aria-hidden="true">
              <span className="home-window-url">Core Workspace</span>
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
                <strong>Core Sprint</strong>
              </div>
              <span className="home-pill" style={{ gap: 6 }}>
                <UiIcon name="teampilot" size={14} />
                <span>TeamPilot AI</span>
              </span>
            </div>

            <div className="home-preview-stats">
              <span className="home-stat">Completion <strong>84%</strong></span>
              <span className="home-stat">Active <strong>12 Tasks</strong></span>
            </div>

            <div className="home-preview-panel">
              <div className="home-preview-panel-head">
                <small>TEAMPILOT</small>
                <span className="home-pill-dark">92% match</span>
              </div>
              <p className="home-preview-question">
                “Where are the release deadlines and action items?”
              </p>
              <p className="home-preview-answer">
                Tracked in <strong>Q4 Release Sync</strong> and <strong>Billing Retry</strong>.
              </p>
            </div>

            <div className="home-preview-rows">
              <div className="home-preview-row">
                <span className="home-badge-type">TASK</span>
                <span className="home-row-title">Finalize release checklist</span>
                <span className="home-badge-status">IN PROGRESS</span>
              </div>
              <div className="home-preview-row">
                <span className="home-badge-type">MEETING</span>
                <span className="home-row-title">Q4 Release Readiness Sync</span>
                <span className="home-badge-status">3 ACTIONS</span>
              </div>
              <div className="home-preview-row">
                <span className="home-badge-type">DOC</span>
                <span className="home-row-title">Deployment Runbook</span>
                <span className="home-badge-status">v3</span>
              </div>
            </div>
          </aside>
        </section>

        <section id="platform" className="home-section">
          <div className="home-section-head">
            <span className="home-eyebrow">FEATURES</span>
            <h2>Everything your team needs in one place</h2>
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

        <section id="ai" className="home-dark-band">
          <div className="home-dark-inner">
            <div className="home-dark-head">
              <div>
                <span className="home-eyebrow home-eyebrow-light">
                  <span className="home-dot" /> TEAMPILOT AI
                </span>
                <h2>
                  Find answers across your <span>entire workspace.</span>
                </h2>
              </div>
              <p>
                Ask questions in plain language and get answers grounded in your tasks, meetings, documents, and team discussions.
              </p>
            </div>

            <div className="home-rag-grid">
              {AI_PILLARS.map((pillar) => (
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
            <span className="home-eyebrow">ROLES</span>
            <h2>Clear access control for every team</h2>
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

        <section className="home-cta-banner">
          <div>
            <h2>Ready to get started?</h2>
            <p>Create your workspace or sign in to continue.</p>
          </div>
          <div className="home-hero-cta">
            {isAuthenticated ? (
              <Link className="home-btn home-btn-gold home-btn-lg" to="/app/projects">
                Open workspace <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <>
                <Link className="home-btn home-btn-gold home-btn-lg" to="/signup">
                  Get started <span aria-hidden="true">→</span>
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
          <p>© {new Date().getFullYear()} TeamOS</p>
        </div>
      </footer>
    </div>
  )
}
