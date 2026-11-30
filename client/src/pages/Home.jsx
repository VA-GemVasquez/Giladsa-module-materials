import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getModules } from '../services/moduleService';
import { getLessons } from '../services/lessonService';
import Loading from '../components/Loading';
import { PageHeader, SectionHeading, LessonSquares } from '../components/SyllabusUI';
import { RevealBlock } from '../components/Motion';

export default function Home() {
  const [modules, setModules] = useState([]);
  const [allLessons, setAllLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredRow, setHoveredRow] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getModules(),
      getLessons({ limit: 100, sort: 'newest' }),
    ])
      .then(([modRes, lessonRes]) => {
        if (!active) return;
        setModules(modRes.data || []);
        setAllLessons(lessonRes.data?.items || []);
      })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const totalXp = allLessons.reduce((sum, l) => sum + (l.xp_reward ?? 0), 0);
  const stats = loading
    ? null
    : `${modules.length} levels · ${allLessons.length} lessons · ${totalXp.toLocaleString()} XP total`;

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <PageHeader
        eyebrow="DSA Curriculum · Partido State University"
        title="GILADSA Lessons"
        subtitle="Manage Data Structures and Algorithms lessons across the six course levels of the GILADSA curriculum."
        stats={stats}
        primaryAction={
          <Link to="/lessons" className="btn-primary">Browse Lessons →</Link>
        }
        secondaryAction={
          <Link to="/lessons/add" className="btn-outlined">+ Create Lesson</Link>
        }
      />

      {/* ── Course Levels table ───────────────────────────── */}
      <RevealBlock>
        <SectionHeading>Course levels</SectionHeading>

        {loading ? (
          <Loading message="Loading levels..." rows={6} />
        ) : modules.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', fontSize: 15 }}>
            No levels configured.{' '}
            <Link to="/levels" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Add a level</Link>
          </p>
        ) : (
          <div className="card content-fade-in" style={{ overflow: 'hidden' }}>
            {modules.map((mod, idx) => {
              const isLast = idx === modules.length - 1;
              const isHovered = hoveredRow === mod.id;
              return (
                <div
                  key={mod.id}
                  onMouseEnter={() => setHoveredRow(mod.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                  onFocus={() => setHoveredRow(mod.id)}
                  onBlur={() => setHoveredRow(null)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px 1fr auto',
                    gap: '0 20px',
                    alignItems: 'center',
                    padding: '18px 24px',
                    borderBottom: isLast ? 'none' : '1px solid var(--hairline)',
                    borderLeft: `3px solid ${isHovered ? 'var(--bright)' : 'transparent'}`,
                    background: isHovered ? 'var(--row-hover)' : 'transparent',
                    transition: 'background 120ms ease, border-color 120ms ease',
                  }}
                >
                  {/* Large numeral */}
                  <span style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 36,
                    fontWeight: 300,
                    color: 'var(--bright-text)',
                    lineHeight: 1,
                    textAlign: 'right',
                    display: 'block',
                  }}>
                    {mod.level_number}
                  </span>

                  {/* Title + description + count */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: mod.description ? 3 : 0 }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 600, color: 'var(--ink)' }}>
                        {mod.title}
                      </span>
                      <span className="badge">{mod.lesson_count ?? 0} lessons</span>
                    </div>
                    {mod.description && (
                      <span style={{ fontSize: 15, color: 'var(--ink-muted)', maxWidth: '62ch', display: 'block', lineHeight: 1.5 }}>
                        {mod.description}
                      </span>
                    )}
                  </div>

                  {/* View link */}
                  <Link
                    to={`/lessons?module=${mod.id}`}
                    style={{
                      fontSize: 14,
                      color: 'var(--primary)',
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 500,
                      textDecoration: isHovered ? 'underline' : 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    View lessons →
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </RevealBlock>
    </div>
  );
}
