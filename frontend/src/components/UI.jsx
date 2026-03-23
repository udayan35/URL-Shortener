import React from 'react';

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = '', style = {}, ...props }) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

// ─── Button ───────────────────────────────────────────────────────────────────
const BUTTON_VARIANTS = {
  primary: {
    background: 'var(--accent-cyan)',
    color: 'var(--bg-base)',
    border: 'none',
    boxShadow: 'var(--shadow-glow-cyan)',
  },
  secondary: {
    background: 'var(--bg-overlay)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
  },
  danger: {
    background: 'var(--accent-red-dim)',
    color: 'var(--accent-red)',
    border: '1px solid rgba(255,77,106,0.25)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
  },
  success: {
    background: 'var(--accent-green-dim)',
    color: 'var(--accent-green)',
    border: '1px solid rgba(0,229,160,0.25)',
  },
};

export function Button({
  children, variant = 'primary', size = 'md',
  loading = false, disabled = false, style = {}, className = '', ...props
}) {
  const variantStyle = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
  const sizeStyle = {
    sm: { padding: '6px 14px', fontSize: '13px', borderRadius: 'var(--radius-sm)' },
    md: { padding: '10px 20px', fontSize: '14px', borderRadius: 'var(--radius-md)' },
    lg: { padding: '13px 28px', fontSize: '15px', borderRadius: 'var(--radius-md)' },
  }[size];

  return (
    <button
      disabled={disabled || loading}
      className={className}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: '8px', fontFamily: 'var(--font-display)', fontWeight: '600',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.2s',
        ...variantStyle, ...sizeStyle, ...style,
      }}
      {...props}
    >
      {loading && (
        <span style={{
          width: 14, height: 14, borderRadius: '50%',
          border: '2px solid currentColor', borderTopColor: 'transparent',
          animation: 'spin 0.7s linear infinite', flexShrink: 0,
        }} />
      )}
      {children}
    </button>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, error, prefix, suffix, style = {}, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', letterSpacing: '0.3px' }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && (
          <span style={{
            position: 'absolute', left: 12, color: 'var(--text-muted)',
            fontSize: '13px', fontFamily: 'var(--font-mono)', pointerEvents: 'none',
          }}>
            {prefix}
          </span>
        )}
        <input
          style={{
            width: '100%',
            background: 'var(--bg-raised)',
            border: `1px solid ${error ? 'var(--accent-red)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)',
            padding: `10px ${suffix ? '40px' : '14px'} 10px ${prefix ? '72px' : '14px'}`,
            color: 'var(--text-primary)',
            fontSize: '14px',
            fontFamily: 'var(--font-display)',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            outline: 'none',
            ...style,
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--accent-cyan)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,229,255,0.1)'; }}
          onBlur={e => { e.target.style.borderColor = error ? 'var(--accent-red)' : 'var(--border)'; e.target.style.boxShadow = 'none'; }}
          {...props}
        />
        {suffix && (
          <span style={{ position: 'absolute', right: 12, color: 'var(--text-muted)', fontSize: '13px' }}>
            {suffix}
          </span>
        )}
      </div>
      {error && <span style={{ fontSize: '12px', color: 'var(--accent-red)' }}>{error}</span>}
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
const BADGE_VARIANTS = {
  active: { bg: 'rgba(0,229,160,0.12)', color: 'var(--accent-green)', border: 'rgba(0,229,160,0.25)' },
  paused: { bg: 'rgba(255,179,64,0.12)', color: 'var(--accent-amber)', border: 'rgba(255,179,64,0.25)' },
  expired: { bg: 'rgba(255,77,106,0.12)', color: 'var(--accent-red)', border: 'rgba(255,77,106,0.25)' },
  admin: { bg: 'rgba(157,110,255,0.12)', color: 'var(--accent-purple)', border: 'rgba(157,110,255,0.25)' },
  user: { bg: 'rgba(144,144,168,0.12)', color: 'var(--text-secondary)', border: 'rgba(144,144,168,0.25)' },
  moderator: { bg: 'rgba(0,229,255,0.1)', color: 'var(--accent-cyan)', border: 'rgba(0,229,255,0.2)' },
};

export function Badge({ children, variant = 'active' }) {
  const s = BADGE_VARIANTS[variant] || BADGE_VARIANTS.user;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 10px',
      borderRadius: '100px',
      fontSize: '11px', fontWeight: '700',
      letterSpacing: '0.5px', textTransform: 'uppercase',
      background: s.bg, color: s.color,
      border: `1px solid ${s.border}`,
    }}>
      {children}
    </span>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, color = 'var(--accent-cyan)', change, style = {} }) {
  return (
    <Card style={{ position: 'relative', overflow: 'hidden', ...style }}>
      <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80,
        background: `radial-gradient(circle at top right, ${color}18, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {label}
        </span>
        {Icon && (
          <div style={{
            width: 34, height: 34, borderRadius: 'var(--radius-sm)',
            background: `${color}18`, border: `1px solid ${color}28`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color,
          }}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <p style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1 }}>
        {value ?? '—'}
      </p>
      {change !== undefined && (
        <p style={{ fontSize: '12px', color: change >= 0 ? 'var(--accent-green)' : 'var(--accent-red)', marginTop: 6 }}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% vs last period
        </p>
      )}
    </Card>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '64px 24px', textAlign: 'center', gap: 16,
    }}>
      {Icon && (
        <div style={{
          width: 64, height: 64, borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-overlay)', border: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text-muted)',
        }}>
          <Icon size={28} />
        </div>
      )}
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: 6 }}>{title}</h3>
        {description && <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: 280 }}>{description}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── Page Header ──────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
      marginBottom: 28, gap: 16, flexWrap: 'wrap',
    }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: 4 }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
