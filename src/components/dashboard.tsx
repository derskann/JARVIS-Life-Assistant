"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  BookOpen,
  BrainCircuit,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  Clock3,
  Dumbbell,
  Gamepad2,
  Goal,
  GraduationCap,
  LayoutDashboard,
  Lightbulb,
  Send,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";

const navigation: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "#top", icon: LayoutDashboard },
  { label: "My Goals", href: "#goals", icon: Goal },
  { label: "School", href: "#academic-progress", icon: GraduationCap },
  { label: "Daily Planner", href: "#schedule", icon: CalendarDays },
  { label: "Fitness", href: "#fitness", icon: Dumbbell },
  { label: "Gaming", href: "#gaming", icon: Gamepad2 },
  { label: "AI Assistant", href: "#assistant", icon: BrainCircuit },
  { label: "Analytics", href: "#performance", icon: Activity },
  { label: "Settings", href: "/settings", icon: Settings },
];

const suggestions = [
  "What should I focus on today?",
  "Analyze my progress.",
  "Help me organize my week.",
];

const goals: {
  label: string;
  detail: string;
  value: number;
  icon: LucideIcon;
}[] = [
  { label: "Academic goals", detail: "Study streak · 5 days", value: 72, icon: BookOpen },
  { label: "Sports goals", detail: "Training sessions · 3 / 5", value: 58, icon: Dumbbell },
  { label: "Gaming goals", detail: "Rank progression · Platinum", value: 84, icon: Trophy },
  { label: "Personal projects", detail: "Weekly milestones · 4 / 8", value: 46, icon: BriefcaseBusiness },
];

const metrics: {
  id: string;
  label: string;
  value: string;
  change: string;
  caption: string;
  icon: LucideIcon;
  path: string;
}[] = [
  {
    id: "academic-progress",
    label: "Academic progress",
    value: "78%",
    change: "+6%",
    caption: "Coursework this month",
    icon: GraduationCap,
    path: "M1 23 C12 20, 15 22, 23 14 S34 17, 42 13 S51 16, 60 8 S72 12, 79 5 S92 8, 99 2",
  },
  {
    id: "fitness",
    label: "Fitness activity",
    value: "4.2h",
    change: "+12%",
    caption: "Active time this week",
    icon: Dumbbell,
    path: "M1 21 C10 23, 16 15, 24 18 S33 8, 42 14 S50 8, 59 12 S68 5, 77 9 S90 3, 99 4",
  },
  {
    id: "gaming",
    label: "Gaming performance",
    value: "1.34",
    change: "+0.08",
    caption: "Average K/D · 7 days",
    icon: Gamepad2,
    path: "M1 23 C12 19, 15 21, 22 17 S33 20, 40 11 S49 15, 58 13 S67 6, 74 9 S89 4, 99 2",
  },
];

const productivity = [
  { day: "Mon", hours: 2.8 },
  { day: "Tue", hours: 4.1 },
  { day: "Wed", hours: 3.4 },
  { day: "Thu", hours: 5.2 },
  { day: "Fri", hours: 4.4 },
  { day: "Sat", hours: 2.3 },
  { day: "Sun", hours: 3.7 },
];

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function subscribeToDate(onChange: () => void) {
  const interval = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(interval);
}

function getFormattedDate() {
  return dateFormatter.format(new Date());
}

function Sidebar({ profileName }: { profileName: string }) {
  const [activeLink, setActiveLink] = useState("Dashboard");
  const initials = profileName.slice(0, 2).toLocaleUpperCase();

  return (
    <aside className="sidebar">
      <a className="brand" href="#top" aria-label="NEXUS AI dashboard">
        <span className="brand-mark" aria-hidden="true">
          <Sparkles size={18} strokeWidth={1.7} />
        </span>
        <span>
          <span className="brand-wordmark">NEXUS AI</span>
          <span className="brand-caption">PERSONAL COMMAND</span>
        </span>
      </a>

      <p className="nav-label">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, href, icon: Icon }) => (
          <a
            key={label}
            className={`nav-link${activeLink === label ? " active" : ""}`}
            href={href}
            aria-current={activeLink === label ? "page" : undefined}
            onClick={() => setActiveLink(label)}
          >
            <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
            <span>{label}</span>
            {label === "AI Assistant" && <ArrowRight className="nav-arrow" size={13} aria-hidden="true" />}
          </a>
        ))}
      </nav>

      <div className="sidebar-spacer" />

      <div className="focus-card" aria-label="Today's focus">
        <div className="focus-card-top">
          <span><Zap size={13} /> DAILY FOCUS</span>
          <span>72%</span>
        </div>
        <strong>Keep your momentum</strong>
        <p>One step at a time. You&apos;re on track.</p>
        <div className="focus-track" aria-hidden="true"><span style={{ width: "72%" }} /></div>
      </div>

      <a className="profile-link" href="/settings" aria-label={`${profileName} profile settings`}>
        <span className="avatar" aria-hidden="true">{initials}</span>
        <span className="profile-copy">
          <strong>{profileName}</strong>
          <span>Personal workspace</span>
        </span>
        <ChevronDown size={14} color="#8290a4" aria-hidden="true" />
      </a>
    </aside>
  );
}

