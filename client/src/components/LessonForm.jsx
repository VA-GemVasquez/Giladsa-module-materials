// LessonForm — same logic, completely restyled to syllabus tokens.
import { useState, useEffect } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { slugify } from '../utils/formatters';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const buildInitialState = (initialData, modules) => {
  if (initialData) {
    return {
      title: initialData.title || '',
      slug: initialData.slug || '',
      summary: initialData.summary || '',
      module_id: initialData.module_id ? String(initialData.module_id) : '',
      difficulty: initialData.difficulty || 'Beginner',
      estimated_minutes: initialData.estimated_minutes != null ? String(initialData.estimated_minutes) : '',
      xp_reward: initialData.xp_reward != null ? String(initialData.xp_reward) : '100',
      order_index: initialData.order_index != null ? String(initialData.order_index) : '1',
      is_published: initialData.is_published ?? true,
      learning_objectives: initialData.learning_objectives?.length > 0
        ? initialData.learning_objectives.map(o => ({ objective_text: o.objective_text }))
        : [{ objective_text: '' }],
      lesson_sections: initialData.lesson_sections?.length > 0
        ? initialData.lesson_sections.map(s => ({ heading: s.heading || '', body: s.body || '', code_example: s.code_example || '' }))
        : [{ heading: '', body: '', code_example: '' }],
    };
  }
  return {
    title: '',
    slug: '',
    summary: '',
    module_id: modules.length > 0 ? String(modules[0].id) : '',
    difficulty: 'Beginner',
    estimated_minutes: '25',
    xp_reward: '100',
    order_index: '1',
    is_published: true,
    learning_objectives: [{ objective_text: '' }],
    lesson_sections: [{ heading: '', body: '', code_example: '' }],
  };
};

