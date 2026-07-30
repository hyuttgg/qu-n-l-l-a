import React from 'react';
import { BarChart3, PieChart, TrendingUp, Calendar, ShieldCheck } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart as RePieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const timeSeriesData = [
    { time: 'Mon', fire: 1, smoke: 3, spark: 0 },
    { time: 'Tue', fire: 0, smoke: 1, spark: 1 },
    { time: 'Wed', fire: 2, smoke: 4, spark: 2 },
    { time: 'Thu', fire: 1, smoke: 2, spark: 0 },
    { time: 'Fri', fire: 3, smoke: 5, spark: 1 },
    { time: 'Sat', fire: 0, smoke: 1, spark: 0 },
    { time: 'Sun', fire: 1, smoke: 2, spark: 0 },
  ];

  const pieData = [
    { name: 'Fire', value: 8, color: '#ff3b30' },
    { name: 'Smoke', value: 18, color: '#94a3b8' },
    { name: 'Explosion', value: 2, color: '#ff9500' },
    { name: 'Spark', value: 4, color: '#ffcc00' },
  ];

  const cameraStats = [
    { camera: 'Factory Floor 1', count: 12 },
    { camera: 'Warehouse B', count: 8 },
    { camera: 'Outdoor Gate', count: 4 },
    { camera: 'Server Room', count: 2 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-100">AI Analytics & Risk Telemetry</h2>
        <p className="text-xs text-slate-400">Historical trend analysis by zone, camera node & hazard class</p>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Trend */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-400" />
            Weekly Hazard Incidents Trend
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="fireGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3b30" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#ff3b30" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }} />
                <Area type="monotone" dataKey="fire" stroke="#ff3b30" fillOpacity={1} fill="url(#fireGrad)" />
                <Area type="monotone" dataKey="smoke" stroke="#94a3b8" fillOpacity={0.2} fill="#94a3b8" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hazard Class Breakdown */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-cyan-400" />
            Hazard Distribution Breakdown
          </h3>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
