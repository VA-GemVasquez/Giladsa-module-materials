import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowUpDown, ChevronDown } from 'lucide-react';
import { useLessons } from '../hooks/useLessons';
import { getModules } from '../services/moduleService';
import { deleteLesson } from '../services/lessonService';
import { extractApiError } from '../services/api';
import SearchBar from '../components/SearchBar';
import LevelFilter from '../components/LevelFilter';
import LessonList from '../components/LessonList';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { InlinePageHeader } from '../components/SyllabusUI';
import { RevealBlock } from '../components/Motion';

export default function Lessons({ showToast }) {
  const [searchParams] = useSearchParams();
  const initialModule = searchParams.get('module') || '';

  const {
    lessons, pagination, loading, error,
    search, moduleFilter, sort, page,
    setPage, setSearch, setModuleFilter, setSort, refetch,
  } = useLessons({ limit: 20, module: initialModule });

  const [modules, setModules] = useState([]);
  const [lessonToDelete, setLessonToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getModules().then(res => { if (active) setModules(res.data || []); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const handleConfirmDelete = async () => {
    if (!lessonToDelete) return;
    setIsDeleting(true);
    try {
      await deleteLesson(lessonToDelete.id);
      showToast('success', `Deleted "${lessonToDelete.title}".`);
      setLessonToDelete(null);
      refetch();
    } catch (err) {
      showToast('error', extractApiError(err).message);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters = Boolean(search.trim() || moduleFilter);

  return (
    <div>
      <InlinePageHeader
        title="Lessons"
        subtitle="All Data Structures and Algorithms lessons in the GILADSA curriculum."
        action={<Link to="/lessons/add" className="btn-primary">+ Create Lesson</Link>}
      />

      {/* Toolbar */}
      <div className="lessons-toolbar">
        <div className="lessons-toolbar-search">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <LevelFilter modules={modules} value={moduleFilter} onChange={setModuleFilter} />
        <div className="lessons-control-wrap">
          <ArrowUpDown
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="lessons-control-icon-left"
          />
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            aria-label="Sort lessons"
            className="lessons-control lessons-select"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
            <option value="level">Level order</option>
          </select>
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="lessons-control-icon-right"
          />
        </div>
      </div>

      {/* Result count / Error */}
      {!loading && !error && (
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--ink-muted)', margin: '0 0 16px' }}>
          {pagination.total} lesson{pagination.total !== 1 ? 's' : ''} found
        </p>
      )}
      {error && (
        <p style={{ color: 'var(--ink)', fontSize: 15, marginBottom: 16 }}>
          {error}{' '}
          <button type="button" onClick={refetch} className="btn-link">Retry</button>
        </p>
      )}

      {loading ? (
        <Loading message="Loading lessons..." variant="grid" rows={6} />
      ) : lessons.length === 0 ? (
        hasFilters ? (
          <EmptyState description="No lessons match your search." onReset={() => { setSearch(''); setModuleFilter(''); }} />
        ) : (
          <EmptyState description="No lessons yet. Create the first one." actionLabel="Create lesson" actionTo="/lessons/add" />
        )
      ) : (
        <RevealBlock className="content-fade-in">
          <LessonList lessons={lessons} onDeleteClick={setLessonToDelete} />
          <div style={{ marginTop: 24 }}>
            <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} onPageChange={setPage} />
          </div>
        </RevealBlock>
      )}

      <ConfirmDialog
        isOpen={Boolean(lessonToDelete)}
        title="Delete lesson"
        itemName={lessonToDelete?.title}
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setLessonToDelete(null)}
      />
    </div>
  );
}
