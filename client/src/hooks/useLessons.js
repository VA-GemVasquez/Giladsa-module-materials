import { useState, useEffect, useCallback } from 'react';
import { getLessons } from '../services/lessonService';
import { extractApiError } from '../services/api';

export const useLessons = (initialParams = {}) => {
  const [lessons, setLessons] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(initialParams.search || '');
  const [moduleFilter, setModuleFilter] = useState(initialParams.module || '');
  const [sort, setSort] = useState(initialParams.sort || 'newest');
  const [page, setPage] = useState(initialParams.page || 1);

  const fetchLessons = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: initialParams.limit || 9,
        sort,
      };
      if (search.trim()) params.search = search.trim();
      if (moduleFilter) params.module = moduleFilter;

      const res = await getLessons(params);
      setLessons(res.data?.items || []);
      setPagination(
        res.data?.pagination || {
          total: 0,
          page: 1,
          limit: 9,
          totalPages: 1,
        }
      );
    } catch (err) {
      const parsed = extractApiError(err);
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, moduleFilter, initialParams.limit]);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleModuleChange = (value) => {
    setModuleFilter(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  return {
    lessons,
    pagination,
    loading,
    error,
    search,
    moduleFilter,
    sort,
    page,
    setPage,
    setSearch: handleSearchChange,
    setModuleFilter: handleModuleChange,
    setSort: handleSortChange,
    refetch: fetchLessons,
  };
};
