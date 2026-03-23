import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { analyticsAPI } from '../utils/api';
import { Card, Button, PageHeader, StatCard } from '../components/UI';
import { ArrowLeft, MousePointerClick, Globe, Monitor, Share2 } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const CYAN = '#00e5ff';

export default function UrlAnalyticsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [range, setRange] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await analyticsAPI.getUrlAnalytics(id, { days: range });
        setData(res.data.data);
      } catch {
        toast.error('Failed to load analytics');
        navigate('/analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, range]);

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 16 }} />)}
    </div>
  );

  const { url, analytics } = data || {};
  const chartData = analytics?.dailyClicks?.map(d => ({ date: format(parseISO(d.date), 'MMM d'), clicks: d.clicks })) || [];

  const deviceEntries = Object.entries(analytics?.devices || {}).filter(([k, v]) => k !== 'unknown' && v > 0);
  const totalDeviceClicks = deviceEntries.reduce((s, [, v]) => s + v, 0) || 1;

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <PageHeader
        title={url?.title || `/${url?.shortCode}`}
        subtitle={url?.shortUrl}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ display: 'flex', gap: 4 }}>
              {[7, 14, 30].map(d => (
                <button key={d} onClick={() => setRange(d)} style={{
                  padding: '7px 14px', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600',
                  fontFamily: 'var(--font-display)', border: '1px solid',
                  borderColor: range === d ? 'var(--accent-cyan)' : 'var(--border)',
                  background: range === d ? 'var(--accent-cyan-dim)' : 'var(--bg-surface)',
                  color: range === d ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}>{d}d</button>
              ))}
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={14} /> Back</Button>
          </div>
        }
      />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 20 }}>
        <StatCard label="Total Clicks" value={url?.totalClicks?.toLocaleString()} icon={MousePointerClick} color={CYAN} />
        <StatCard label="Countries" value={analytics?.countries?.length ?? 0} icon={Globe} color="var(--accent-green)" />
        <StatCard label="Top Device" value={deviceEntries.sort((a,b) => b[1]-a[1])[0]?.[0] || '—'} icon={Monitor} color="var(--accent-purple)" />
        <StatCard label="Top Referer" value={analytics?.referers?.[0]?.name?.split('/')[2]?.split('.').slice(-2).join('.') || 'Direct'} icon={Share2} color="var(--accent-amber)" />
      </div>

      {/* Area chart */}
      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 20 }}>
          Clicks Over Time
        </h2>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="urlGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CYAN} stopOpacity={0.25} />
                <stop offset="95%" stopColor={CYAN} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'var(--font-display)' }} />
            <Area type="monotone" dataKey="clicks" stroke={CYAN} strokeWidth={2} fill="url(#urlGrad)" dot={false} activeDot={{ r: 5, fill: CYAN }} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Bottom grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        {/* Devices */}
        <Card>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 16 }}>Devices</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {deviceEntries.length > 0 ? deviceEntries.map(([device, count]) => {
              const pct = Math.round((count / totalDeviceClicks) * 100);
              const colors = { desktop: CYAN, mobile: 'var(--accent-green)', tablet: 'var(--accent-purple)' };
              return (
                <div key={device}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{device}</span>
                    <span style={{ fontSize: '13px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{pct}%</span>
                  </div>
                  <div style={{ height: 5, background: 'var(--bg-overlay)', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: colors[device], borderRadius: 3, transition: 'width 0.8s' }} />
                  </div>
                </div>
              );
            }) : <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No data</p>}
          </div>
        </Card>

        {/* Top countries */}
        <Card>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 16 }}>Countries</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {analytics?.countries?.slice(0, 6).length > 0 ? analytics.countries.slice(0, 6).map(({ name, count }) => (
              <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{name}</span>
                <span style={{ fontSize: '13px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{count}</span>
              </div>
            )) : <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No data</p>}
          </div>
        </Card>

        {/* Referers */}
        <Card>
          <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 16 }}>Referers</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {analytics?.referers?.slice(0, 6).length > 0 ? analytics.referers.slice(0, 6).map(({ name, count }) => (
              <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {name.replace(/^https?:\/\//, '').split('/')[0] || 'Direct'}
                </span>
                <span style={{ fontSize: '13px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', flexShrink: 0 }}>{count}</span>
              </div>
            )) : <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No data</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
