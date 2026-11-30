import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getLessonById, deleteLesson } from '../services/lessonService';
import { extractApiError } from '../services/api';
import { formatDate } from '../utils/formatters';
import Loading from '../components/Loading';
import ConfirmDialog from '../components/ConfirmDialog';
import { RevealBlock } from '../components/Motion';

function metaLine(lesson) {
  const parts = [lesson.difficulty, lesson.is_published ? 'Published' : 'DRAFT'];
  if (lesson.estimated_minutes) parts.push(`${lesson.estimated_minutes} min`);
  if (lesson.xp_reward != null) parts.push(`${lesson.xp_reward} XP`);
  return parts.join(' · ');
}

export default function LessonDetails({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getLessonById(id)
      .then(res => { if (active) setLesson(res.data); })
      .catch(err => { if (active) setError(extractApiError(err).message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteLesson(id);
      showToast('success', `Deleted "${lesson.title}".`);
      navigate('/lessons');
    } catch (err) {
      showToast('error', extractApiError(err).message);
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (loading) return <Loading message="Loading lesson..." variant="detail" />;

  if (error || !lesson) {
    return (
      <div>
        <p style={{ color: 'var(--ink)', fontSize: 15, marginBottom: 16 }}>{error || 'Lesson not found.'}</p>
        <Link to="/lessons" style={{ color: 'var(--primary)', textDecoration: 'underline', fontSize: 15 }}>
          Back to lessons
        </Link>
      </div>
    );
  }

  return (
    <div className="content-fade-in">
      {/* Breadcrumb */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          color: 'var(--ink-muted)',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'baseline',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <Link to="/lessons" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
          Lessons
        </Link>
        <span>/</span>
        <span>L{lesson.level_number}: {lesson.module_title}</span>
      </div>

      {/* Title block */}
      <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid var(--hairline)' }}>
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 32,
            fontWeight: 600,
            color: 'var(--ink)',
            margin: '0 0 8px',
            lineHeight: 1.25,
          }}
        >
          {lesson.title}
        </h1>
        <p
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 13,
            color: lesson.is_published ? 'var(--ink-muted)' : 'var(--ink)',
            fontWeight: lesson.is_published ? 400 : 600,
            margin: '0 0 12px',
          }}
        >
          {metaLine(lesson)}
        </p>
        {lesson.summary && (
          <p style={{ fontSize: 15, color: 'var(--ink)', maxWidth: 640, lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
            {lesson.summary}
          </p>
        )}
      </div>

      {/* Two-column layout: objectives left, sections right */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'clamp(200px, 30%, 260px) 1fr',
          gap: '0 48px',
          alignItems: 'start',
        }}
        className="responsive-detail-grid"
      >
        {/* Objectives */}
        <aside>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 18,
              fontWeight: 600,
              color: 'var(--ink)',
              margin: '0 0 12px',
            }}
          >
            Objectives
          </h2>
          {lesson.learning_objectives?.length > 0 ? (
            <ol style={{ margin: 0, padding: '0 0 0 20px', listStyle: 'decimal', color: 'var(--ink)' }}>
              {lesson.learning_objectives.map(obj => (
                <li key={obj.id} style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 8 }}>
                  {obj.objective_text}
                </li>
              ))}
            </ol>
          ) : (
            <p style={{ fontSize: 15, color: 'var(--ink-muted)' }}>No objectives listed.</p>
          )}

          {/* Metadata */}
          <dl
            style={{
              marginTop: 24,
              borderTop: '1px solid var(--hairline)',
              paddingTop: 16,
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              color: 'var(--ink-muted)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px 0',
            }}
          >
            <dt>Created</dt>
            <dd style={{ margin: 0 }}>{formatDate(lesson.created_at)}</dd>
            <dt>Updated</dt>
            <dd style={{ margin: 0 }}>{formatDate(lesson.updated_at)}</dd>
            <dt>Order</dt>
            <dd style={{ margin: 0 }}>{lesson.order_index}</dd>
          </dl>

          {/* Actions */}
          <div
            style={{
              marginTop: 24,
              borderTop: '1px solid var(--hairline)',
              paddingTop: 16,
              display: 'flex',
              gap: 16,
            }}
          >
            <Link
              to={`/lessons/${lesson.id}/edit`}
              style={{ fontSize: 15, color: 'var(--primary)', textDecoration: 'underline' }}
            >
              Edit lesson
            </Link>
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 15,
                color: 'var(--ink-muted)',
                textDecoration: 'underline',
                fontFamily: 'var(--font-sans)',
                padding: 0,
              }}
            >
              Delete
            </button>
          </div>
        </aside>

        {/* Sections */}
        <main>
          {lesson.lesson_sections?.length > 0 ? (
            <div style={{ borderTop: '1px solid var(--hairline)' }}>
              {lesson.lesson_sections.map(sec => (
                <RevealBlock key={sec.id}>
                  <section
                    style={{
                      padding: '24px 0',
                      borderBottom: '1px solid var(--hairline)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 12,
                        marginBottom: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 13,
                          color: 'var(--ink-muted)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {sec.step_number}.
                      </span>
                      <h3
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: 18,
                          fontWeight: 600,
                          color: 'var(--ink)',
                          margin: 0,
                          lineHeight: 1.3,
                        }}
                      >
                        {sec.heading}
                      </h3>
                    </div>
                    {/* SR4: Safe React rendering */}
                    <p
                      style={{
                        fontSize: 15,
                        color: 'var(--ink)',
                        lineHeight: 1.7,
                        maxWidth: 640,
                        whiteSpace: 'pre-wrap',
                        margin: '0 0 12px',
                      }}
                    >
                      {sec.body}
                    </p>
                    {/* SR4: Code as plain text in pre/code */}
                    {sec.code_example && (
                      <pre
                        style={{
                          background: 'var(--row-hover)',
                          border: '1px solid var(--hairline)',
                          borderRadius: 2,
                          padding: '16px 20px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 13,
                          color: 'var(--ink)',
                          overflowX: 'auto',
                          lineHeight: 1.65,
                          margin: 0,
                          maxWidth: 640,
                        }}
                      >
                        <code>{sec.code_example}</code>
                      </pre>
                    )}
                  </section>
                </RevealBlock>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 15, color: 'var(--ink-muted)' }}>
              No sections yet.{' '}
              <Link to={`/lessons/${lesson.id}/edit`} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
                Edit lesson
              </Link>{' '}
              to add content.
            </p>
          )}
        </main>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete lesson"
        itemName={lesson.title}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