function PanelHeading({
  icon: Icon,
  title,
  subtitle,
  link,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  link?: { label: string; href: string };
}) {
  return (
    <div className="panel-header">
      <div className="panel-title-wrap">
        <span className="panel-icon"><Icon size={15} strokeWidth={1.7} aria-hidden="true" /></span>
        <span>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </span>
      </div>
      {link && <a className="text-link" href={link.href}>{link.label}<ArrowRight size={12} aria-hidden="true" /></a>}
    </div>
  );
}

function AssistantPanel() {
  const [prompt, setPrompt] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim()) return;
    setNotice("Demo mode: your question was not sent or processed. No AI is connected.");
    setPrompt("");
  }

  return (
    <section className="hero-panel" id="assistant" aria-labelledby="assistant-title">
      <div className="hero-copy">
        <div className="assistant-kicker">
          <span className="eyebrow">PERSONAL ASSISTANT</span>
          <span className="demo-badge">DEMO MODE</span>
        </div>
        <h2 id="assistant-title">JARVIS <span>at your service.</span></h2>
        <p className="hero-description">
          Your space to think clearly, plan intentionally, and make progress on what matters.
          This assistant preview is not connected to an AI service.
        </p>
        <form className="prompt-form" onSubmit={handleSubmit}>
          <Lightbulb size={16} aria-hidden="true" />
          <input
            aria-label="Type a question for the assistant demo"
            placeholder="Type a question to preview the interface..."
            value={prompt}
            onChange={(event) => {
              setPrompt(event.target.value);
              setNotice("");
            }}
          />
          <button className="send-button" type="submit" aria-label="Preview question">
            <Send size={15} aria-hidden="true" />
          </button>
        </form>
        <div className="suggestions" aria-label="Suggested questions">
          {suggestions.map((suggestion) => (
            <button
              className="suggestion-chip"
              key={suggestion}
              type="button"
              onClick={() => {
                setPrompt(suggestion);
                setNotice("");
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>
        {notice && <p className="demo-notice" role="status">{notice}</p>}
      </div>
      <div className="assistant-visual" aria-label="Decorative animated assistant indicator">
        <div className="orbital-system" aria-hidden="true">
          <span className="orbit" />
          <span className="orbit orbit-inner" />
          <span className="orb-core"><BrainCircuit size={35} strokeWidth={1.25} /></span>
        </div>
        <div className="visual-caption"><span className="status-light" /> INTERFACE PREVIEW</div>
      </div>
    </section>
  );
}

function SchedulePanel() {
  const items = [
    { time: "09:00 AM", title: "Mathematics revision", detail: "Functions & calculus · 60 min", tag: "STUDY" },
    { time: "11:30 AM", title: "Programming", detail: "Personal project · 90 min", tag: "BUILD" },
    { time: "04:00 PM", title: "Football training", detail: "Team practice · 90 min", tag: "TRAINING" },
    { time: "07:30 PM", title: "Personal development", detail: "Reading & reflection · 30 min", tag: "GROWTH" },
  ];

  return (
    <section className="panel" id="schedule" aria-labelledby="schedule-heading">
      <PanelHeading
        icon={CalendarDays}
        title="Today's schedule"
        subtitle="A little structure goes a long way"
        link={{ label: "View day", href: "#schedule" }}
      />
      <div className="schedule-list">
        {items.map((item) => (
          <article className="schedule-item" key={item.title}>
            <time className="schedule-time">{item.time}</time>
            <span className="timeline-dot" aria-hidden="true" />
            <div className="schedule-copy">
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
            </div>
            <span className="schedule-tag">{item.tag}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function GoalsPanel() {
  return (
    <section className="panel goals-panel" id="goals" aria-labelledby="goals-heading">
      <PanelHeading
        icon={Target}
        title="Goals overview"
        subtitle="Small wins, meaningful momentum"
        link={{ label: "All goals", href: "#goals" }}
      />
      <div className="goal-list">
        {goals.map(({ label, detail, value, icon: Icon }) => (
          <div className="goal-row" key={label}>
            <span className="goal-icon"><Icon size={15} strokeWidth={1.7} aria-hidden="true" /></span>
            <div className="goal-copy">
              <strong>{label}</strong>
              <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${value}%` }} />
              </div>
              <span className="goal-detail">{detail}</span>
            </div>
            <span className="goal-percent">{value}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Sparkline({ path }: { path: string }) {
  return (
    <svg className="sparkline" viewBox="0 0 100 28" role="img" aria-label="Example weekly trend">
      <path d={path} fill="none" stroke="rgba(102, 202, 229, 0.88)" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function PerformanceSection() {
  return (
    <section className="performance-section" id="performance" aria-labelledby="performance-heading">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">YOUR MOMENTUM</span>
          <h2 id="performance-heading">Performance overview</h2>
        </div>
        <span className="period-label"><CalendarDays size={13} aria-hidden="true" /> This week</span>
      </div>
      <div className="metrics-grid">
        {metrics.map(({ id, label, value, change, caption, icon: Icon, path }) => (
          <article className="metric-card" key={id} id={id}>
            <div className="metric-heading">
              <span>{label}</span>
              <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
            </div>
            <div className="metric-value">
              <strong>{value}</strong>
              <span><TrendingUp size={10} aria-hidden="true" /> {change}</span>
            </div>
            <p className="metric-subtitle">{caption}</p>
            <Sparkline path={path} />
          </article>
        ))}
        <article className="metric-card">
          <div className="metric-heading">
            <span>Weekly productivity</span>
            <Clock3 size={15} strokeWidth={1.7} aria-hidden="true" />
          </div>
          <div className="metric-value">
            <strong>25.9h</strong>
            <span><TrendingUp size={10} aria-hidden="true" /> +9%</span>
          </div>
          <p className="metric-subtitle">Focused time · 7 days</p>
          <Sparkline path="M1 22 C9 16, 16 19, 24 14 S35 17, 42 9 S51 14, 59 10 S68 12, 77 5 S90 9, 99 2" />
        </article>
      </div>
      <div className="productivity-panel">
        <div className="productivity-header">
          <div>
            <h3>Weekly focus hours</h3>
            <p>Your example rhythm, day by day</p>
          </div>
          <div className="week-total">25.9 hours <span>↗ 9% this week</span></div>
        </div>
        <div className="bar-chart" role="img" aria-label="Example weekly focus hours: Monday 2.8, Tuesday 4.1, Wednesday 3.4, Thursday 5.2, Friday 4.4, Saturday 2.3, Sunday 3.7 hours">
          {productivity.map(({ day, hours }) => (
            <div className="bar-column" key={day} title={`${day}: ${hours} focus hours`}>
              <span className="bar-value" style={{ height: `${(hours / 6) * 100}%` }} />
              <span className="bar-day">{day}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="dashboard-footnote">All schedule and performance figures are illustrative sample data.</p>
    </section>
  );
}

export default function Dashboard({ profileName }: { profileName: string }) {
  const date = useSyncExternalStore(subscribeToDate, getFormattedDate, () => "Today");
  const initials = profileName.slice(0, 2).toLocaleUpperCase();

  return (
    <div className="dashboard-shell" id="top">
      <Sidebar profileName={profileName} />
      <main className="main-area">
        <div className="content-wrap">
          <header className="topbar">
            <div>
              <span className="greeting-label">YOUR PERSONAL COMMAND CENTER</span>
              <h1>Good evening, <span>{profileName}.</span></h1>
            </div>
            <div className="topbar-right">
              <time className="today-date">{date}</time>
              <button className="icon-button" type="button" aria-label="Notifications">
                <Bell size={16} strokeWidth={1.7} aria-hidden="true" />
                <span className="notification-dot" aria-hidden="true" />
              </button>
              <a className="top-profile" href="/settings" aria-label={`${profileName} profile settings`}>
                <span className="avatar" aria-hidden="true">{initials}</span>
                <span className="top-profile-copy">
                  <strong>{profileName}</strong>
                  <span>Personal workspace</span>
                </span>
                <ChevronDown size={13} color="#8290a4" aria-hidden="true" />
              </a>
            </div>
          </header>

          <AssistantPanel />

          <div className="dashboard-grid">
            <SchedulePanel />
            <GoalsPanel />
          </div>

          <PerformanceSection />

        </div>
      </main>
    </div>
  );
}
