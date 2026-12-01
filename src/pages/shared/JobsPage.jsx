import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, Plus } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import JobCard from '../../components/jobs/JobCard';
import JobDetailModal from '../../components/jobs/JobDetailModal';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

export default function JobsPage({ isPublic = false }) {
  const { user, isAuthenticated } = useAuth();
  const [filters, setFilters] = useState({
    search: '',
    type: 'all',
    workMode: 'all',
  });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await jobService.getActiveJobs(filters);
      setJobs(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return (
    <div className={isPublic ? 'mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8' : ''}>
      <PageHeader
        title="Jobs & Internships"
        subtitle="Explore verified career opportunities and internships shared by Software Engineering alumni."
        action={
          user?.role === 'alumni' && (
            <Link to="/alumni/jobs/new">
              <Button>
                <Plus className="h-4 w-4" />
                Post Opportunity
              </Button>
            </Link>
          )
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search job title, company, or location..."
              aria-label="Search jobs"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600/20"
            />
          </div>

          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            aria-label="Filter by opportunity type"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
          </select>

          <select
            value={filters.workMode}
            onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
            aria-label="Filter by work mode"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-navy-700 focus:outline-none"
          >
            <option value="all">All Work Modes</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote">Remote</option>
          </select>
        </div>
      </div>

      <div className="mt-4 text-xs font-medium text-slate-500">
        Showing <strong className="text-slate-800">{jobs.length}</strong> active{' '}
        {jobs.length === 1 ? 'opportunity' : 'opportunities'}
      </div>

      {loading ? (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Briefcase}
            title="No active job posts match your search"
            description="Check back soon or clear your search filters to see all available opportunities."
            action={
              <Button
                variant="outline"
                onClick={() => setFilters({ search: '', type: 'all', workMode: 'all' })}
              >
                Reset Filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} onViewDetails={setSelectedJob} />
          ))}
        </div>
      )}

      <JobDetailModal
        job={selectedJob}
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
