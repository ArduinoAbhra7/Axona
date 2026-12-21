import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/* ─── Design Tokens (scoped to Landing) ─────────────────────────────── */
const colors = {
  bg: '#07090d',
  surface: '#0d1117',
  surfaceHover: '#131922',
  border: '#1e2633',
  borderStrong: '#2c3749',
  text: '#edf2f7',
  textMuted: '#94a3b8',
  textSubtle: '#64748b',
  accent: '#2dd4bf',
  accentDark: '#0f766e',
  accentSoft: 'rgba(45, 212, 191, 0.1)',
};

const Page = styled.div`
  min-height: 100vh;
  background: ${colors.bg};
  color: ${colors.text};
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  line-height: 1.6;
  overflow-x: clip;
`;

const Container = styled.div`
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 0 1.5rem;

  @media (max-width: 640px) {
    padding: 0 1.125rem;
  }
`;

/* ─── Header ────────────────────────────────────────────────────────── */
const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(7, 9, 13, 0.94);
  border-bottom: 1px solid ${colors.border};
`;

const NavInner = styled(Container)`
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
`;

const Brand = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  color: ${colors.text};
  text-decoration: none;
  font-family: 'Outfit', sans-serif;
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: -0.02em;

  img {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    display: block;
  }
`;

const NavLinks = styled.nav`
  display: flex;
  align-items: center;
  gap: 1.5rem;

  @media (max-width: 720px) {
    display: none;
  }
`;

const NavLink = styled.a`
  color: ${colors.textMuted};
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.15s ease;

  &:hover {
    color: ${colors.text};
  }
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const PrimaryBtn = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.6rem 1.1rem;
  border-radius: 8px;
  background: ${colors.accent};
  color: #041311;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: opacity 0.15s ease, transform 0.15s ease;

  &:hover {
    opacity: 0.92;
    transform: translateY(-1px);
  }
`;

const SecondaryBtn = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.6rem 1.1rem;
  border-radius: 8px;
  background: transparent;
  color: ${colors.text};
  border: 1px solid ${colors.borderStrong};
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.15s ease, border-color 0.15s ease;

  &:hover {
    background: ${colors.surfaceHover};
    border-color: #3f4d63;
  }
`;

/* ─── Hero ──────────────────────────────────────────────────────────── */
const Hero = styled.section`
  padding: 5.5rem 0 4rem;
  border-bottom: 1px solid ${colors.border};

  @media (max-width: 720px) {
    padding: 3.5rem 0 3rem;
  }
`;

const HeroBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  border: 1px solid ${colors.borderStrong};
  background: ${colors.surface};
  color: ${colors.textMuted};
  font-size: 0.8rem;
  font-weight: 500;
  margin-bottom: 1.5rem;

  span.dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: ${colors.accent};
  }
`;

const HeroTitle = styled.h1`
  font-family: 'Outfit', sans-serif;
  font-size: clamp(2.25rem, 5vw, 3.6rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.03em;
  max-width: 780px;
  color: ${colors.text};
  margin-bottom: 1.25rem;
`;

const HeroSub = styled.p`
  font-size: clamp(1rem, 1.8vw, 1.15rem);
  color: ${colors.textMuted};
  max-width: 600px;
  margin-bottom: 2rem;
`;

const HeroButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-bottom: 1.5rem;
`;

const HeroMeta = styled.p`
  font-size: 0.85rem;
  color: ${colors.textSubtle};
`;

/* ─── Generic Section ───────────────────────────────────────────────── */
const Section = styled.section`
  padding: 4.5rem 0;
  border-bottom: 1px solid ${colors.border};

  @media (max-width: 720px) {
    padding: 3.25rem 0;
  }
