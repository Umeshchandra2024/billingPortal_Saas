import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import type { BillingPlan } from '../context/BillingContext';

interface PricingTableProps {
  onOpenCheckout: (plan: BillingPlan, cycle: 'monthly' | 'yearly') => void;
}

export const PricingTable: React.FC<PricingTableProps> = ({ onOpenCheckout }) => {
  const { currentRole, activeSubscription, billingPlans, changeSubscriptionPlan } = useBilling();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const canManageBilling = currentRole === 'app_user';

  const handlePlanSelect = (plan: BillingPlan) => {
    if (!canManageBilling) return;

    if (plan.id === activeSubscription.planId && billingCycle === activeSubscription.billingCycle) {
      return; // Already active plan
    }

    const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceYearly * 12;
    if (price === 0) {
      // Free plan requires no checkout modal, switch instantly
      changeSubscriptionPlan(plan.id, billingCycle);
    } else {
      // Paid plan requires checkout credit card checkout
      onOpenCheckout(plan, billingCycle);
    }
  };

  return (
    <div className="glass-panel" style={containerStyles}>
      <div style={headerStyles}>
        <div>
          <h3 style={titleStyles}>SaaS Subscription Tiers</h3>
          <p style={subTitleStyles}>Flexible pricing built for developers and fast-scaling organizations.</p>
        </div>

        {/* Toggle Switch */}
        <div style={toggleWrapperStyles}>
          <span style={{ ...toggleLabelStyles, color: billingCycle === 'monthly' ? '#fff' : 'var(--text-muted)' }}>Monthly</span>
          <button 
            onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly')}
            style={toggleBtnStyles}
            aria-label="Toggle billing frequency"
          >
            <span style={toggleThumbStyles(billingCycle === 'yearly')}/>
          </button>
          <span style={{ ...toggleLabelStyles, color: billingCycle === 'yearly' ? '#fff' : 'var(--text-muted)' }}>
            Yearly <small style={discountLabelStyles}>Save 20%</small>
          </span>
        </div>
      </div>

      {/* Role-based Banner Alert */}
      {!canManageBilling && (
        <div style={roleWarningBannerStyles}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-yellow)" strokeWidth="2.5" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span style={roleWarningTextStyles}>
            {currentRole === 'app_member' 
              ? 'Only Sarah Jenkins (Org Owner) has permission to upgrade or modify the organization subscription.' 
              : 'Admin View Mode. Pricing buttons are disabled. Toggle to App User to change subscription plan.'}
          </span>
        </div>
      )}

      {/* Plans Grid */}
      <div className="three-col-grid" style={{ alignItems: 'stretch' }}>
        {billingPlans.map(plan => {
          const isActive = activeSubscription.planId === plan.id;
          const isSelectedCycle = activeSubscription.billingCycle === billingCycle;
          const isCurrentPlanActive = isActive && isSelectedCycle;
          
          const price = billingCycle === 'monthly' ? plan.priceMonthly : plan.priceYearly;
          const annualText = billingCycle === 'yearly' ? `Billed annually ($${(plan.priceYearly * 12).toLocaleString()}/yr)` : 'Free forever';

          return (
            <div 
              key={plan.id} 
              className="glass-panel-interactive"
              style={cardStyles(isActive, plan.popular)}
            >
              {plan.popular && (
                <div style={popularBadgeStyles}>Most Popular</div>
              )}

              <div style={cardHeaderStyles}>
                <h4 style={planNameStyles}>{plan.name}</h4>
                <div style={priceContainerStyles}>
                  <span style={currencyStyles}>$</span>
                  <span style={priceStyles}>{price}</span>
                  <span style={periodStyles}>/ mo</span>
                </div>
                <span style={billedAnnuallyStyles}>
                  {plan.id === 'free' ? 'Free forever' : annualText}
                </span>
              </div>

              {/* Threshold Features */}
              <div style={featureSectionStyles}>
                <div style={featureHeaderStyles}>System Limits:</div>
                <ul style={featureListStyles}>
                  <li style={featureItemStyles}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span><strong>{plan.seatsLimit}</strong> Seats allowance</span>
                  </li>
                  <li style={featureItemStyles}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span><strong>{plan.apiCallsLimit.toLocaleString()}</strong> Monthly API calls</span>
                  </li>
                  <li style={featureItemStyles}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span><strong>{plan.storageLimitGB} GB</strong> Distributed storage</span>
                  </li>
                </ul>

                <div style={dividerStyles}/>

                <div style={featureHeaderStyles}>Includes:</div>
                <ul style={featureListStyles}>
                  {plan.features.map((feat, idx) => (
                    <li key={idx} style={featureItemStyles}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handlePlanSelect(plan)}
                disabled={!canManageBilling || isCurrentPlanActive}
                className="btn"
                style={{
                  ...actionBtnStyles,
                  ...(!canManageBilling ? disabledBtnStyles : {}),
                  ...(isCurrentPlanActive ? activePlanBtnStyles : {}),
                }}
              >
                {isCurrentPlanActive 
                  ? 'Current Subscription' 
                  : (isActive ? 'Switch Billing Frequency' : (plan.priceMonthly === 0 ? 'Downgrade to Free' : 'Select Plan'))}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Styles
const containerStyles: React.CSSProperties = {
  padding: '28px',
  width: '100%',
};

const headerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '16px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  paddingBottom: '20px',
  marginBottom: '28px',
};

// Media query handled dynamically
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @media (min-width: 768px) {
      .pricing-header-wrapper {
        flex-direction: row !important;
        align-items: center !important;
      }
    }
  `;
  document.head.appendChild(style);
}

const titleStyles: React.CSSProperties = {
  fontSize: '1.15rem',
  fontWeight: 700,
  color: '#fff',
};

const subTitleStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
  marginTop: '4px',
};

const toggleWrapperStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid var(--border-subtle)',
  borderRadius: '24px',
  padding: '6px 14px',
};

const toggleLabelStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  fontWeight: 600,
};

const discountLabelStyles: React.CSSProperties = {
  background: 'rgba(0, 245, 160, 0.1)',
  color: 'var(--accent-green)',
  padding: '2px 6px',
  borderRadius: '4px',
  fontSize: '0.65rem',
  fontWeight: 800,
  marginLeft: '4px',
};

const toggleBtnStyles: React.CSSProperties = {
  width: '36px',
  height: '20px',
  borderRadius: '10px',
  background: 'rgba(255, 255, 255, 0.15)',
  border: 'none',
  position: 'relative',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const toggleThumbStyles = (isYearly: boolean): React.CSSProperties => ({
  position: 'absolute',
  top: '3px',
  left: isYearly ? '19px' : '3px',
  width: '14px',
  height: '14px',
  borderRadius: '50%',
  background: isYearly ? 'var(--accent-cyan)' : 'var(--text-primary)',
  boxShadow: isYearly ? 'var(--glow-cyan)' : 'none',
  transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1), background 0.2s ease',
});

const roleWarningBannerStyles: React.CSSProperties = {
  background: 'rgba(255, 192, 72, 0.05)',
  border: '1px solid rgba(255, 192, 72, 0.15)',
  borderRadius: '8px',
  padding: '12px',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '24px',
};

const roleWarningTextStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--accent-yellow)',
  fontWeight: 500,
  lineHeight: 1.4,
};

const cardStyles = (isActive: boolean, isPopular?: boolean): React.CSSProperties => {
  let border = '1px solid var(--border-subtle)';
  let bg = 'var(--bg-card)';
  let shadow = 'var(--shadow-main)';

  if (isActive) {
    border = '1px solid rgba(0, 242, 254, 0.4)';
    bg = 'rgba(10, 15, 25, 0.85)';
    shadow = '0 15px 35px rgba(0, 0, 0, 0.6), 0 0 15px rgba(0, 242, 254, 0.05)';
  } else if (isPopular) {
    border = '1px solid rgba(155, 81, 224, 0.25)';
  }

  return {
    padding: '28px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    border,
    background: bg,
    boxShadow: shadow,
  };
};

const popularBadgeStyles: React.CSSProperties = {
  position: 'absolute',
  top: '-12px',
  right: '24px',
  background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-cyan) 100%)',
  color: '#000',
  fontSize: '0.65rem',
  fontWeight: 800,
  textTransform: 'uppercase',
  padding: '4px 12px',
  borderRadius: '20px',
  boxShadow: 'var(--glow-purple)',
};

const cardHeaderStyles: React.CSSProperties = {
  marginBottom: '20px',
};

const planNameStyles: React.CSSProperties = {
  fontSize: '1.1rem',
  fontWeight: 700,
  color: '#fff',
  marginBottom: '12px',
};

const priceContainerStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
};

const currencyStyles: React.CSSProperties = {
  fontSize: '1.1rem',
  fontWeight: 600,
  color: 'var(--text-primary)',
  marginRight: '2px',
};

const priceStyles: React.CSSProperties = {
  fontSize: '2.4rem',
  fontWeight: 800,
  color: '#fff',
  letterSpacing: '-0.02em',
  lineHeight: 1,
};

const periodStyles: React.CSSProperties = {
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
  marginLeft: '4px',
  fontWeight: 500,
};

const billedAnnuallyStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-muted)',
  marginTop: '6px',
  display: 'block',
  fontWeight: 500,
};

const featureSectionStyles: React.CSSProperties = {
  flexGrow: 1,
  marginBottom: '28px',
};

const featureHeaderStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  fontWeight: 700,
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
  marginBottom: '10px',
};

const featureListStyles: React.CSSProperties = {
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  marginBottom: '16px',
};

const featureItemStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  fontSize: '0.78rem',
  color: 'var(--text-secondary)',
};

const dividerStyles: React.CSSProperties = {
  height: '1px',
  background: 'rgba(255, 255, 255, 0.05)',
  margin: '16px 0',
};

const actionBtnStyles: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  borderRadius: '8px',
  background: 'transparent',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: '#fff',
  fontWeight: 600,
  fontSize: '0.85rem',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const activePlanBtnStyles: React.CSSProperties = {
  background: 'rgba(0, 245, 160, 0.1)',
  border: '1px solid rgba(0, 245, 160, 0.3)',
  color: 'var(--accent-green)',
  cursor: 'default',
};

const disabledBtnStyles: React.CSSProperties = {
  background: 'rgba(255,255,255,0.01)',
  border: '1px solid rgba(255,255,255,0.03)',
  color: 'var(--text-muted)',
  cursor: 'not-allowed',
};
