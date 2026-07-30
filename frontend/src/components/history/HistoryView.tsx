import React, { useState } from 'react';
import { History as HistoryIcon, Download, Trash2, Eye, Flame, Filter, Search } from 'lucide-react';
import { Incident } from '../../types';

interface HistoryViewProps {
  incidents: Incident[];
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ incidents, onClearHistory }) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [selectedSnapshot, setSelectedSnapshot] = useState<Incident | null>(null);

  const filtered = incidents.filter(inc => {
    if (filterType === 'ALL') return true;
    return inc.type === filterType;
  });

  const exportCSV = () => {
    const headers = 'ID,Camera,Type,Confidence,Timestamp,Status\n';
    const rows = incidents.map(i => `${i.id},"${i.cameraName}",${i.type},${(i.confidence*100).toFixed(1)}%,${i.timestamp},${i.status}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fire_incidents_export_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Incident Snapshot History</h2>
          <p className="text-xs text-slate-400">Recorded fire/smoke bounding box snapshots & metadata audit trail</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={exportCSV}
            className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onClearHistory}
            className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-800 text-xs font-semibold text-red-300"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 text-xs font-semibold">
        <span className="text-slate-400 flex items-center gap-1"><Filter className="w-3.5 h-3.5" /> Filter:</span>
        {['ALL', 'Fire', 'Smoke', 'Explosion', 'Spark'].map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterType === t
                ? 'bg-orange-600 text-white font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="p-4">Snapshot</th>
                <th className="p-4">Incident ID</th>
                <th className="p-4">Camera</th>
                <th className="p-4">Hazard Type</th>
                <th className="p-4">Confidence</th>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((inc) => (
                <tr key={inc.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <img
                      src={inc.snapshotUrl}
                      alt="Incident Snapshot"
                      className="w-14 h-10 object-cover rounded-lg border border-slate-700 cursor-pointer hover:opacity-80"
                      onClick={() => setSelectedSnapshot(inc)}
                    />
                  </td>
                  <td className="p-4 text-slate-300 font-bold">{inc.id}</td>
                  <td className="p-4 text-slate-200">{inc.cameraName}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      inc.type === 'Fire' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400'
                    }`}>
                      {inc.type}
                    </span>
                  </td>
                  <td className="p-4 text-orange-400 font-bold">{(inc.confidence * 100).toFixed(1)}%</td>
                  <td className="p-4 text-slate-400">{new Date(inc.timestamp).toLocaleString()}</td>
                  <td className="p-4">
                    <span className="text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900">
                      {inc.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setSelectedSnapshot(inc)}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Snapshot Preview Modal */}
      {selectedSnapshot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="glass-panel p-6 rounded-2xl border border-slate-700 max-w-lg w-full space-y-4">
            <h3 className="text-sm font-bold text-white uppercase font-mono">Incident Snapshot Detail</h3>
            <img
              src={selectedSnapshot.snapshotUrl}
              alt="Full Snapshot"
              className="w-full rounded-xl border border-slate-700"
            />
            <div className="text-xs font-mono text-slate-300 space-y-1 bg-slate-900/80 p-3 rounded-xl">
              <div><span className="text-slate-500">CAMERA:</span> {selectedSnapshot.cameraName}</div>
              <div><span className="text-slate-500">TYPE:</span> {selectedSnapshot.type} ({(selectedSnapshot.confidence*100).toFixed(1)}%)</div>
              <div><span className="text-slate-500">TIMESTAMP:</span> {selectedSnapshot.timestamp}</div>
            </div>
            <button
              onClick={() => setSelectedSnapshot(null)}
              className="w-full py-2 rounded-xl bg-slate-800 text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
