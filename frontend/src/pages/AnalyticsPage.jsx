import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyticsAPI } from '../utils/api';
import { Card, StatCard, PageHeader } from '../components/UI';
import { MousePointerClick, Link2, TrendingUp, BarChart3 } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const CYAN = '#00e5ff';
const GREEN = '#00e5a0';
const PURPLE = '#9d6eff';
const AMBER = '#ffb340';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 14px' }}>
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: '16px', fontWeight: '700', color: CYAN }}>{payload[0].value.toLocaleString()}</p>
    </div>
  );
};

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [range, setRange] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await analyticsAPI.getOverview({ days: range });
        setData(res.data.data);
      } catch {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [range]);

  const chartData = data?.dailyClicks?.map(d => ({
    date: format(parseISO(d.date), range <= 14 ? 'MMM d' : 'MMM d'),
    clicks: d.clicks,
  })) || [];

  const deviceData = data?.devices ? Object.entries(data.devices)
    .filter(([k, v]) => k !== 'unknown' && v > 0)
    .map(([name, value], i) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value, color: [CYAN, GREEN, PURPLE][i] })) : [];

  const totalClicks = chartData.reduce((s, d) => s + d.clicks, 0);

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <PageHeader
        title="Analytics"
        subtitle="Insights across all your links"
        action={
          <div style={{ display: 'flex', gap: 4 }}>
            {[7, 14, 30].map(d => (
              <button key={d} onClick={() => setRange(d)} style={{
                padding: '7px 14px', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600',
                fontFamily: 'var(--font-display)', border: '1px solid',
                borderColor: range === d ? 'var(--accent-cyan)' : 'var(--border)',
                background: range === d ? 'var(--accent-cyan-dim)' : 'var(--bg-surface)',
                color: range === d ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.15s',
              }}>{d}d</button>
            ))}
          </div>
        }
      />

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 16 }} />)}
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
            <StatCard label="Total Clicks" value={totalClicks.toLocaleString()} icon={MousePointerClick} color={CYAN} />
            <StatCard label="Total Links" value={data?.summary?.totalLinks ?? 0} icon={Link2} color={GREEN} />
            <StatCard label="Active Links" value={data?.summary?.activeLinks ?? 0} icon={TrendingUp} color={PURPLE} />
            <StatCard label="Avg / Day" value={totalClicks ? Math.round(totalClicks / range) : 0} icon={BarChart3} color={AMBER} />
          </div>

          {/* Area chart */}
          <Card style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 20 }}>
              Click Volume — Last {range} Days
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CYAN} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={CYAN} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} interval={Math.floor(chartData.length / 7)} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="clicks" stroke={CYAN} strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={{ r: 5, fill: CYAN, stroke: 'var(--bg-base)', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Bottom row: bar chart + donut + top links */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Bar chart - daily breakdown */}
            <Card>
              <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 20 }}>Daily Breakdown</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData.slice(-14)} margin={{ top: 4, right: 4, bottom: 0, left: -18 }} barSize={12}>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="clicks" radius={[4, 4, 0, 0]}>
                    {chartData.slice(-14).map((_, i) => (
                      <Cell key={i} fill={i === chartData.slice(-14).length - 1 ? CYAN : `${CYAN}66`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Device breakdown donut */}
            <Card>
              <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 20 }}>Devices</h2>
              {deviceData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={deviceData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                      {deviceData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Legend formatter={(val) => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{val}</span>} />
                    <Tooltip formatter={(v) => [v.toLocaleString(), 'Clicks']} contentStyle={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'var(--font-display)' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>No data yet</div>
              )}
            </Card>
          </div>

          {/* Top links */}
          <Card>
            <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 16 }}>Top Links</h2>
            {data?.topLinks?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {data.topLinks.map((link, i) => (
                  <div key={link.id} style={{
                    display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px',
                    borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'background 0.15s',
                  }}
                    onClick={() => navigate(`/analytics/${link.id}`)}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-overlay)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--bg-overlay)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', flexShrink: 0 }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--accent-cyan)', fontWeight: '600' }}>/{link.shortCode}</p>
                      {link.title && <p style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link.title}</p>}
                    </div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>
                      {link.totalClicks.toLocaleString()}
                    </span>
                    <div style={{ height: 6, width: 80, background: 'var(--bg-overlay)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.round((link.totalClicks / (data.topLinks[0]?.totalClicks || 1)) * 100)}%`, background: CYAN, borderRadius: 3 }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', textAlign: 'center', padding: '32px 0' }}>No data yet</p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
