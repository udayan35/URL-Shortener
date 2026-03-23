import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlAPI } from '../utils/api';
import { Card, Button, Badge, PageHeader, EmptyState } from '../components/UI';
import {
  Plus, Search, Copy, ExternalLink, BarChart3, Trash2, Power,
  Link2, ChevronLeft, ChevronRight, Check
} from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

export default function LinksPage() {
  const navigate = useNavigate();
  const [links, setLinks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [page, setPage] = useState(1);

  const loadLinks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...(search && { search }), ...(filter !== 'all' && { status: filter }) };
      const res = await urlAPI.getAll(params);
      setLinks(res.data.data.urls);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load links');
    } finally {
      setLoading(false);
    }
  }, [page, search, filter]);

  useEffect(() => { loadLinks(); }, [loadLinks]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const copyLink = (link) => {
    const url = link.shortUrl || `${import.meta.env.VITE_BASE_URL || 'http://localhost:5000'}/${link.shortCode}`;
    navigator.clipboard.writeText(url);
    setCopiedId(link.id);
    toast.success('Copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleLink = async (link) => {
    setTogglingId(link.id);
    try {
      await urlAPI.update(link.id, { isActive: !link.isActive });
      setLinks(prev => prev.map(l => l.id === link.id ? { ...l, isActive: !l.isActive } : l));
      toast.success(link.isActive ? 'Link paused' : 'Link activated');
    } catch {
      toast.error('Failed to update link');
    } finally {
      setTogglingId(null);
    }
  };

  const deleteLink = async (link) => {
    if (!window.confirm(`Delete short link "${link.shortCode}"? This cannot be undone.`)) return;
    setDeletingId(link.id);
    try {
      await urlAPI.delete(link.id);
      setLinks(prev => prev.filter(l => l.id !== link.id));
      setPagination(p => ({ ...p, total: p.total - 1 }));
      toast.success('Link deleted');
    } catch {
      toast.error('Failed to delete link');
    } finally {
      setDeletingId(null);
    }
  };

  const getLinkStatus = (link) => {
    if (!link.isActive) return 'paused';
    if (link.expiresAt && new Date(link.expiresAt) < new Date()) return 'expired';
    return 'active';
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <PageHeader
        title="My Links"
        subtitle={`${pagination.total} link${pagination.total !== 1 ? 's' : ''} total`}
        action={<Button onClick={() => navigate('/links/create')}><Plus size={16} /> New Link</Button>}
      />

      {/* Filters bar */}
      <Card style={{ padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              placeholder="Search links…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', background: 'var(--bg-raised)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: '8px 12px 8px 36px',
                color: 'var(--text-primary)', fontSize: '14px', fontFamily: 'var(--font-display)',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {['all', 'active', 'paused'].map(f => (
              <button key={f} onClick={() => { setFilter(f); setPage(1); }} style={{
                padding: '7px 16px', borderRadius: 'var(--radius-md)', fontSize: '13px', fontWeight: '600',
                fontFamily: 'var(--font-display)', border: '1px solid',
                borderColor: filter === f ? 'var(--accent-cyan)' : 'var(--border)',
                background: filter === f ? 'var(--accent-cyan-dim)' : 'var(--bg-raised)',
                color: filter === f ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s',
              }}>{f}</button>
            ))}
          </div>
        </div>
      </Card>

      {/* Links table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 10 }} />)}
          </div>
        ) : links.length === 0 ? (
          <EmptyState
            icon={Link2}
            title={search ? 'No links match your search' : 'No links yet'}
            description={search ? 'Try different keywords' : 'Create your first short link to get started'}
            action={!search && <Button onClick={() => navigate('/links/create')} size="sm"><Plus size={14} /> Create Link</Button>}
          />
        ) : (
          <>
            {/* Header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 1.5fr 80px 100px 140px',
              padding: '10px 20px', borderBottom: '1px solid var(--border)',
              fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)',
              textTransform: 'uppercase', letterSpacing: '1px',
            }}>
              <span>Link</span><span>Original URL</span><span>Clicks</span><span>Status</span><span style={{ textAlign: 'right' }}>Actions</span>
            </div>

            {links.map(link => (
              <div key={link.id} style={{
                display: 'grid', gridTemplateColumns: '2fr 1.5fr 80px 100px 140px',
                padding: '14px 20px', borderBottom: '1px solid var(--border)',
                alignItems: 'center', transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-raised)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Short link */}
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--accent-cyan)', marginBottom: 3 }}>
                    /{link.shortCode}
                  </p>
                  {link.title && <p style={{ fontSize: '12px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link.title}</p>}
                  {link.tags?.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                      {link.tags.slice(0, 2).map(tag => (
                        <span key={tag} style={{ fontSize: '10px', padding: '1px 7px', background: 'var(--bg-overlay)', border: '1px solid var(--border)', borderRadius: 100, color: 'var(--text-muted)' }}>{tag}</span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Original URL */}
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '12px', color: 'var(--text-muted)', paddingRight: 12 }}>
                  {link.originalUrl}
                </div>

                {/* Clicks */}
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {link.totalClicks.toLocaleString()}
                </span>

                {/* Status */}
                <Badge variant={getLinkStatus(link)}>{getLinkStatus(link)}</Badge>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                  <ActionBtn title="Copy" onClick={() => copyLink(link)} color="var(--text-muted)">
                    {copiedId === link.id ? <Check size={14} color="var(--accent-green)" /> : <Copy size={14} />}
                  </ActionBtn>
                  <ActionBtn title="Analytics" onClick={() => navigate(`/analytics/${link.id}`)} color="var(--text-muted)">
                    <BarChart3 size={14} />
                  </ActionBtn>
                  <a href={link.originalUrl} target="_blank" rel="noopener noreferrer">
                    <ActionBtn title="Open" color="var(--text-muted)"><ExternalLink size={14} /></ActionBtn>
                  </a>
                  <ActionBtn
                    title={link.isActive ? 'Pause' : 'Activate'}
                    onClick={() => toggleLink(link)}
                    loading={togglingId === link.id}
                    color={link.isActive ? 'var(--accent-amber)' : 'var(--accent-green)'}
                  >
                    <Power size={14} />
                  </ActionBtn>
                  <ActionBtn title="Delete" onClick={() => deleteLink(link)} loading={deletingId === link.id} color="var(--accent-red)" danger>
                    <Trash2 size={14} />
                  </ActionBtn>
                </div>
              </div>
            ))}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Showing {((page - 1) * 10) + 1}–{Math.min(page * 10, pagination.total)} of {pagination.total}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button variant="ghost" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                    <ChevronLeft size={14} />
                  </Button>
                  <span style={{ padding: '6px 12px', fontSize: '13px', color: 'var(--text-primary)' }}>
                    {page} / {pagination.totalPages}
                  </span>
                  <Button variant="ghost" size="sm" disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}>
                    <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

function ActionBtn({ children, onClick, title, color, danger, loading }) {
  return (
    <button onClick={onClick} title={title} disabled={loading} style={{
      width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
      color: loading ? 'var(--text-muted)' : color || 'var(--text-muted)',
      cursor: loading ? 'wait' : 'pointer', transition: 'all 0.15s', padding: 0,
    }}
      onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = color || 'var(--border-bright)'; e.currentTarget.style.background = danger ? 'var(--accent-red-dim)' : 'var(--bg-overlay)'; } }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'none'; }}
    >
      {loading ? <span style={{ width: 10, height: 10, borderRadius: '50%', border: '2px solid currentColor', borderTopColor: 'transparent', animation: 'spin 0.7s linear infinite', display: 'block' }} /> : children}
    </button>
  );
}
