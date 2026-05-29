import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import api from '../utils/api';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState({
    entityType: '',
    action: '',
    limit: '100',
  });

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.entityType) params.set('entityType', filters.entityType);
      if (filters.action) params.set('action', filters.action);
      if (filters.limit) params.set('limit', filters.limit);

      const query = params.toString();
      const endpoint = query ? `/audit?${query}` : '/audit';
      const res = await api.get(endpoint);
      setLogs(res.data || []);
    } catch {
      setLogs([]);
      console.error('Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  }, [filters.action, filters.entityType, filters.limit]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
          <p className="text-gray-400 text-sm">Track sensitive actions and data changes</p>
        </div>
        <button
          onClick={fetchLogs}
          className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="glass-card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          className="glass-input w-full"
          placeholder="Entity Type (e.g. Payroll)"
          value={filters.entityType}
          onChange={(e) => setFilters((prev) => ({ ...prev, entityType: e.target.value }))}
        />
        <input
          className="glass-input w-full"
          placeholder="Action (e.g. PAYROLL_DELETED)"
          value={filters.action}
          onChange={(e) => setFilters((prev) => ({ ...prev, action: e.target.value }))}
        />
        <select
          className="glass-input w-full bg-[#1e293b]"
          value={filters.limit}
          onChange={(e) => setFilters((prev) => ({ ...prev, limit: e.target.value }))}
        >
          <option value="50">Last 50</option>
          <option value="100">Last 100</option>
          <option value="250">Last 250</option>
          <option value="500">Last 500</option>
        </select>
        <button
          onClick={fetchLogs}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white flex items-center justify-center gap-2"
        >
          <Search size={16} />
          Apply Filters
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No audit logs found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400">Time</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400">Actor</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400">Action</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400">Entity</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-400">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log._id}
                    className="border-b border-white/5 hover:bg-white/[0.02] cursor-pointer"
                    onClick={() => setSelectedLog(log)}
                  >
                    <td className="px-4 py-3 text-xs text-gray-300">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-white">
                      <div className="flex flex-col">
                        <span>{log.actorId?.name || 'Unknown'}</span>
                        <span className="text-xs text-gray-500">{log.actorId?.email || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-primary-300 font-semibold">{log.action}</td>
                    <td className="px-4 py-3 text-xs text-gray-300">
                      {log.entityType} ({String(log.entityId || '').slice(-6)})
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{log.ip || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {selectedLog && (
        <div className="glass-card p-4 border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-white">Audit Detail</h2>
            <button
              onClick={() => setSelectedLog(null)}
              className="text-sm text-gray-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-2">Before</h3>
              <pre className="text-xs text-gray-300 bg-black/30 rounded-lg p-3 overflow-auto max-h-80">
                {JSON.stringify(selectedLog.before, null, 2)}
              </pre>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-2">After</h3>
              <pre className="text-xs text-gray-300 bg-black/30 rounded-lg p-3 overflow-auto max-h-80">
                {JSON.stringify(selectedLog.after, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