`;

const SectionHeader = styled.div`
  max-width: 620px;
  margin-bottom: 2.25rem;

  h2 {
    font-family: 'Outfit', sans-serif;
    font-size: clamp(1.6rem, 3vw, 2.15rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: ${colors.text};
    margin-bottom: 0.5rem;
  }

  p {
    color: ${colors.textMuted};
    font-size: 0.98rem;
  }
`;

/* ─── Interactive Preview (Pure HTML/CSS, zero WebGL) ───────────────── */
const PreviewShell = styled.div`
  background: ${colors.surface};
  border: 1px solid ${colors.border};
  border-radius: 14px;
  overflow: hidden;
`;

const PreviewTopbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #0a0e14;
  border-bottom: 1px solid ${colors.border};
`;

const WindowDots = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;

  span {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #273244;
  }
`;

const TabGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
`;

const TabBtn = styled.button<{ $active: boolean }>`
  padding: 0.35rem 0.75rem;
  border-radius: 6px;
  border: 1px solid ${p => (p.$active ? colors.accent : 'transparent')};
  background: ${p => (p.$active ? colors.accentSoft : 'transparent')};
  color: ${p => (p.$active ? colors.accent : colors.textMuted)};
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;

  &:hover {
    color: ${p => (p.$active ? colors.accent : colors.text)};
    background: ${p => (p.$active ? colors.accentSoft : colors.surfaceHover)};
  }
`;

const PreviewBody = styled.div`
  padding: 1.5rem;
  min-height: 290px;

  @media (max-width: 640px) {
    padding: 1.15rem;
  }
`;

const DoubtBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ChatBubble = styled.div<{ $user?: boolean }>`
  align-self: ${p => (p.$user ? 'flex-end' : 'flex-start')};
  max-width: 85%;
  padding: 0.8rem 1rem;
  border-radius: 10px;
  font-size: 0.92rem;
  background: ${p => (p.$user ? '#162426' : '#090d12')};
  border: 1px solid ${p => (p.$user ? '#214846' : colors.border)};
  color: ${colors.text};

  strong {
    color: ${colors.accent};
    font-weight: 600;
  }
`;

const PromptRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const Chip = styled.button<{ $active?: boolean }>`
  padding: 0.35rem 0.7rem;
  border-radius: 6px;
  border: 1px solid ${p => (p.$active ? colors.accent : colors.borderStrong)};
  background: ${p => (p.$active ? colors.accentSoft : colors.bg)};
  color: ${p => (p.$active ? colors.accent : colors.textMuted)};
  font-size: 0.8rem;
  cursor: pointer;

  &:hover {
    color: ${colors.text};
    border-color: ${colors.accent};
  }
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 8px;
  background: ${colors.bg};
  border: 1px solid ${colors.border};
  border-radius: 999px;
  overflow: hidden;
  margin: 0.6rem 0 1.25rem;
`;

const ProgressFill = styled.div<{ $pct: number }>`
  height: 100%;
  width: ${p => p.$pct}%;
  background: ${colors.accent};
  transition: width 0.25s ease;
`;

const Checklist = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
`;

const CheckRow = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  border: 1px solid ${colors.border};
  background: ${colors.bg};
  cursor: pointer;
  font-size: 0.9rem;

  input {
    accent-color: ${colors.accent};
    width: 16px;
    height: 16px;
    cursor: pointer;
  }

  .left {
    display: flex;
    align-items: center;
    gap: 0.65rem;
  }

  .tag {
    font-size: 0.75rem;
    color: ${colors.textSubtle};
  }
`;

const TimerPreview = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.1rem;
  padding: 1.5rem 0;
  text-align: center;
`;

const ClockFace = styled.div`
  font-family: 'Outfit', monospace;
  font-size: clamp(2.75rem, 6vw, 4rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  color: ${colors.text};
  font-variant-numeric: tabular-nums;
`;

const TimerControls = styled.div`
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  justify-content: center;
`;

const SmallBtn = styled.button<{ $primary?: boolean }>`
  padding: 0.45rem 0.95rem;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid ${p => (p.$primary ? colors.accent : colors.borderStrong)};
  background: ${p => (p.$primary ? colors.accent : colors.bg)};
  color: ${p => (p.$primary ? '#041311' : colors.text)};

  &:hover {
    opacity: 0.9;
  }
`;

/* ─── Features Grid ─────────────────────────────────────────────────── */
const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  background: ${colors.border};
  border: 1px solid ${colors.border};
  border-radius: 12px;
  overflow: hidden;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const FeatureCard = styled.div`
  background: ${colors.surface};
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  transition: background 0.15s ease;

  &:hover {
    background: ${colors.surfaceHover};
  }

  .icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    background: ${colors.accentSoft};
    color: ${colors.accent};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 0.25rem;
  }

  h3 {
    font-family: 'Outfit', sans-serif;
    font-size: 1.05rem;
    font-weight: 600;
    color: ${colors.text};
  }

  p {
    font-size: 0.9rem;
    color: ${colors.textMuted};
  }
`;

/* ─── Steps ─────────────────────────────────────────────────────────── */
const StepsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;

  @media (max-width: 780px) {
    grid-template-columns: 1fr;
  }
`;

const StepCard = styled.div`
  padding: 1.25rem 0;
  border-top: 2px solid ${colors.borderStrong};

  .num {
    font-family: 'Outfit', monospace;
    font-size: 0.85rem;
    font-weight: 700;
    color: ${colors.accent};
    margin-bottom: 0.5rem;
  }

  h3 {
    font-family: 'Outfit', sans-serif;
    font-size: 1.05rem;
    margin-bottom: 0.35rem;
    color: ${colors.text};
  }

  p {
    font-size: 0.9rem;
    color: ${colors.textMuted};
  }
`;

/* ─── Open Source / Honest Note ─────────────────────────────────────── */
const NoteCard = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 2rem;
  padding: 2rem;
  border-radius: 12px;
  border: 1px solid ${colors.border};
  background: ${colors.surface};

  @media (max-width: 780px) {
    grid-template-columns: 1fr;
    padding: 1.4rem;
  }

  h2 {
    font-family: 'Outfit', sans-serif;
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 0.65rem;
    color: ${colors.text};
  }

  p {
    font-size: 0.94rem;
    color: ${colors.textMuted};
    margin-bottom: 1.25rem;
  }
`;

const SpecList = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  font-size: 0.9rem;
  color: ${colors.text};
  align-self: center;

  li {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  span.check {
    color: ${colors.accent};
    font-weight: 700;
  }
`;

/* ─── FAQ ───────────────────────────────────────────────────────────── */
const FaqList = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid ${colors.border};
  border-radius: 12px;
  overflow: hidden;
  background: ${colors.surface};
`;

const FaqItem = styled.div`
  border-bottom: 1px solid ${colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

const FaqTrigger = styled.button`
  width: 100%;
  background: transparent;
  border: none;
  color: ${colors.text};
  padding: 1.1rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  text-align: left;
  font-size: 0.96rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: ${colors.surfaceHover};
  }

  .toggle {
    color: ${colors.accent};
    font-size: 1.2rem;
    line-height: 1;
    flex-shrink: 0;
  }
`;

const FaqAnswer = styled.div`
  padding: 0 1.25rem 1.1rem;
  color: ${colors.textMuted};
  font-size: 0.92rem;
`;

/* ─── Footer ────────────────────────────────────────────────────────── */
const Footer = styled.footer`
  padding: 2.5rem 0 3rem;
`;

const FooterInner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  font-size: 0.87rem;
  color: ${colors.textSubtle};

  strong {
    color: ${colors.text};
    font-weight: 600;
  }
`;

const FooterLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;

  a {
    color: ${colors.textMuted};
    text-decoration: none;

    &:hover {
      color: ${colors.text};
    }
  }
`;

/* ─── Static Data ───────────────────────────────────────────────────── */
const SAMPLE_DOUBTS = [
  {
    q: "Why does current stay constant in a series circuit?",
    a: "In a series loop there is only one path for charge to flow. Every electron leaving the battery has to pass through each resistor in turn, so the rate of flow (current, I) is identical everywhere. What changes across resistors is the voltage drop (V = IR)."
  },
  {
    q: "Quick way to remember integration by parts?",
    a: "Use ILATE to pick u: Inverse trig, Log, Algebraic, Trig, Exponential. Then apply ∫u·dv = u·v − ∫v·du. Picking the right u makes the second integral simpler instead of harder."
  },
  {
    q: "Difference between mitosis and meiosis in one line?",
    a: "Mitosis makes two identical diploid cells for growth and repair; meiosis makes four genetically different haploid gametes for reproduction."
  }
];

const INITIAL_CHAPTERS = [
  { id: 'c1', label: 'Electrostatics & Capacitance', subject: 'Physics', done: true },
  { id: 'c2', label: 'Current Electricity & Kirchhoff Rules', subject: 'Physics', done: true },
  { id: 'c3', label: 'Definite Integrals & Areas', subject: 'Math', done: false },
  { id: 'c4', label: 'Organic Reaction Mechanisms', subject: 'Chemistry', done: false },
];

const FEATURES = [
  {
    title: 'AI Doubt Solver',
    desc: 'Step-by-step explanations powered by Gemini with Groq fallback when you get stuck on a concept or problem.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    title: 'Syllabus Tracker',
    desc: 'Check off chapters and subtopics across Classes 9–12 for CBSE, WBBSE, ICSE, Cambridge CIE, and IB.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 11 12 14 22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    title: 'Focus Timer',
    desc: 'Run Pomodoro (25/5), Deep Work (50/10), or open-ended sessions and log study blocks automatically.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15 15" />
      </svg>
    ),
  },
  {
    title: 'Revision & Flashcards',
    desc: 'Turn topic notes into concise revision sheets, Olympiad-level practice problems, and spaced-repetition cards.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <line x1="7" y1="9" x2="17" y2="9" />
        <line x1="7" y1="13" x2="13" y2="13" />
      </svg>
    ),
  },
  {
    title: 'Study Diary & Weak-Area Coach',
    desc: 'Log what you actually studied each day, match covered syllabus topics, and get practical scheduling tips.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    title: 'Planner & Progress Sync',
    desc: 'Generate a realistic daily schedule around your weak chapters and sync your workspace with Firebase.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
];

const FAQS = [
  {
    q: 'Is Axona free? Are there any ads?',
    a: 'Yes, it is completely free for students and 100% ad-free. All ad scripts, banners, and tracking cookies have been removed.',
  },
  {
    q: 'Which school boards are supported?',
    a: 'The syllabus tracker covers Classes 9–12 templates for CBSE, WBBSE, ICSE, Cambridge CIE, and IB.',
  },
  {
    q: 'How does the AI Doubt Solver work?',
    a: 'Queries go through Google Gemini (gemini-2.5-flash) first, with Groq as a fallback provider so explanations keep working reliably.',
  },
  {
    q: 'Where is my study data saved?',
    a: 'When you sign in with Google or email, your study diary, syllabus checkmarks, flashcards, and chats sync via Firebase Authentication and Cloud Firestore.',
  },
  {
    q: 'Why does the site feel lighter now?',
    a: 'Heavy WebGL 3D canvases, post-processing shaders, and excess blur layers were removed so scrolling and page loads stay smooth on laptops and phones.',
  },
];

export const Landing: React.FC = () => {
  const { enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'doubt' | 'syllabus' | 'timer'>('doubt');
  const [doubtIndex, setDoubtIndex] = useState(0);
  const [chapters, setChapters] = useState(INITIAL_CHAPTERS);
  const [timerMode, setTimerMode] = useState<25 | 50>(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const toggleChapter = (id: string) => {
    setChapters(prev => prev.map(ch => (ch.id === id ? { ...ch, done: !ch.done } : ch)));
  };

  const switchMode = (mins: 25 | 50) => {
    setIsRunning(false);
    setTimerMode(mins);
    setSecondsLeft(mins * 60);
  };

  const completedCount = chapters.filter(c => c.done).length;
  const pct = Math.round((completedCount / chapters.length) * 100);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleStartDemo = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    enterDemoMode();
    navigate('/');
  };

  return (
    <Page>
      {/* ── Navigation ───────────────────────────────────────── */}
      <Header>
        <NavInner>
          <Brand href="/">
            <img src="/logo-icon.png" alt="Axona logo" />
            <span>Axona</span>
          </Brand>
          <NavLinks>
            <NavLink href="#preview">Preview</NavLink>
            <NavLink href="#features">Features</NavLink>
            <NavLink href="#how">How it works</NavLink>
            <NavLink href="#faq">FAQ</NavLink>
            <NavLink href="https://github.com/ArduinoAbhra7/Axona" target="_blank" rel="noopener noreferrer">
              GitHub
            </NavLink>
          </NavLinks>
          <HeaderActions>
            <SecondaryBtn as="button" type="button" onClick={handleStartDemo} style={{ cursor: 'pointer', padding: '0.5rem 0.9rem', fontSize: '0.85rem' }}>
              Try demo
            </SecondaryBtn>
            <PrimaryBtn href="/login" style={{ padding: '0.5rem 0.95rem', fontSize: '0.85rem' }}>
              Open app
            </PrimaryBtn>
          </HeaderActions>
        </NavInner>
      </Header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <Hero>
        <Container>
          <HeroBadge>
            <span className="dot" />
            <span>Free for students · No ads · Open source</span>
          </HeroBadge>
          <HeroTitle>
            A quieter workspace for boards and exam prep.
          </HeroTitle>
          <HeroSub>
            Track chapters, run focus sessions, keep a daily study diary, and get step-by-step doubt help — all in one fast, distraction-free web app built by a student.
          </HeroSub>
          <HeroButtons>
            <PrimaryBtn as="button" type="button" onClick={handleStartDemo} style={{ border: 'none', cursor: 'pointer' }}>
              Try Live Demo (No Login) →
            </PrimaryBtn>
            <SecondaryBtn href="/login">Sign in / Sign up</SecondaryBtn>
            <SecondaryBtn href="https://github.com/ArduinoAbhra7/Axona" target="_blank" rel="noopener noreferrer">
              View source on GitHub
            </SecondaryBtn>
          </HeroButtons>
          <HeroMeta>
            Built for Classes 9–12 · CBSE, WBBSE, ICSE, Cambridge CIE &amp; IB
          </HeroMeta>
        </Container>
      </Hero>

      {/* ── Interactive Workspace Preview ────────────────────── */}
      <Section id="preview">
        <Container>
          <SectionHeader>
            <h2>Try a quick preview</h2>
            <p>A lightweight look at three tools inside Axona — no account needed to click around.</p>
          </SectionHeader>

          <PreviewShell>
            <PreviewTopbar>
              <WindowDots>
                <span />
                <span />
                <span />
              </WindowDots>
              <TabGroup>
                <TabBtn type="button" $active={activeTab === 'doubt'} onClick={() => setActiveTab('doubt')}>
                  Doubt Solver
                </TabBtn>
                <TabBtn type="button" $active={activeTab === 'syllabus'} onClick={() => setActiveTab('syllabus')}>
                  Syllabus Tracker
                </TabBtn>
                <TabBtn type="button" $active={activeTab === 'timer'} onClick={() => setActiveTab('timer')}>
                  Focus Timer
                </TabBtn>
              </TabGroup>
            </PreviewTopbar>

            <PreviewBody>
              {activeTab === 'doubt' && (
                <DoubtBox>
                  <ChatBubble $user>{SAMPLE_DOUBTS[doubtIndex].q}</ChatBubble>
                  <ChatBubble>
                    <strong>Axona:</strong> {SAMPLE_DOUBTS[doubtIndex].a}
                  </ChatBubble>
                  <PromptRow>
                    {SAMPLE_DOUBTS.map((item, idx) => (
                      <Chip
                        key={item.q}
                        type="button"
                        $active={idx === doubtIndex}
                        onClick={() => setDoubtIndex(idx)}
                      >
                        Sample {idx + 1}
                      </Chip>
                    ))}
                  </PromptRow>
                </DoubtBox>
              )}

              {activeTab === 'syllabus' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: colors.text, fontWeight: 600 }}>Term Syllabus Sample</span>
                    <span style={{ color: colors.accent, fontWeight: 600 }}>
                      {completedCount}/{chapters.length} done ({pct}%)
                    </span>
                  </div>
                  <ProgressTrack>
                    <ProgressFill $pct={pct} />
                  </ProgressTrack>
                  <Checklist>
                    {chapters.map(ch => (
                      <CheckRow key={ch.id}>
                        <div className="left">
                          <input type="checkbox" checked={ch.done} onChange={() => toggleChapter(ch.id)} />
                          <span style={{ textDecoration: ch.done ? 'line-through' : 'none', color: ch.done ? colors.textSubtle : colors.text }}>
                            {ch.label}
                          </span>
                        </div>
                        <span className="tag">{ch.subject}</span>
                      </CheckRow>
                    ))}
                  </Checklist>
                </div>
              )}

              {activeTab === 'timer' && (
                <TimerPreview>
                  <TimerControls>
                    <SmallBtn type="button" $primary={timerMode === 25} onClick={() => switchMode(25)}>
                      Pomodoro · 25m
                    </SmallBtn>
                    <SmallBtn type="button" $primary={timerMode === 50} onClick={() => switchMode(50)}>
                      Deep Work · 50m
                    </SmallBtn>
                  </TimerControls>
                  <ClockFace>
                    {mins}:{secs}
                  </ClockFace>
                  <TimerControls>
                    <SmallBtn type="button" $primary onClick={() => setIsRunning(r => !r)}>
                      {isRunning ? 'Pause' : 'Start'}
                    </SmallBtn>
                    <SmallBtn
                      type="button"
                      onClick={() => {
                        setIsRunning(false);
                        setSecondsLeft(timerMode * 60);
                      }}
                    >
                      Reset
                    </SmallBtn>
                  </TimerControls>
                </TimerPreview>
              )}
            </PreviewBody>
          </PreviewShell>
        </Container>
      </Section>

      {/* ── Features ─────────────────────────────────────────── */}
      <Section id="features">
        <Container>
          <SectionHeader>
            <h2>Everything you actually use while studying</h2>
            <p>Six focused tools sharing one clean sidebar — no clutter, no banners, no heavy 3D effects.</p>
          </SectionHeader>

          <FeatureGrid>
            {FEATURES.map(feature => (
              <FeatureCard key={feature.title}>
                <div className="icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </FeatureCard>
            ))}
          </FeatureGrid>
        </Container>
      </Section>

      {/* ── How It Works ─────────────────────────────────────── */}
      <Section id="how">
        <Container>
          <SectionHeader>
            <h2>How it works</h2>
            <p>Up and running in under a minute.</p>
          </SectionHeader>

          <StepsGrid>
            <StepCard>
              <div className="num">01</div>
              <h3>Pick your board &amp; subjects</h3>
              <p>Sign in with Google or email and load your Class 9–12 syllabus template.</p>
            </StepCard>
            <StepCard>
              <div className="num">02</div>
              <h3>Focus &amp; log progress</h3>
              <p>Run study sessions, check off finished chapters, and jot short entries in your diary.</p>
            </StepCard>
            <StepCard>
              <div className="num">03</div>
              <h3>Fix weak spots early</h3>
              <p>Turn notes into flashcards, generate revision sheets, and ask doubts step-by-step.</p>
            </StepCard>
          </StepsGrid>
        </Container>
      </Section>

      {/* ── Honest Student Project Band ──────────────────────── */}
      <Section>
        <Container>
          <NoteCard>
            <div>
              <h2>Free, ad-free, and built in public</h2>
              <p>
                Axona is an independent student project created by Abhranil Sen. There are no subscription walls, no ads, and no heavy background graphics slowing down your laptop or phone.
              </p>
              <HeroButtons style={{ marginBottom: 0 }}>
                <PrimaryBtn as="button" type="button" onClick={handleStartDemo} style={{ border: 'none', cursor: 'pointer' }}>
                  Try Live Demo
                </PrimaryBtn>
                <SecondaryBtn href="/login">Sign in</SecondaryBtn>
                <SecondaryBtn href="mailto:senabhranil7@gmail.com">Send feedback</SecondaryBtn>
              </HeroButtons>
            </div>
            <SpecList>
              <li><span className="check">✓</span> React + TypeScript + Vite</li>
              <li><span className="check">✓</span> Firebase Auth &amp; Cloud Firestore sync</li>
              <li><span className="check">✓</span> Gemini primary + Groq fallback AI</li>
              <li><span className="check">✓</span> Zero ad networks or trackers</li>
              <li><span className="check">✓</span> Pure CSS UI for fast scrolling</li>
            </SpecList>
          </NoteCard>
        </Container>
      </Section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <Section id="faq">
        <Container>
          <SectionHeader>
            <h2>Questions</h2>
            <p>Quick answers before you jump in.</p>
          </SectionHeader>

          <FaqList>
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <FaqItem key={item.q}>
                  <FaqTrigger type="button" onClick={() => setOpenFaq(open ? null : idx)}>
                    <span>{item.q}</span>
                    <span className="toggle">{open ? '−' : '+'}</span>
                  </FaqTrigger>
                  {open && <FaqAnswer>{item.a}</FaqAnswer>}
                </FaqItem>
              );
            })}
          </FaqList>
        </Container>
      </Section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <Footer>
        <FooterInner>
          <div>
            Made by <strong>Abhranil Sen</strong> · © 2026 Axona
          </div>
          <FooterLinks>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="https://github.com/ArduinoAbhra7/Axona" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="mailto:senabhranil7@gmail.com">Email</a>
            <a href="https://wa.me/918637829022" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href="https://www.instagram.com/abhrax7/" target="_blank" rel="noopener noreferrer">Instagram</a>
          </FooterLinks>
        </FooterInner>
      </Footer>
    </Page>
  );
};

export default Landing;
