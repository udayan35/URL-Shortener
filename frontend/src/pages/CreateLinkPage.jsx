import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { urlAPI } from '../utils/api';
import { Card, Button, Input, PageHeader } from '../components/UI';
import { Link2, Tag, Clock, MousePointerClick, Sparkles, ArrowLeft, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateLinkPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    originalUrl: '', customAlias: '', title: '',
    tags: '', expiresAt: '', maxClicks: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.originalUrl) { e.originalUrl = 'URL is required'; }
    else if (!/^https?:\/\/.+/.test(form.originalUrl)) { e.originalUrl = 'URL must start with http:// or https://'; }
    if (form.customAlias && !/^[a-zA-Z0-9_-]{3,20}$/.test(form.customAlias)) {
      e.customAlias = '3–20 characters: letters, numbers, hyphens, underscores';
    }
    if (form.maxClicks && (isNaN(form.maxClicks) || parseInt(form.maxClicks) < 1)) {
      e.maxClicks = 'Must be a positive number';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        originalUrl: form.originalUrl,
        ...(form.customAlias && { customAlias: form.customAlias }),
        ...(form.title && { title: form.title }),
        ...(form.tags && { tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) }),
        ...(form.expiresAt && { expiresAt: form.expiresAt }),
        ...(form.maxClicks && { maxClicks: parseInt(form.maxClicks) }),
      };
      const res = await urlAPI.create(payload);
      setCreated(res.data.data.url);
      toast.success('Short link created!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create link';
      toast.error(msg);
      if (msg.includes('alias')) setErrors({ customAlias: 'This alias is already taken' });
    } finally {
      setLoading(false);
    }
  };

  const copyShortUrl = () => {
    const url = created.shortUrl || `${import.meta.env.VITE_BASE_URL}/${created.shortCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (created) {
    return (
      <div style={{ animation: 'fadeIn 0.3s ease' }}>
        <PageHeader title="Link Created!" subtitle="Your short link is ready to share" />
        <Card style={{ maxWidth: 560 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
            <div style={{ width: 48, height: 48, background: 'var(--accent-green-dim)', border: '1px solid rgba(0,229,160,0.3)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-green)' }}>
              <Check size={22} />
            </div>
            <div>
              <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)' }}>Link ready!</p>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Click to copy and share</p>
            </div>
          </div>

          <div style={{ background: 'var(--bg-raised)', border: '1px solid var(--accent-cyan)', borderRadius: 'var(--radius-md)', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, cursor: 'pointer' }} onClick={copyShortUrl}>
            <span style={{ flex: 1, fontFamily: 'var(--font-mono)', fontSize: '15px', color: 'var(--accent-cyan)', fontWeight: '600' }}>
              {created.shortUrl || `${import.meta.env.VITE_BASE_URL}/${created.shortCode}`}
            </span>
            {copied ? <Check size={18} color="var(--accent-green)" /> : <Copy size={18} color="var(--text-muted)" />}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
            <div style={{ background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '1px' }}>Original URL</p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{created.originalUrl}</p>
            </div>
            <div style={{ background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '1px' }}>Short Code</p>
              <p style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: '600' }}>{created.shortCode}</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <Button variant="secondary" onClick={() => { setCreated(null); setForm({ originalUrl: '', customAlias: '', title: '', tags: '', expiresAt: '', maxClicks: '' }); }}>
              Create Another
            </Button>
            <Button variant="ghost" onClick={() => navigate('/links')}>
              View All Links
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <PageHeader
        title="Create Short Link"
        subtitle="Shorten a URL and optionally configure advanced options"
        action={<Button variant="ghost" size="sm" onClick={() => navigate('/links')}><ArrowLeft size={14} /> Back</Button>}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, alignItems: 'start' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Main */}
          <Card>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link2 size={15} /> Destination URL
            </h3>
            <Input
              label="Long URL *"
              type="url"
              placeholder="https://example.com/very-long-url"
              value={form.originalUrl}
              onChange={set('originalUrl')}
              error={errors.originalUrl}
            />
            <div style={{ marginTop: 14 }}>
              <Input
                label="Custom Alias (optional)"
                placeholder="my-brand"
                value={form.customAlias}
                onChange={set('customAlias')}
                error={errors.customAlias}
                prefix={`${import.meta.env.VITE_BASE_URL?.replace('http://localhost:5000','') || ''}/`}
              />
            </div>
            <div style={{ marginTop: 14 }}>
              <Input
                label="Title (optional)"
                placeholder="e.g. Q4 Campaign Landing Page"
                value={form.title}
                onChange={set('title')}
              />
            </div>
          </Card>

          {/* Advanced */}
          <Card>
            <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={15} /> Advanced Options
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="Tags (comma-separated)"
                placeholder="marketing, campaign, q4"
                value={form.tags}
                onChange={set('tags')}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Input
                  label="Expiry Date"
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={set('expiresAt')}
                  style={{ colorScheme: 'dark' }}
                />
                <Input
                  label="Max Clicks"
                  type="number"
                  placeholder="Unlimited"
                  min="1"
                  value={form.maxClicks}
                  onChange={set('maxClicks')}
                  error={errors.maxClicks}
                />
              </div>
            </div>
          </Card>

          <Button type="submit" loading={loading} size="lg" style={{ width: '100%' }}>
            <Sparkles size={16} /> Generate Short Link
          </Button>
        </form>

        {/* Tips panel */}
        <Card style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '1px' }}>Tips</h3>
          {[
            { icon: Link2, text: 'Custom aliases help build brand recognition and improve click-through rates.' },
            { icon: Tag, text: 'Use tags to group and filter links by campaign or project.' },
            { icon: Clock, text: 'Set an expiry date for time-sensitive offers or promotions.' },
            { icon: MousePointerClick, text: 'Limit clicks to control traffic for campaigns with fixed budgets.' },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 28, height: 28, background: 'var(--bg-overlay)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-cyan)', flexShrink: 0, marginTop: 1 }}>
                <Icon size={13} />
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{text}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
