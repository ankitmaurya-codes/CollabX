import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import DepartmentCard from '../components/DepartmentCard';

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDepartments = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/departments');
        setDepartments(data.departments || []);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load departments.'));
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  const filtered = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.description.toLowerCase().includes(search.toLowerCase()) ||
      d.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Campus Departments</h1>
          <p className="text-sm text-muted mt-1">
            All 8 connected campus departments with live inventory metrics.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter departments..."
            className="cx-input w-full pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-80 cx-card animate-pulse bg-card/60" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="cx-card p-10 text-center text-muted">
          No departments match "{search}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((dept) => (
            <DepartmentCard key={dept._id} department={dept} />
          ))}
        </div>
      )}
    </div>
  );
};

export default DepartmentsPage;
