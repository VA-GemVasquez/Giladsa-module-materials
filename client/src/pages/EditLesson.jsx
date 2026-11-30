import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getModules } from '../services/moduleService';
import { getLessonById, updateLesson } from '../services/lessonService';
import { extractApiError } from '../services/api';
import LessonForm from '../components/LessonForm';
import Loading from '../components/Loading';

export default function EditLesson({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [bannerError, setBannerError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    Promise.all([getLessonById(id), getModules()])
      .then(([lRes, mRes]) => {
        if (!active) return;
        setLesson(lRes.data);
        setModules(mRes.data || []);
      })
      .catch(err => { if (active) setLoadError(extractApiError(err).message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const handleSubmit = async payload => {
    setIsSubmitting(true);
    setServerErrors({});
    setBannerError('');
    try {
      const res = await updateLesson(id, payload);
      showToast('success', `Updated "${res.data.title}".`);
      navigate(`/lessons/${id}`);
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

  if (loading) return <Loading message="Loading lesson..." />;

  if (loadError || !lesson) {
    return (
      <div>
        <p style={{ color: 'var(--ink)', fontSize: 15, marginBottom: 12 }}>{loadError || 'Lesson not found.'}</p>
        <Link to="/lessons" style={{ color: 'var(--primary)', textDecoration: 'underline', fontSize: 15 }}>Back to lessons</Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <Link to={`/lessons/${id}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink)', textDecoration: 'underline', display: 'block', marginBottom: 8 }}>
          ← {lesson.title}
        </Link>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, fontWeight: 600, color: 'var(--ink)', margin: '0 0 4px' }}>
          Edit lesson
        </h1>
        <p style={{ fontSize: 15, color: 'var(--ink-muted)', margin: 0 }}>
          Editing: {lesson.title}
        </p>
      </div>

      {bannerError && (
        <p style={{ color: 'var(--ink)', fontSize: 15, marginBottom: 16, fontFamily: 'var(--font-mono)' }}>
          {bannerError}
        </p>
      )}

      <LessonForm
        initialData={lesson}
        modules={modules}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/lessons/${id}`)}
        isSubmitting={isSubmitting}
        serverErrors={serverErrors}
        submitLabel="Save changes"
      />
    </div>
  );
}
