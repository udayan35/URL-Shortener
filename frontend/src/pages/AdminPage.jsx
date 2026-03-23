import React, { useState, useEffect } from 'react';
import { adminAPI } from '../utils/api';
import { Card, Button, Badge, StatCard, PageHeader } from '../components/UI';
import { Users, Link2, MousePointerClick, ShieldCheck, Search, ChevronDown } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [statsRes, usersRes] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getUsers({ page, limit: 15, ...(search && { search }) }),
        ]);
        setStats(statsRes.data.data.stats);
        setUsers(usersRes.data.data.users);
        setPagination(usersRes.data.data.pagination);
      } catch {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page, search]);

  const updateRole = async (userId, role) => {
    setUpdatingId(userId);
    try {
      await adminAPI.updateRole(userId, role);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role } : u));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleUser = async (user) => {
    setUpdatingId(user._id);
    try {
      await adminAPI.toggleUser(user._id);
      setUsers(prev => prev.map(u => u._id === user._id ? { ...u, isActive: !u.isActive } : u));
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to toggle user');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <PageHeader
        title="Admin Panel"
        subtitle="System overview and user management"
      />

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Users" value={stats?.totalUsers ?? '—'} icon={Users} color="var(--accent-cyan)" />
        <StatCard label="Total Links" value={stats?.totalUrls ?? '—'} icon={Link2} color="var(--accent-green)" />
        <StatCard label="Total Clicks" value={(stats?.totalClicks ?? 0).toLocaleString()} icon={MousePointerClick} color="var(--accent-purple)" />
      </div>

      {/* Users table */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <ShieldCheck size={18} color="var(--accent-cyan)" />
          <h2 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', flex: 1 }}>User Management</h2>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              placeholder="Search users…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              style={{
                background: 'var(--bg-raised)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                padding: '7px 12px 7px 32px', color: 'var(--text-primary)', fontSize: '13px',
                fontFamily: 'var(--font-display)', outline: 'none', width: 200,
              }}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 56, borderRadius: 10 }} />)}
          </div>
        ) : (
          <>
            {/* Table header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 2fr 100px 100px 100px',
              padding: '10px 20px', borderBottom: '1px solid var(--border)',
              fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px',
            }}>
              <span>User</span><span>Email</span><span>Role</span><span>Status</span><span style={{ textAlign: 'right' }}>Actions</span>
            </div>

            {users.map(user => (
              <div key={user._id} style={{
                display: 'grid', gridTemplateColumns: '2fr 2fr 100px 100px 100px',
                padding: '14px 20px', borderBottom: '1px solid var(--border)',
                alignItems: 'center', transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-raised)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '13px', fontWeight: '700', color: 'white', flexShrink: 0,
                  }}>
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{user.name}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Joined {user.createdAt ? formatDistanceToNow(new Date(user.createdAt), { addSuffix: true }) : '—'}
                    </p>
                  </div>
                </div>

                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.email}
                </span>

                {/* Role selector */}
                <div style={{ position: 'relative' }}>
                  <select
                    value={user.role}
                    onChange={e => updateRole(user._id, e.target.value)}
                    disabled={updatingId === user._id}
                    style={{
                      background: 'var(--bg-overlay)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)', padding: '4px 8px',
                      color: 'var(--text-primary)', fontSize: '12px', fontFamily: 'var(--font-display)',
                      cursor: 'pointer', outline: 'none', appearance: 'none', paddingRight: 24,
                      width: '100%',
                    }}
                  >
                    <option value="user">User</option>
                    <option value="moderator">Moderator</option>
                    <option value="admin">Admin</option>
                  </select>
                  <ChevronDown size={12} style={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                </div>

                <Badge variant={user.isActive ? 'active' : 'expired'}>
                  {user.isActive ? 'Active' : 'Disabled'}
                </Badge>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant={user.isActive ? 'danger' : 'success'}
                    size="sm"
                    loading={updatingId === user._id}
                    onClick={() => toggleUser(user)}
                  >
                    {user.isActive ? 'Disable' : 'Enable'}
                  </Button>
                </div>
              </div>
            ))}

            {users.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                No users found
              </div>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderTop: '1px solid var(--border)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  {pagination.total} users total
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button variant="ghost" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
                  <span style={{ padding: '6px 12px', fontSize: '13px', color: 'var(--text-secondary)' }}>{page} / {pagination.totalPages}</span>
                  <Button variant="ghost" size="sm" disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
