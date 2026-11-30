// Levels page — responsive 3 / 2 / 1 card grid matching the Lessons page.
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getModules, createModule, updateModule, deleteModule } from '../services/moduleService';
import { extractApiError } from '../services/api';
import Loading from '../components/Loading';
import ConfirmDialog from '../components/ConfirmDialog';
import { InlinePageHeader } from '../components/SyllabusUI';
import { RevealBlock } from '../components/Motion';

const emptyForm = { level_number: '', title: '', description: '' };

function LevelPips({ count }) {
  if (!count || count === 0) {
    return (
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: '#5B6B85', fontStyle: 'italic' }}>
        — No lessons yet
      </span>
    );
  }
  const shown = Math.min(count, 12);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)' }}>
        {count} lesson{count !== 1 ? 's' : ''}
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
        {Array.from({ length: shown }).map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            style={{
              display: 'inline-block',
              width: 6,
              height: 6,
              background: 'var(--primary)',
              flexShrink: 0,
            }}
          />
        ))}
        {count > 12 && (
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--ink-muted)', marginLeft: 2 }}>
            +{count - 12}
          </span>
        )}
      </span>
    </span>
  );
}

export default function Modules({ showToast }) {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const [moduleToDelete, setModuleToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchModules = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getModules();
      setModules(res.data || []);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchModules(); }, [fetchModules]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormErrors({});
    setShowForm(true);
  };

  const openEditForm = mod => {
    setEditingId(mod.id);
    setForm({ level_number: String(mod.level_number), title: mod.title || '', description: mod.description || '' });
    setFormErrors({});
    setShowForm(true);
  };

  const validate = () => {
    const errs = {};
    const lvl = Number(form.level_number);
    if (!Number.isInteger(lvl) || lvl < 1 || lvl > 6) errs.level_number = 'Must be 1–6';
    if (!form.title.trim()) errs.title = 'Title is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    try {
      const payload = {
        level_number: Number(form.level_number),
        title: form.title.trim(),
        description: form.description.trim() || null,
      };
      if (editingId) {
        await updateModule(editingId, payload);
        showToast('success', 'Level updated.');
      } else {
        await createModule(payload);
        showToast('success', 'Level created.');
      }
      setShowForm(false);
      setEditingId(null);
      fetchModules();
    } catch (err) {
      const parsed = extractApiError(err);
      if (parsed.errors) setFormErrors(parsed.errors);
      showToast('error', parsed.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!moduleToDelete) return;
    setIsDeleting(true);
    try {
      await deleteModule(moduleToDelete.id);
      showToast('success', `Deleted L${moduleToDelete.level_number}.`);
      setModuleToDelete(null);
      fetchModules();
    } catch (err) {
      showToast('error', extractApiError(err).message);
      setModuleToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const inputStyle = hasErr => ({
    width: '100%',
    padding: '8px 12px',
    border: `1px solid ${hasErr ? 'var(--ink)' : 'var(--hairline)'}`,
    borderRadius: 2,
    background: 'var(--paper-raised)',
    fontFamily: 'var(--font-sans)',
    fontSize: 15,
    color: 'var(--ink)',
  });

  return (
    <div>
      <InlinePageHeader
        title="Levels"
        subtitle="The six course levels of the GILADSA curriculum."
        action={
          <button
            type="button"
            onClick={openAddForm}
            className="bg-[#1F4FA3] hover:bg-[#173A7A]"
            style={{
              border: 'none',
              borderRadius: 2,
              color: '#FFFFFF',
              fontFamily: 'var(--font-sans)',
              fontSize: 15,
              fontWeight: 600,
              padding: '9px 18px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Add level
          </button>
        }
      />

      {/* Inline add/edit form */}
      {showForm && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 600, margin: '0 0 20px', color: 'var(--ink)' }}>
            {editingId ? 'Edit level' : 'New level'}
          </h2>
          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '88px 1fr', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', marginBottom: 4 }}>
                  Level #
                </label>
                <input
                  type="number" min={1} max={6}
                  value={form.level_number}
                  onChange={e => setForm(p => ({ ...p, level_number: e.target.value }))}
                  style={inputStyle(formErrors.level_number)}
                />
                {formErrors.level_number && (
                  <p style={{ fontSize: 13, color: 'var(--ink)', margin: '4px 0 0', fontFamily: 'var(--font-mono)' }}>{formErrors.level_number}</p>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', marginBottom: 4 }}>
                  Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Linear Data Structures"
                  style={inputStyle(formErrors.title)}
                />
                {formErrors.title && (
                  <p style={{ fontSize: 13, color: 'var(--ink)', margin: '4px 0 0', fontFamily: 'var(--font-mono)' }}>{formErrors.title}</p>
                )}
              </div>
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', marginBottom: 4 }}>
                Description (optional)
              </label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="One sentence describing this level"
                style={inputStyle(false)}
              />
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="submit" disabled={isSaving} className="btn-primary" style={{ opacity: isSaving ? 0.5 : 1 }}>
                {isSaving ? 'Saving...' : 'Save level'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-outlined">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {!loading && !error && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-muted)', margin: '0 0 16px' }}>
          {modules.length} level{modules.length !== 1 ? 's' : ''} found
        </p>
      )}
      {error && <p style={{ color: 'var(--ink)', fontSize: 15, marginBottom: 16 }}>{error}</p>}

      {loading ? (
        <Loading message="Loading levels..." variant="grid" rows={6} />
      ) : modules.length === 0 ? (
        <p style={{ color: 'var(--ink-muted)', fontSize: 15, padding: '24px 0' }}>
          No levels yet.{' '}
          <button type="button" onClick={openAddForm} className="btn-link">Add the first level</button>
        </p>
      ) : (
        <div className="content-fade-in">
          <ul role="list" className="card-grid">
            {modules.map((mod, idx) => (
              <RevealBlock key={mod.id} as="li" delay={Math.min(idx, 5) * 60}>
                <article className="syllabus-card">
                  {/* Cover band — 64px serif numeral, no badge */}
                  <div className="syllabus-card-cover">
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
                      {mod.level_number}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="syllabus-card-body">
                    <p className="syllabus-card-eyebrow">LEVEL {mod.level_number}</p>
                    <h2 className="syllabus-card-title">
                      <Link to={`/lessons?module=${mod.id}`} className="syllabus-card-link">
                        {mod.title}
                      </Link>
                    </h2>
                    {mod.description && (
                      <p className="syllabus-card-desc">{mod.description}</p>
                    )}

                    {/* Meta row */}
                    <div className="syllabus-card-meta">
                      <LevelPips count={mod.lesson_count ?? 0} />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="syllabus-card-footer">
                    <Link
                      to={`/lessons?module=${mod.id}`}
                      className="syllabus-card-action"
                      style={{ color: 'var(--primary)' }}
                    >
                      View lessons →
                    </Link>
                    <div className="syllabus-card-hover-actions">
                      <button
                        type="button"
                        onClick={() => openEditForm(mod)}
                        className="syllabus-card-action"
                        style={{ color: 'var(--primary)' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setModuleToDelete(mod)}
                        className="syllabus-card-action"
                        style={{ color: 'var(--ink)' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              </RevealBlock>
            ))}
          </ul>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(moduleToDelete)}
        title="Delete level"
        itemName={moduleToDelete ? `L${moduleToDelete.level_number}: ${moduleToDelete.title}` : ''}
        description={
          moduleToDelete?.lesson_count > 0
            ? `L${moduleToDelete.level_number} has ${moduleToDelete.lesson_count} lesson(s). Move or delete those lessons before removing this level.`
            : undefined
        }
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setModuleToDelete(null)}
      />
    </div>
  );
}
