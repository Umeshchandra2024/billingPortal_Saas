import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import type { UserRole, BillingNotification } from '../context/BillingContext';

export const RoleSimulatorBar: React.FC = () => {
  const { 
    currentRole, 
    setCurrentRole, 
    simulateWebhookEvent, 
    notifications, 
    clearNotification 
  } = useBilling();

  const [showLogs, setShowLogs] = useState(false);
  const [showSimMenu, setShowSimMenu] = useState(false);

  const rolesList: { value: UserRole; label: string; desc: string }[] = [
    { value: 'super_admin', label: 'Super Admin', desc: 'Full System & Simulation Control' },
    { value: 'billing_admin', label: 'Billing Admin (Finance)', desc: 'Revenue, Analytics & Refunds' },
    { value: 'app_user', label: 'App User (Org Owner)', desc: 'Manage Plans & Payment Details' },
    { value: 'app_member', label: 'App Member (End User)', desc: 'Read-only Subscription Access' },
  ];

  return (
    <header className="simulator-header" style={headerStyles}>
      <div className="sim-logo-section" style={logoSectionStyles}>
        <span style={logoBadgeStyles}>A</span>
        <div style={logoTextContainerStyles}>
          <span style={logoMainStyles}>AuraBilling</span>
          <span style={logoSubStyles}>SaaS Billing Portal</span>
        </div>
      </div>

      {/* Role Picker */}
      <div className="role-picker-container" style={rolePickerContainerStyles}>
        <span style={pickerLabelStyles}>Active Role:</span>
        <div className="role-selector-pill" style={rolePillsWrapperStyles}>
          {rolesList.map(role => {
            const isActive = currentRole === role.value;
            return (
              <button
                key={role.value}
                onClick={() => setCurrentRole(role.value)}
                style={{
                  ...rolePillStyles,
                  ...(isActive ? activeRolePillStyles(role.value) : {}),
                }}
                title={role.desc}
              >
                {role.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulator Webhook Actions */}
      <div style={actionsContainerStyles}>
        {currentRole === 'super_admin' && (
          <div style={{ position: 'relative' }}>
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                setShowSimMenu(!showSimMenu);
                setShowLogs(false);
              }}
              style={simBtnStyles}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
              Simulate Event
            </button>
            {showSimMenu && (
              <div className="glass-panel" style={simMenuDropdownStyles}>
                <h4 style={simMenuTitleStyles}>Stripe Webhook Simulator</h4>
                <p style={simMenuDescStyles}>Trigger simulated server events to test role reactivity:</p>
                <div style={simMenuBtnListStyles}>
                  <button 
                    onClick={() => { simulateWebhookEvent('payment_failed'); setShowSimMenu(false); }}
                    style={{ ...simMenuSubBtnStyles, borderLeft: '3px solid var(--accent-red)' }}
                  >
                    <span>invoice.payment_failed</span>
                    <small style={simMenuSubBtnDescStyles}>Subscription switches to past_due, blocks client</small>
                  </button>
                  <button 
                    onClick={() => { simulateWebhookEvent('payment_success'); setShowSimMenu(false); }}
                    style={{ ...simMenuSubBtnStyles, borderLeft: '3px solid var(--accent-green)' }}
                  >
                    <span>invoice.payment_succeeded (Retry)</span>
                    <small style={simMenuSubBtnDescStyles}>Restores subscription status to active</small>
                  </button>
                  <button 
                    onClick={() => { simulateWebhookEvent('overlimit'); setShowSimMenu(false); }}
                    style={{ ...simMenuSubBtnStyles, borderLeft: '3px solid var(--accent-yellow)' }}
                  >
                    <span>quota.limit_exceeded</span>
                    <small style={simMenuSubBtnDescStyles}>Expands seats beyond the plan limit</small>
                  </button>
                  <button 
                    onClick={() => { simulateWebhookEvent('renewal'); setShowSimMenu(false); }}
                    style={{ ...simMenuSubBtnStyles, borderLeft: '3px solid var(--accent-cyan)' }}
                  >
                    <span>customer.subscription.renewed</span>
                    <small style={simMenuSubBtnDescStyles}>Charge card, generate invoice, increment month</small>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Webhook Events log drawer */}
        <div style={{ position: 'relative' }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => {
              setShowLogs(!showLogs);
              setShowSimMenu(false);
            }}
            style={logBtnStyles(notifications.length > 0)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            Webhook Logs
            {notifications.length > 0 && (
              <span style={logBadgeCountStyles}>{notifications.length}</span>
            )}
          </button>

          {showLogs && (
            <div className="glass-panel" style={logsDropdownStyles}>
              <div style={logsHeaderStyles}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Simulated Webhooks</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Latest 10 logs</span>
              </div>
              <div style={logsListContainerStyles}>
                {notifications.length === 0 ? (
                  <div style={emptyLogsStyles}>No logs recorded. Try triggering a simulated webhook event above!</div>
                ) : (
                  notifications.map(notif => (
                    <div key={notif.id} style={logItemStyles(notif.type)}>
                      <div style={logItemHeaderStyles}>
                        <span style={logItemTitleStyles(notif.type)}>{notif.title}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={logTimeStyles}>{notif.timestamp}</span>
                          <button onClick={() => clearNotification(notif.id)} style={logItemClearStyles} title="Dismiss">×</button>
                        </div>
                      </div>
                      <p style={logItemMsgStyles}>{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// Inline Styles
const headerStyles: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  height: '80px',
  background: 'rgba(8, 9, 12, 0.75)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 24px',
  zIndex: 900,
};

const logoSectionStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
};

const logoBadgeStyles: React.CSSProperties = {
  width: '38px',
  height: '38px',
  background: 'linear-gradient(135deg, #00f2fe 0%, #9b51e0 100%)',
  borderRadius: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#000',
  fontWeight: '800',
  fontSize: '1.4rem',
  boxShadow: '0 0 15px rgba(0, 242, 254, 0.25)',
};

const logoTextContainerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const logoMainStyles: React.CSSProperties = {
  fontSize: '1.15rem',
  fontWeight: 800,
  letterSpacing: '-0.02em',
  background: 'linear-gradient(135deg, #fff 30%, #a2a8b9 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const logoSubStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-muted)',
  fontWeight: 500,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginTop: '-2px',
};

const rolePickerContainerStyles: React.CSSProperties = {
  display: 'none', // hidden on small screens
  alignItems: 'center',
  gap: '12px',
};

// media query alternative in standard React is easiest done via a CSS rule or standard layout.
// For simplicity, we'll style it neatly and let standard flex layouts wrap it.
const pickerLabelStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
};

const rolePillsWrapperStyles: React.CSSProperties = {
  display: 'flex',
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.05)',
  borderRadius: '30px',
  padding: '3px',
};

const rolePillStyles: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: '6px 14px',
  fontSize: '0.8rem',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  borderRadius: '20px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const activeRolePillStyles = (role: UserRole): React.CSSProperties => {
  let bg = 'rgba(255, 255, 255, 0.08)';
  let color = '#fff';
  let shadow = 'none';

  if (role === 'super_admin') {
    bg = 'linear-gradient(135deg, rgba(155, 81, 224, 0.15), rgba(155, 81, 224, 0.05))';
    color = '#c9a1ff';
    shadow = 'inset 0 0 10px rgba(155, 81, 224, 0.2)';
  } else if (role === 'billing_admin') {
    bg = 'linear-gradient(135deg, rgba(0, 242, 254, 0.15), rgba(0, 242, 254, 0.05))';
    color = '#82f7ff';
    shadow = 'inset 0 0 10px rgba(0, 242, 254, 0.2)';
  } else if (role === 'app_user') {
    bg = 'linear-gradient(135deg, rgba(0, 245, 160, 0.15), rgba(0, 245, 160, 0.05))';
    color = '#a3ffd6';
    shadow = 'inset 0 0 10px rgba(0, 245, 160, 0.2)';
  } else if (role === 'app_member') {
    bg = 'rgba(255, 255, 255, 0.08)';
    color = '#fff';
  }

  return {
    background: bg,
    color: color,
    boxShadow: shadow,
  };
};

const actionsContainerStyles: React.CSSProperties = {
  display: 'flex',
  gap: '12px',
};

const simBtnStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  padding: '8px 16px',
  background: 'linear-gradient(135deg, rgba(155, 81, 224, 0.12), rgba(155, 81, 224, 0.05))',
  border: '1px solid rgba(155, 81, 224, 0.3)',
  color: '#c9a1ff',
};

const logBtnStyles = (hasLogs: boolean): React.CSSProperties => ({
  fontSize: '0.8rem',
  padding: '8px 16px',
  position: 'relative',
  border: hasLogs ? '1px solid rgba(0, 242, 254, 0.3)' : '1px solid var(--border-subtle)',
});

const logBadgeCountStyles: React.CSSProperties = {
  position: 'absolute',
  top: '-5px',
  right: '-5px',
  width: '18px',
  height: '18px',
  background: 'var(--accent-cyan)',
  color: '#000',
  borderRadius: '50%',
  fontSize: '0.65rem',
  fontWeight: 800,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: 'var(--glow-cyan)',
};

const simMenuDropdownStyles: React.CSSProperties = {
  position: 'absolute',
  top: '46px',
  right: '0',
  width: '320px',
  padding: '16px',
  zIndex: 1000,
  border: '1px solid rgba(155, 81, 224, 0.25)',
  boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7), 0 0 10px rgba(155, 81, 224, 0.05)',
};

const simMenuTitleStyles: React.CSSProperties = {
  fontSize: '0.85rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#c9a1ff',
  marginBottom: '4px',
};

const simMenuDescStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-secondary)',
  marginBottom: '12px',
  lineHeight: 1.3,
};

const simMenuBtnListStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const simMenuSubBtnStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  padding: '8px 10px',
  background: 'rgba(255, 255, 255, 0.02)',
  border: '1px solid rgba(255, 255, 255, 0.04)',
  borderRadius: '6px',
  color: 'var(--text-primary)',
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const simMenuSubBtnDescStyles: React.CSSProperties = {
  fontSize: '0.65rem',
  color: 'var(--text-muted)',
  marginTop: '2px',
};

const logsDropdownStyles: React.CSSProperties = {
  position: 'absolute',
  top: '46px',
  right: '0',
  width: '380px',
  padding: '16px',
  zIndex: 1000,
  maxHeight: '480px',
  overflowY: 'auto',
};

const logsHeaderStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid var(--border-subtle)',
  paddingBottom: '8px',
  marginBottom: '12px',
};

const logsListContainerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const emptyLogsStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  textAlign: 'center',
  padding: '24px 0',
  lineHeight: '1.4',
};

const logItemStyles = (type: BillingNotification['type']): React.CSSProperties => {
  let borderColor = 'rgba(255, 255, 255, 0.05)';
  let bg = 'rgba(255, 255, 255, 0.01)';

  if (type === 'error') {
    borderColor = 'rgba(255, 71, 87, 0.15)';
    bg = 'rgba(255, 71, 87, 0.02)';
  } else if (type === 'success') {
    borderColor = 'rgba(0, 245, 160, 0.15)';
    bg = 'rgba(0, 245, 160, 0.02)';
  } else if (type === 'warning') {
    borderColor = 'rgba(255, 192, 72, 0.15)';
    bg = 'rgba(255, 192, 72, 0.02)';
  } else if (type === 'info') {
    borderColor = 'rgba(0, 242, 254, 0.15)';
    bg = 'rgba(0, 242, 254, 0.02)';
  }

  return {
    padding: '8px 10px',
    background: bg,
    border: `1px solid ${borderColor}`,
    borderRadius: '6px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  };
};

const logItemHeaderStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const logItemTitleStyles = (type: BillingNotification['type']): React.CSSProperties => {
  let color = 'var(--text-primary)';
  if (type === 'error') color = 'var(--accent-red)';
  else if (type === 'success') color = 'var(--accent-green)';
  else if (type === 'warning') color = 'var(--accent-yellow)';
  else if (type === 'info') color = 'var(--accent-cyan)';

  return {
    fontSize: '0.75rem',
    fontWeight: 700,
    color,
  };
};

const logTimeStyles: React.CSSProperties = {
  fontSize: '0.65rem',
  color: 'var(--text-muted)',
};

const logItemClearStyles: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  fontSize: '0.9rem',
  padding: '0 4px',
};

const logItemMsgStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.3,
  wordBreak: 'break-word',
};

// Add CSS injection for responsive behavior
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @media (min-width: 992px) {
      .role-picker-container {
        display: flex !important;
      }
    }
  `;
  document.head.appendChild(style);
}
