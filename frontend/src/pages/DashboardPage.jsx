import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlAPI, analyticsAPI } from '../utils/api';
import { Card, StatCard, Button, PageHeader, EmptyState } from '../components/UI';
import { Link2, MousePointerClick, TrendingUp, Activity, Plus, ExternalLink, Copy, BarChart3 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 14px' }}>
      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--accent-cyan)' }}>{payload[0].value} clicks</p>
    </div>
  );
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [overview, setOverview] = useState(null);
  const [recentLinks, setRecentLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, overviewRes, linksRes] = await Promise.all([
          urlAPI.getDashboardStats(),
          analyticsAPI.getOverview({ days: 14 }),
          urlAPI.getAll({ limit: 5, page: 1 }),
        ]);
        setStats(statsRes.data.data.stats);
        setOverview(overviewRes.data.data);
        setRecentLinks(linksRes.data.data.urls);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const copyLink = (shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    toast.success('Copied to clipboard!');
  };

  const chartData = overview?.dailyClicks?.map(d => ({
    date: format(parseISO(d.date), 'MMM d'),
    clicks: d.clicks,
  })) || [];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 110, borderRadius: 16 }} />)}
        </div>
        <div className="skeleton" style={{ height: 280, borderRadius: 16 }} />
      </div>
    );
  }

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back — here's what's happening"
        action={
          <Button onClick={() => navigate('/links/create')} style={{ gap: 8 }}>
            <Plus size={16} /> New Link
          </Button>
        }
      />

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Links" value={stats?.totalLinks ?? 0} icon={Link2} color="var(--accent-cyan)" />
        <StatCard label="Total Clicks" value={(stats?.totalClicks ?? 0).toLocaleString()} icon={MousePointerClick} color="var(--accent-green)" />
        <StatCard label="Active Links" value={stats?.activeLinks ?? 0} icon={Activity} color="var(--accent-purple)" />
        <StatCard
          label="Clicks Today"
          value={(overview?.dailyClicks?.slice(-1)[0]?.clicks ?? 0).toLocaleString()}
          icon={TrendingUp}
          color="var(--accent-amber)"
        />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Click trend */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)' }}>Click Trends</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 2 }}>Last 14 days</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/analytics')}>
              <BarChart3 size={14} /> View all
            </Button>
          </div>
          {chartData.some(d => d.clicks > 0) ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="clicks" stroke="#00e5ff" strokeWidth={2} fill="url(#clickGrad)" dot={false} activeDot={{ r: 5, fill: '#00e5ff', stroke: 'var(--bg-base)', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              No click data yet. Share your links to see activity!
            </div>
          )}
        </Card>

        {/* Device breakdown */}
        <Card>
          <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 4 }}>Devices</h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: 20 }}>Traffic breakdown</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {Object.entries(overview?.devices || { desktop: 0, mobile: 0, tablet: 0 })
              .filter(([k]) => k !== 'unknown')
              .map(([device, count]) => {
                const total = Object.values(overview?.devices || {}).reduce((a, b) => a + b, 0) || 1;
                const pct = Math.round((count / total) * 100);
                const colors = { desktop: 'var(--accent-cyan)', mobile: 'var(--accent-green)', tablet: 'var(--accent-purple)' };
                return (
                  <div key={device}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{device}</span>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{pct}%</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg-overlay)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: colors[device] || 'var(--accent-cyan)', borderRadius: 3, transition: 'width 0.8s ease' }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      </div>

      {/* Recent Links */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)' }}>Recent Links</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 2 }}>Your latest shortened URLs</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/links')}>View all</Button>
        </div>

        {recentLinks.length === 0 ? (
          <EmptyState
            icon={Link2}
            title="No links yet"
            description="Create your first short link to get started"
            action={<Button onClick={() => navigate('/links/create')} size="sm"><Plus size={14} /> Create Link</Button>}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentLinks.map(link => (
              <div key={link.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                borderRadius: 'var(--radius-md)', transition: 'background 0.15s',
                cursor: 'default',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-overlay)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                    {link.shortUrl || `${import.meta.env.VITE_BASE_URL || 'http://localhost:5000'}/${link.shortCode}`}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {link.originalUrl}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {link.totalClicks.toLocaleString()} clicks
                  </span>
                  <button onClick={() => copyLink(link.shortUrl || `${import.meta.env.VITE_BASE_URL}/${link.shortCode}`)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: 6, borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                    title="Copy link"
                  ><Copy size={14} /></button>
                  <a href={link.originalUrl} target="_blank" rel="noopener noreferrer"
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: 6, borderRadius: 'var(--radius-sm)', cursor: 'pointer', display: 'flex' }}
                    title="Open original"
                  ><ExternalLink size={14} /></a>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
