import React, { useState } from 'react';
import { useBilling } from './context/BillingContext';
import type { BillingPlan } from './context/BillingContext';
import { RoleSimulatorBar } from './components/RoleSimulatorBar';
import { Dashboard } from './components/Dashboard';
import { PricingTable } from './components/PricingTable';
import { PaymentManager } from './components/PaymentManager';
import { InvoiceCenter } from './components/InvoiceCenter';
import { PlanManager } from './components/PlanManager';

type ActiveTab = 'dashboard' | 'pricing' | 'invoices' | 'admin_plans';

function App() {
  const { currentRole } = useBilling();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [checkoutState, setCheckoutState] = useState<{ plan: BillingPlan; cycle: 'monthly' | 'yearly' } | null>(null);

  const isAdmin = currentRole === 'super_admin' || currentRole === 'billing_admin';

  // Automatically adjust active tab if switching from Admin role (which supports plan editor) to User role
  React.useEffect(() => {
    if (!isAdmin && activeTab === 'admin_plans') {
      setActiveTab('dashboard');
    }
  }, [currentRole, isAdmin, activeTab]);

  return (
    <>
      {/* Dynamic Role Simulator & Webhook Banner */}
      <RoleSimulatorBar />

      <main className="app-container">
        
        {/* Workspace Layout Header */}
        <div style={workspaceHeaderStyles} className="no-print">
          <div style={workspaceLogoSectionStyles}>
            <div style={workspaceLogoIconStyles}>⚡</div>
            <div>
              <h1 style={workspaceTitleStyles}>Developer Workspace</h1>
              <p style={workspaceSubTitleStyles}>Acme Laboratories Inc. • Organization ID: org_4429a</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav style={navWrapperStyles}>
            <button 
              onClick={() => setActiveTab('dashboard')}
              style={activeTab === 'dashboard' ? activeTabStyles : tabBtnStyles}
            >
              Console
            </button>
            <button 
              onClick={() => setActiveTab('pricing')}
              style={activeTab === 'pricing' ? activeTabStyles : tabBtnStyles}
            >
              Subscription Pricing
            </button>
            {currentRole !== 'app_member' && (
              <button 
                onClick={() => setActiveTab('invoices')}
                style={activeTab === 'invoices' ? activeTabStyles : tabBtnStyles}
              >
                Invoices
              </button>
            )}
            {isAdmin && (
              <button 
                onClick={() => setActiveTab('admin_plans')}
                style={activeTab === 'admin_plans' ? activeAdminTabStyles : tabBtnStyles}
              >
                🛠️ Admin Plan Editor
              </button>
            )}
          </nav>
        </div>

        {/* Dynamic Tab Rendering with Fade Animations */}
        <div style={contentBodyStyles} className="tab-fade-in">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'pricing' && (
            <PricingTable 
              onOpenCheckout={(plan, cycle) => setCheckoutState({ plan, cycle })} 
            />
          )}
          {activeTab === 'invoices' && currentRole !== 'app_member' && <InvoiceCenter />}
          {activeTab === 'admin_plans' && isAdmin && <PlanManager />}
        </div>

      </main>

      {/* Credit Card Stripe Checkout Modal */}
      {checkoutState && (
        <PaymentManager
          plan={checkoutState.plan}
          cycle={checkoutState.cycle}
          onClose={() => setCheckoutState(null)}
        />
      )}

      {/* Global Print / Presentation utilities */}
      <style>{`
        @keyframes tabFade {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tab-fade-in {
          animation: tabFade 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        @media print {
          .no-print {
            display: none !important;
          }
          .app-container {
            padding-top: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
        }
      `}</style>
    </>
  );
}

// Styling
const workspaceHeaderStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '20px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  paddingBottom: '20px',
  marginBottom: '10px',
};

// Inject responsive media queries for header
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @media (min-width: 768px) {
      .workspace-header-layout {
        flex-direction: row !important;
        align-items: center !important;
      }
    }
  `;
  document.head.appendChild(style);
}

const workspaceLogoSectionStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
};

const workspaceLogoIconStyles: React.CSSProperties = {
  width: '42px',
  height: '42px',
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '12px',
  fontSize: '1.3rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const workspaceTitleStyles: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 800,
  letterSpacing: '-0.02em',
  color: '#fff',
};

const workspaceSubTitleStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
};

const navWrapperStyles: React.CSSProperties = {
  display: 'flex',
  background: 'rgba(255, 255, 255, 0.02)',
  border: '1px solid var(--border-subtle)',
  borderRadius: '10px',
  padding: '4px',
  gap: '4px',
};

const tabBtnStyles: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  padding: '8px 16px',
  fontSize: '0.8rem',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  borderRadius: '6px',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};

const activeTabStyles: React.CSSProperties = {
  ...tabBtnStyles,
  background: 'rgba(255, 255, 255, 0.06)',
  color: '#fff',
  border: '1px solid rgba(255, 255, 255, 0.08)',
};

const activeAdminTabStyles: React.CSSProperties = {
  ...tabBtnStyles,
  background: 'rgba(155, 81, 224, 0.1)',
  color: '#c9a1ff',
  border: '1px solid rgba(155, 81, 224, 0.3)',
};

const contentBodyStyles: React.CSSProperties = {
  width: '100%',
};

export default App;
