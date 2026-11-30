import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getModules } from '../services/moduleService';
import { createLesson } from '../services/lessonService';
import { extractApiError } from '../services/api';
import LessonForm from '../components/LessonForm';
import Loading from '../components/Loading';

export default function AddLesson({ showToast }) {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loadingModules, setLoadingModules] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [bannerError, setBannerError] = useState('');

  useEffect(() => {
    let active = true;
    getModules()
      .then(res => { if (active) setModules(res.data || []); })
      .catch(err => { if (active) setBannerError(extractApiError(err).message); })
      .finally(() => { if (active) setLoadingModules(false); });
    return () => { active = false; };
  }, []);

  const handleSubmit = async payload => {
    setIsSubmitting(true);
    setServerErrors({});
    setBannerError('');
    try {
      const res = await createLesson(payload);
      showToast('success', `Created "${res.data.title}".`);
      navigate(`/lessons/${res.data.id}`);
    } catch (err) {
      const parsed = extractApiError(err);
      setBannerError(parsed.message);
      if (parsed.status === 409) setServerErrors({ slug: parsed.message });
      else if (parsed.errors) setServerErrors(parsed.errors);
      showToast('error', parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <Link to="/lessons" style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink)', textDecoration: 'underline', display: 'block', marginBottom: 8 }}>
          ← Lessons
        </Link>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>
          Create lesson
        </h1>
        <p style={{ fontSize: 15, color: 'var(--ink-muted)', margin: 0 }}>
          Add a new lesson to the GILADSA curriculum.
        </p>
      </div>

      {bannerError && (
        <p style={{ color: 'var(--ink)', fontSize: 15, marginBottom: 16, fontFamily: 'var(--font-mono)' }}>
          {bannerError}
        </p>
      )}

      {loadingModules ? (
        <Loading message="Loading levels..." />
      ) : (
        <LessonForm
          modules={modules}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/lessons')}
          isSubmitting={isSubmitting}
          serverErrors={serverErrors}
          submitLabel="Create lesson"
        />
      )}
    </div>
  );
}
