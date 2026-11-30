import { Link } from 'react-router-dom';
import { Clock, Zap } from 'lucide-react';

const DIFFICULTY_STYLES = {
  Beginner: { background: '#EAF4F3', color: '#1D5A5E' },
  Intermediate: { background: '#EAF6FC', color: '#173A7A' },
  Advanced: { background: '#D6E4F7', color: '#10244F' },
};

export default function LessonCard({ lesson, onDeleteClick }) {
  const diffStyle = DIFFICULTY_STYLES[lesson.difficulty] || DIFFICULTY_STYLES.Beginner;
  const eyebrow = lesson.module_title
    ? `LEVEL ${lesson.level_number} · ${lesson.module_title}`
    : `LEVEL ${lesson.level_number}`;

  return (
    <li>
      <article className="syllabus-card">
        {/* 1. Cover band */}
        <div className="syllabus-card-cover">
          {lesson.cover_image ? (
            <img
              src={lesson.cover_image}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <span
              aria-hidden="true"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 64,
                fontWeight: 300,
                color: 'var(--bright-text)',
                lineHeight: 0.9,
              }}
            >
              {lesson.level_number}
            </span>
          )}

          {/* Draft badge (top-left, only when Draft) */}
          {!lesson.is_published && (
            <span
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                background: '#FFFFFF',
                border: '1px solid var(--ink)',
                color: 'var(--ink)',
                fontStyle: 'italic',
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                fontWeight: 600,
                padding: '4px 8px',
                borderRadius: 4,
                lineHeight: 1.1,
              }}
            >
              Draft
            </span>
          )}

          {/* Difficulty badge (top-right) */}
          {lesson.difficulty && (
            <span
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                background: diffStyle.background,
                color: diffStyle.color,
                fontFamily: 'var(--font-sans)',
                fontSize: 13,
                fontWeight: 600,
                padding: '4px 8px',
                borderRadius: 4,
                lineHeight: 1.1,
              }}
            >
              {lesson.difficulty}
            </span>
          )}
        </div>

        {/* 2. Body */}
        <div className="syllabus-card-body">
          <p className="syllabus-card-eyebrow">{eyebrow}</p>
          <h2 className="syllabus-card-title">
            <Link to={`/lessons/${lesson.id}`} className="syllabus-card-link">
              {lesson.title}
            </Link>
          </h2>
          {lesson.summary && (
            <p className="syllabus-card-desc">{lesson.summary}</p>
          )}

          {/* 3. Meta row */}
          <div className="syllabus-card-meta">
            {lesson.estimated_minutes != null && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Clock size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>{lesson.estimated_minutes} min</span>
              </span>
            )}
            {lesson.estimated_minutes != null && lesson.xp_reward != null && (
              <span aria-hidden="true">·</span>
            )}
            {lesson.xp_reward != null && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Zap size={16} strokeWidth={1.5} aria-hidden="true" />
                <span>{lesson.xp_reward} XP</span>
              </span>
            )}
          </div>
        </div>

        {/* 4. Footer */}
        <div className="syllabus-card-footer">
          <span />
          <div className="syllabus-card-hover-actions">
            <Link
              to={`/lessons/${lesson.id}/edit`}
              className="syllabus-card-action"
              style={{ color: 'var(--primary)' }}
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => onDeleteClick(lesson)}
              className="syllabus-card-action"
              style={{ color: 'var(--ink)' }}
            >
              Delete
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
