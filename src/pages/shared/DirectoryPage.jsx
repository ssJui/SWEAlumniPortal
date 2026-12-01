import { useState, useEffect, useCallback } from 'react';
import { Users } from 'lucide-react';
import { alumniService } from '../../services/alumniService';
import { PageHeader } from '../../components/common/PageHeader';
import AlumniFilterBar from '../../components/directory/AlumniFilterBar';
import AlumniCard from '../../components/directory/AlumniCard';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

const INITIAL_FILTERS = {
  search: '',
  graduationYear: 'all',
  company: 'all',
  skill: 'all',
  role: 'all',
  mentorshipOnly: false,
};

export default function DirectoryPage({ basePath = '/directory', isPublic = false }) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [options, setOptions] = useState({
    graduationYears: [],
    companies: [],
    skills: [],
    roles: [],
  });
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    alumniService.getAlumniFilterOptions().then(setOptions);
  }, []);

  const loadAlumni = useCallback(async () => {
    setLoading(true);
    try {
      const data = await alumniService.getApprovedAlumni(filters);
      setAlumni(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAlumni();
  }, [loadAlumni]);

  return (
    <div className={isPublic ? 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8' : ''}>
      <PageHeader
        title="Alumni Directory"
        subtitle="Discover verified Software Engineering graduates by graduation year, company, job role, and technical skills."
      />

      <AlumniFilterBar
        filters={filters}
        options={options}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{alumni.length}</strong> approved alumni{' '}
          {alumni.length === 1 ? 'profile' : 'profiles'}
        </span>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : alumni.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Users}
            title="No matching alumni found"
            description="Try adjusting your search keywords or clearing one of the active filters."
            action={
              <Button variant="outline" onClick={() => setFilters(INITIAL_FILTERS)}>
                Clear Filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {alumni.map((item) => (
            <AlumniCard
              key={item.id}
              alumni={item}
              detailPath={`${basePath}/${item.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
