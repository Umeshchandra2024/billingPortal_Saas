import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import type { BillingPlan } from '../context/BillingContext';

export const PlanManager: React.FC = () => {
  const { currentRole, billingPlans, updateBillingPlan } = useBilling();
  const [editingPlan, setEditingPlan] = useState<BillingPlan | null>(null);

  // Form states
  const [priceMonthly, setPriceMonthly] = useState<number>(0);
  const [priceYearly, setPriceYearly] = useState<number>(0);
  const [seatsLimit, setSeatsLimit] = useState<number>(0);
  const [apiCallsLimit, setApiCallsLimit] = useState<number>(0);
  const [storageLimitGB, setStorageLimitGB] = useState<number>(0);

  const isAdmin = currentRole === 'super_admin' || currentRole === 'billing_admin';

  if (!isAdmin) {
    return null; // Security Gated - Render nothing for standard customer roles
  }

  const handleEditClick = (plan: BillingPlan) => {
    setEditingPlan(plan);
    setPriceMonthly(plan.priceMonthly);
    setPriceYearly(plan.priceYearly);
    setSeatsLimit(plan.seatsLimit);
    setApiCallsLimit(plan.apiCallsLimit);
    setStorageLimitGB(plan.storageLimitGB);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    const updated: BillingPlan = {
      ...editingPlan,
      priceMonthly: Number(priceMonthly),
      priceYearly: Number(priceYearly),
      seatsLimit: Number(seatsLimit),
      apiCallsLimit: Number(apiCallsLimit),
      storageLimitGB: Number(storageLimitGB)
    };

    updateBillingPlan(updated);
    setEditingPlan(null);
  };

  return (
    <div className="glass-panel" style={containerStyles}>
      <div style={headerStyles}>
        <div>
          <h3 style={titleStyles}>SaaS Subscription Tier Editor</h3>
          <p style={subTitleStyles}>Administrative tools to regulate prices, thresholds, and quota metrics on Stripe.</p>
        </div>
      </div>

      <div style={gridWrapperStyles}>
        {/* Left Side: Plans list */}
        <div style={listPanelStyles}>
          <h4 style={panelHeaderStyles}>Active SaaS Tiers</h4>
          <div style={plansListStyles}>
            {billingPlans.map(plan => (
              <div 
                key={plan.id} 
                style={planCardStyles(editingPlan?.id === plan.id)}
                onClick={() => handleEditClick(plan)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={planNameStyles}>{plan.name}</span>
                  <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>{plan.id}</span>
                </div>
                <div style={planMetricRowStyles}>
                  <span>Price: <strong>${plan.priceMonthly}/mo</strong></span>
                  <span>Seats: <strong>{plan.seatsLimit}</strong></span>
                  <span>API Calls: <strong>{(plan.apiCallsLimit / 1000).toFixed(0)}k</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Edit Form */}
        <div style={formPanelStyles}>
          {editingPlan ? (
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <h4 style={panelHeaderStyles}>
                Editing <span style={{ color: 'var(--accent-cyan)' }}>{editingPlan.name}</span>
              </h4>

              <div style={inputsRowStyles}>
                <div className="form-group">
                  <label className="form-label" htmlFor="price-monthly">Monthly Price ($)</label>
                  <input 
                    id="price-monthly"
                    type="number" 
                    className="form-input" 
                    value={priceMonthly} 
                    onChange={e => setPriceMonthly(Number(e.target.value))}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="price-yearly">Yearly Price ($/mo)</label>
                  <input 
                    id="price-yearly"
                    type="number" 
                    className="form-input" 
                    value={priceYearly} 
                    onChange={e => setPriceYearly(Number(e.target.value))}
                    min="0"
                    required
                  />
                </div>
              </div>

              <div style={inputsRowStyles}>
                <div className="form-group">
                  <label className="form-label" htmlFor="seats-limit">Seats Limit</label>
                  <input 
                    id="seats-limit"
                    type="number" 
                    className="form-input" 
                    value={seatsLimit} 
                    onChange={e => setSeatsLimit(Number(e.target.value))}
                    min="1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="api-limit">API Calls Limit</label>
                  <input 
                    id="api-limit"
                    type="number" 
                    className="form-input" 
                    value={apiCallsLimit} 
                    onChange={e => setApiCallsLimit(Number(e.target.value))}
                    min="100"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="storage-limit">Cloud Storage Limit (GB)</label>
                <input 
                  id="storage-limit"
                  type="number" 
                  className="form-input" 
                  value={storageLimitGB} 
                  onChange={e => setStorageLimitGB(Number(e.target.value))}
                  min="1"
                  required
                />
              </div>

              <div style={btnRowStyles}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingPlan(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Propagate Changes</button>
              </div>
            </form>
          ) : (
            <div style={emptyFormWrapperStyles}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ marginBottom: '12px' }}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/>
              </svg>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Select a subscription tier on the left to configure pricing structures.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Styles
const containerStyles: React.CSSProperties = {
  padding: '24px',
  width: '100%',
};

const headerStyles: React.CSSProperties = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  paddingBottom: '16px',
  marginBottom: '20px',
};

const titleStyles: React.CSSProperties = {
  fontSize: '1rem',
  fontWeight: 700,
  color: '#fff',
};

const subTitleStyles: React.CSSProperties = {
  fontSize: '0.78rem',
  color: 'var(--text-secondary)',
  marginTop: '4px',
};

const gridWrapperStyles: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: '24px',
};

// Responsive Grid
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .editor-grid-wrapper {
      display: grid;
      grid-template-columns: 1fr;
    }
    @media (min-width: 768px) {
      .editor-grid-wrapper {
        grid-template-columns: 1fr 1.3fr !important;
      }
    }
  `;
  document.head.appendChild(style);
}

const listPanelStyles: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.01)',
  borderRight: '1px solid rgba(255, 255, 255, 0.03)',
  paddingRight: '4px',
};

const panelHeaderStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
  marginBottom: '16px',
  fontWeight: 700,
};

const plansListStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
};

const planCardStyles = (isActive: boolean): React.CSSProperties => ({
  padding: '16px',
  background: isActive ? 'rgba(0, 242, 254, 0.04)' : 'rgba(255, 255, 255, 0.02)',
  border: isActive ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.05)',
  borderRadius: '8px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  boxShadow: isActive ? 'var(--glow-cyan)' : 'none',
});

const planNameStyles: React.CSSProperties = {
  fontSize: '0.85rem',
  fontWeight: 700,
  color: '#fff',
};

const planMetricRowStyles: React.CSSProperties = {
  display: 'flex',
  gap: '16px',
  fontSize: '0.72rem',
  color: 'var(--text-secondary)',
  marginTop: '8px',
};

const formPanelStyles: React.CSSProperties = {
  background: 'rgba(255,255,255,0.01)',
};

const inputsRowStyles: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '16px',
};

const btnRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  marginTop: 'auto',
  paddingTop: '20px',
};

const emptyFormWrapperStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '48px 24px',
  textAlign: 'center',
  height: '100%',
};