const field = {
  label: { display: 'block', fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', marginBottom: 4 },
  input: (err) => ({
    width: '100%',
    padding: '7px 10px',
    border: `1px solid ${err ? 'var(--ink)' : 'var(--hairline)'}`,
    borderRadius: 2,
    background: 'var(--paper-raised)',
    fontFamily: 'var(--font-sans)',
    fontSize: 15,
    color: 'var(--ink)',
  }),
  error: { fontSize: 13, color: 'var(--ink)', margin: '4px 0 0', fontFamily: 'var(--font-mono)' },
};

export default function LessonForm({
  initialData = null,
  modules = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverErrors = {},
  submitLabel = 'Save lesson',
}) {
  const [form, setForm] = useState(() => buildInitialState(initialData, modules));
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) { setForm(buildInitialState(initialData, modules)); setSlugTouched(true); }
  }, [initialData]);

  useEffect(() => {
    if (!initialData && !form.module_id && modules.length > 0)
      setForm(p => ({ ...p, module_id: String(modules[0].id) }));
  }, [modules, initialData, form.module_id]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0)
      setErrors(p => ({ ...p, ...serverErrors }));
  }, [serverErrors]);

  const clearErr = key => setErrors(p => { const n = { ...p }; delete n[key]; return n; });

  const handleTitleChange = val => {
    clearErr('title');
    setForm(p => ({
      ...p, title: val,
      slug: slugTouched ? p.slug : slugify(val),
    }));
    if (!slugTouched) clearErr('slug');
  };

  const handleSlug = val => {
    setSlugTouched(true);
    clearErr('slug');
    setForm(p => ({ ...p, slug: val.toLowerCase() }));
  };

  const set = (k, v) => { clearErr(k); setForm(p => ({ ...p, [k]: v })); };

  const setObj = (idx, val) => {
    clearErr(`learning_objectives.${idx}`);
    setForm(p => { const a = [...p.learning_objectives]; a[idx] = { objective_text: val }; return { ...p, learning_objectives: a }; });
  };
  const addObj = () => setForm(p => ({ ...p, learning_objectives: [...p.learning_objectives, { objective_text: '' }] }));
  const removeObj = idx => setForm(p => ({ ...p, learning_objectives: p.learning_objectives.filter((_, i) => i !== idx) }));

  const setSec = (idx, k, v) => {
    clearErr(`lesson_sections.${idx}.${k}`);
    setForm(p => { const a = [...p.lesson_sections]; a[idx] = { ...a[idx], [k]: v }; return { ...p, lesson_sections: a }; });
  };
  const addSec = () => setForm(p => ({ ...p, lesson_sections: [...p.lesson_sections, { heading: '', body: '', code_example: '' }] }));
  const removeSec = idx => setForm(p => ({ ...p, lesson_sections: p.lesson_sections.filter((_, i) => i !== idx) }));
  const moveSec = (idx, dir) => {
    const t = idx + dir;
    if (t < 0 || t >= form.lesson_sections.length) return;
    setForm(p => { const a = [...p.lesson_sections]; [a[idx], a[t]] = [a[t], a[idx]]; return { ...p, lesson_sections: a }; });
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Required';
    else if (form.title.trim().length > 120) e.title = 'Max 120 characters';
    if (!form.slug.trim()) e.slug = 'Required';
    else if (!SLUG_REGEX.test(form.slug.trim())) e.slug = 'Lowercase letters, numbers, hyphens only';
    if (!form.module_id) e.module_id = 'Select a level';
    if (form.estimated_minutes !== '') {
      const m = Number(form.estimated_minutes);
      if (!Number.isInteger(m) || m < 1 || m > 1000) e.estimated_minutes = '1–1000';
    }
    if (form.xp_reward !== '') {
      const x = Number(form.xp_reward);
      if (!Number.isInteger(x) || x < 0 || x > 500) e.xp_reward = '0–500';
    }
    const o = Number(form.order_index);
    if (!Number.isInteger(o) || o < 1) e.order_index = '1 or more';
    form.learning_objectives.forEach((obj, i) => {
      if (!obj.objective_text.trim()) e[`learning_objectives.${i}`] = 'Required';
    });
    form.lesson_sections.forEach((sec, i) => {
      if (!sec.heading.trim()) e[`lesson_sections.${i}.heading`] = 'Required';
      if (!sec.body.trim()) e[`lesson_sections.${i}.body`] = 'Required';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: form.title.trim(),
      slug: form.slug.trim(),
      summary: form.summary.trim() || null,
      module_id: Number(form.module_id),
      difficulty: form.difficulty,
      estimated_minutes: form.estimated_minutes === '' ? null : Number(form.estimated_minutes),
      xp_reward: form.xp_reward === '' ? 0 : Number(form.xp_reward),
      order_index: Number(form.order_index),
      is_published: Boolean(form.is_published),
      learning_objectives: form.learning_objectives.map((o, i) => ({ order_index: i + 1, objective_text: o.objective_text.trim() })),
      lesson_sections: form.lesson_sections.map((s, i) => ({
        step_number: i + 1,
        heading: s.heading.trim(),
        body: s.body.trim(),
        code_example: s.code_example.trim() || null,
      })),
    });
  };

  const sectionStyle = {
    marginBottom: 32,
    paddingBottom: 32,
    borderBottom: '1px solid var(--hairline)',
  };

  const sectionHead = {
    fontFamily: 'var(--font-serif)',
    fontSize: 18,
    fontWeight: 600,
    color: 'var(--ink)',
    margin: '0 0 16px',
  };

  return (
    <form onSubmit={handleSubmit} noValidate style={{ maxWidth: 720 }}>

      {/* Lesson Details */}
      <div style={sectionStyle}>
        <h2 style={sectionHead}>Lesson details</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={field.label}>Title *</label>
            <input type="text" value={form.title} onChange={e => handleTitleChange(e.target.value)}
              placeholder="e.g. Binary Search Trees" style={field.input(errors.title)} />
            {errors.title && <p style={field.error}>{errors.title}</p>}
          </div>
          <div>
            <label style={field.label}>Slug *</label>
            <input type="text" value={form.slug} onChange={e => handleSlug(e.target.value)}
              placeholder="binary-search-trees" style={{ ...field.input(errors.slug), fontFamily: 'var(--font-mono)', fontSize: 13 }} />
            {errors.slug && <p style={field.error}>{errors.slug}</p>}
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={field.label}>Summary</label>
          <textarea rows={3} value={form.summary} onChange={e => set('summary', e.target.value)}
            placeholder="One paragraph describing this lesson." style={{ ...field.input(false), resize: 'vertical' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
          <div>
            <label style={field.label}>Level *</label>
            <select value={form.module_id} onChange={e => set('module_id', e.target.value)} style={field.input(errors.module_id)}>
              <option value="">Select</option>
              {modules.map(m => <option key={m.id} value={m.id}>L{m.level_number}: {m.title}</option>)}
            </select>
            {errors.module_id && <p style={field.error}>{errors.module_id}</p>}
          </div>
          <div>
            <label style={field.label}>Difficulty *</label>
            <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)} style={field.input(false)}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
          <div>
            <label style={field.label}>Minutes</label>
            <input type="number" min={1} max={1000} value={form.estimated_minutes}
              onChange={e => set('estimated_minutes', e.target.value)} style={field.input(errors.estimated_minutes)} />
            {errors.estimated_minutes && <p style={field.error}>{errors.estimated_minutes}</p>}
          </div>
          <div>
            <label style={field.label}>XP (0–500)</label>
            <input type="number" min={0} max={500} value={form.xp_reward}
              onChange={e => set('xp_reward', e.target.value)} style={field.input(errors.xp_reward)} />
            {errors.xp_reward && <p style={field.error}>{errors.xp_reward}</p>}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: 16, marginTop: 16, alignItems: 'end' }}>
          <div>
            <label style={field.label}>Order *</label>
            <input type="number" min={1} value={form.order_index}
              onChange={e => set('order_index', e.target.value)} style={field.input(errors.order_index)} />
            {errors.order_index && <p style={field.error}>{errors.order_index}</p>}
          </div>
          <div style={{ paddingBottom: 2 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 15, color: 'var(--ink)' }}>
              <input type="checkbox" checked={form.is_published} onChange={e => set('is_published', e.target.checked)}
                style={{ width: 16, height: 16, accentColor: 'var(--primary)', cursor: 'pointer' }} />
              Published
            </label>
          </div>
        </div>
      </div>

      {/* Learning Objectives */}
      <div style={sectionStyle}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ ...sectionHead, margin: 0 }}>Learning objectives</h2>
          <button type="button" onClick={addObj}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontSize: 13, fontFamily: 'var(--font-sans)', textDecoration: 'underline', padding: 0 }}>
            Add objective
          </button>
        </div>
        {form.learning_objectives.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', fontSize: 15 }}>No objectives. Add one above.</p>
        ) : (
          <div>
            {form.learning_objectives.map((obj, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '24px 1fr auto', gap: 8, alignItems: 'start', marginBottom: 8 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)', paddingTop: 9 }}>{i + 1}.</span>
                <div>
                  <input type="text" value={obj.objective_text} onChange={e => setObj(i, e.target.value)}
                    placeholder="e.g. Trace binary search on a sorted array" style={field.input(errors[`learning_objectives.${i}`])} />
                  {errors[`learning_objectives.${i}`] && <p style={field.error}>{errors[`learning_objectives.${i}`]}</p>}
                </div>
                <button type="button" onClick={() => removeObj(i)} aria-label="Remove objective"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', padding: '8px 0 0', lineHeight: 1 }}>
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lesson Sections */}
      <div style={sectionStyle}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ ...sectionHead, margin: 0 }}>Sections</h2>
          <button type="button" onClick={addSec}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontSize: 13, fontFamily: 'var(--font-sans)', textDecoration: 'underline', padding: 0 }}>
            Add section
          </button>
        </div>
        {form.lesson_sections.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', fontSize: 15 }}>No sections. Add one above.</p>
        ) : (
          form.lesson_sections.map((sec, i) => (
            <div key={i} style={{ marginBottom: 24, paddingBottom: 24, borderBottom: '1px solid var(--hairline)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)' }}>Section {i + 1}</span>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <button type="button" disabled={i === 0} onClick={() => moveSec(i, -1)} aria-label="Move up"
                    style={{ background: 'none', border: 'none', cursor: i === 0 ? 'not-allowed' : 'pointer', color: i === 0 ? 'var(--ink-faint)' : 'var(--ink-muted)', padding: 0 }}>
                    <ArrowUp size={14} strokeWidth={1.5} />
                  </button>
                  <button type="button" disabled={i === form.lesson_sections.length - 1} onClick={() => moveSec(i, 1)} aria-label="Move down"
                    style={{ background: 'none', border: 'none', cursor: i === form.lesson_sections.length - 1 ? 'not-allowed' : 'pointer', color: i === form.lesson_sections.length - 1 ? 'var(--ink-faint)' : 'var(--ink-muted)', padding: 0 }}>
                    <ArrowDown size={14} strokeWidth={1.5} />
                  </button>
                  <button type="button" onClick={() => removeSec(i)} aria-label="Remove section"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', padding: 0 }}>
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={field.label}>Heading *</label>
                <input type="text" value={sec.heading} onChange={e => setSec(i, 'heading', e.target.value)}
                  placeholder="e.g. Divide and Conquer Lookup" style={field.input(errors[`lesson_sections.${i}.heading`])} />
                {errors[`lesson_sections.${i}.heading`] && <p style={field.error}>{errors[`lesson_sections.${i}.heading`]}</p>}
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={field.label}>Body *</label>
                <textarea rows={4} value={sec.body} onChange={e => setSec(i, 'body', e.target.value)}
                  placeholder="Explain the concept..." style={{ ...field.input(errors[`lesson_sections.${i}.body`]), resize: 'vertical' }} />
                {errors[`lesson_sections.${i}.body`] && <p style={field.error}>{errors[`lesson_sections.${i}.body`]}</p>}
              </div>
              <div>
                <label style={field.label}>Code example (optional)</label>
                <textarea rows={4} value={sec.code_example} onChange={e => setSec(i, 'code_example', e.target.value)}
                  placeholder="// Optional code snippet"
                  style={{ ...field.input(false), fontFamily: 'var(--font-mono)', fontSize: 13, resize: 'vertical' }} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Form actions — one primary button */}
      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#1F4FA3] hover:bg-[#173A7A]"
          style={{
            border: 'none', borderRadius: 2, cursor: isSubmitting ? 'not-allowed' : 'pointer',
            color: '#FFFFFF', fontWeight: 600, fontSize: 15, fontFamily: 'var(--font-sans)',
            padding: '8px 18px', opacity: isSubmitting ? 0.5 : 1,
          }}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
        <button type="button" onClick={onCancel} disabled={isSubmitting}
          style={{
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)',
            fontSize: 15, fontFamily: 'var(--font-sans)', padding: 0,
          }}>
          Cancel
        </button>
      </div>
    </form>
  );
}
