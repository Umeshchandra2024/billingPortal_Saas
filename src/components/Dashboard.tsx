import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';

export const Dashboard: React.FC = () => {
  const { 
    currentRole, 
    activeSubscription, 
    billingPlans, 
    transactions, 
    paymentMethods, 
    overrideInvoiceStatus
  } = useBilling();

  const [hoveredDataPoint, setHoveredDataPoint] = useState<{ index: number; x: number; y: number; val: number } | null>(null);

  const activePlanDetails = billingPlans.find(p => p.id === activeSubscription.planId) || billingPlans[0];
  const isPastDue = activeSubscription.status === 'past_due' || activeSubscription.status === 'unpaid';
  const isAdmin = currentRole === 'super_admin' || currentRole === 'billing_admin';

  // SVG Chart Mock Data (Last 6 Months Revenue)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

  // Plan distribution for admin
  const totalSubscribers = 1482;
  const planDistribution = [
    { name: 'Free Starter', count: 682, pct: 46, color: 'var(--accent-yellow)' },
    { name: 'Pro Builder', count: 620, pct: 42, color: 'var(--accent-cyan)' },
    { name: 'Enterprise Scale', count: 180, pct: 12, color: 'var(--accent-purple)' },
  ];

  if (isAdmin) {
    // ADMIN DASHBOARD VIEW
    return (
      <div className="dashboard-content" style={dashboardContentStyles}>
        {/* Page title */}
        <div style={headerTitleWrapperStyles}>
          <div>
            <h2 style={dashTitleStyles}>Revenue & Analytics Console</h2>
            <p style={dashSubStyles}>System metrics and transactional overview across all organizations.</p>
          </div>
          <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
            {currentRole.replace('_', ' ')} Context
          </span>
        </div>

        {/* KPI Cards */}
        <div className="three-col-grid" style={{ marginBottom: '24px' }}>
          <div className="glass-panel-interactive" style={kpiCardStyles}>
            <div style={kpiHeaderStyles}>
              <span style={kpiLabelStyles}>Monthly Recurring Revenue</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
            <div style={kpiValueStyles}>$284,500</div>
            <div style={kpiChangeStyles('up')}>
              <span style={arrowStyles()}>↑</span> 12.4% <small style={kpiChangeLabelStyles}>vs last month</small>
            </div>
            <svg style={sparklineStyles} viewBox="0 0 100 25">
              <path d="M0,20 Q15,5 30,17 T60,8 T90,3 T100,5" fill="none" stroke="var(--accent-cyan)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>

          <div className="glass-panel-interactive" style={kpiCardStyles}>
            <div style={kpiHeaderStyles}>
              <span style={kpiLabelStyles}>Active Subscribers</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <div style={kpiValueStyles}>1,482</div>
            <div style={kpiChangeStyles('up')}>
              <span style={arrowStyles()}>↑</span> 8.2% <small style={kpiChangeLabelStyles}>vs last month</small>
            </div>
            <svg style={sparklineStyles} viewBox="0 0 100 25">
              <path d="M0,22 Q20,18 40,12 T70,5 T100,2" fill="none" stroke="var(--accent-green)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>

          <div className="glass-panel-interactive" style={kpiCardStyles}>
            <div style={kpiHeaderStyles}>
              <span style={kpiLabelStyles}>Gross Revenue Churn</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>
                <polyline points="17 18 23 18 23 12"/>
              </svg>
            </div>
            <div style={kpiValueStyles}>2.1%</div>
            <div style={kpiChangeStyles('down')}>
              <span style={arrowStyles()}>↓</span> 0.4% <small style={kpiChangeLabelStyles}>vs last month</small>
            </div>
            <svg style={sparklineStyles} viewBox="0 0 100 25">
              <path d="M0,5 Q20,10 40,8 T70,18 T100,20" fill="none" stroke="var(--accent-red)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
        </div>

        {/* Charts & Breakdown */}
        <div className="dashboard-grid">
          {/* Revenue Chart */}
          <div className="glass-panel" style={mainChartPanelStyles}>
            <h3 style={sectionTitleStyles}>MRR Growth Curve ($)</h3>
            <div style={svgChartContainerStyles}>
              <svg viewBox="0 0 600 220" style={svgChartStyles}>
                {/* Defs for gradients & shadows */}
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0"/>
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>

                {/* Gridlines */}
                <line x1="50" y1="40" x2="550" y2="40" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
                <line x1="50" y1="90" x2="550" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
                <line x1="50" y1="140" x2="550" y2="140" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
                <line x1="50" y1="190" x2="550" y2="190" stroke="rgba(255,255,255,0.07)" strokeWidth="1"/>

                {/* Y Axis Labels */}
                <text x="40" y="44" fill="var(--text-muted)" fontSize="9" textAnchor="end">$300k</text>
                <text x="40" y="94" fill="var(--text-muted)" fontSize="9" textAnchor="end">$200k</text>
                <text x="40" y="144" fill="var(--text-muted)" fontSize="9" textAnchor="end">$100k</text>
                <text x="40" y="194" fill="var(--text-muted)" fontSize="9" textAnchor="end">$0</text>

                {/* Chart Path and Area */}
                {/* 6 points mapped: (50, 190) is baseline, Y height max is 30k = y:40, y:190 is 0 */}
                {/* Mapping values: y = 190 - (val / 300000) * 150 */}
                {/* points: 
                    Jan: 184200 -> y: 97.9
                    Feb: 201400 -> y: 89.3
                    Mar: 224800 -> y: 77.6
                    Apr: 256100 -> y: 61.9
                    May: 274200 -> y: 52.9
                    Jun: 284500 -> y: 47.7
                */}
                <path 
                  d="M50,190 L50,97.9 L150,89.3 L250,77.6 L350,61.9 L450,52.9 L550,47.7 L550,190 Z" 
                  fill="url(#chartGradient)"
                />
                
                <path 
                  d="M50,97.9 L150,89.3 L250,77.6 L350,61.9 L450,52.9 L550,47.7" 
                  fill="none" 
                  stroke="var(--accent-cyan)" 
                  strokeWidth="3" 
                  filter="url(#glow)"
                />

                {/* Data Points / Interactivity */}
                {[
                  { x: 50, y: 97.9, val: 184200 },
                  { x: 150, y: 89.3, val: 201400 },
                  { x: 250, y: 77.6, val: 224800 },
                  { x: 350, y: 61.9, val: 256100 },
                  { x: 450, y: 52.9, val: 274200 },
                  { x: 550, y: 47.7, val: 284500 }
                ].map((pt, idx) => (
                  <g key={idx}>
                    <circle 
                      cx={pt.x} 
                      cy={pt.y} 
                      r="4" 
                      fill="#08090c" 
                      stroke="var(--accent-cyan)" 
                      strokeWidth="2.5"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredDataPoint({ index: idx, x: pt.x, y: pt.y, val: pt.val })}
                      onMouseLeave={() => setHoveredDataPoint(null)}
                    />
                  </g>
                ))}

                {/* X Axis Labels */}
                {months.map((m, idx) => (
                  <text key={idx} x={50 + idx * 100} y="210" fill="var(--text-muted)" fontSize="9" textAnchor="middle">{m}</text>
                ))}
              </svg>

              {/* Chart Tooltip */}
              {hoveredDataPoint && (
                <div style={chartTooltipStyles(hoveredDataPoint.x, hoveredDataPoint.y)}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>{months[hoveredDataPoint.index]} 2026</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>${hoveredDataPoint.val.toLocaleString()}</div>
                </div>
              )}
            </div>
          </div>

          {/* Subscriptions Breakdown */}
          <div className="glass-panel" style={sideBreakdownPanelStyles}>
            <h3 style={sectionTitleStyles}>Subscription Plan Mix</h3>
            <p style={subPlanSubStyles}>Total current base: {totalSubscribers} active clients.</p>
            
            <div style={distributionListStyles}>
              {planDistribution.map((plan, idx) => (
                <div key={idx} style={distributionItemStyles}>
                  <div style={distributionHeaderStyles}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={colorIndicatorStyles(plan.color)}/>
                      <span style={planNameTextStyles}>{plan.name}</span>
                    </div>
                    <span style={planCountTextStyles}>{plan.count} <small style={{ color: 'var(--text-muted)' }}>({plan.pct}%)</small></span>
                  </div>
                  <div style={progressBarTrackStyles}>
                    <div style={progressBarFillStyles(plan.pct, plan.color)}/>
                  </div>
                </div>
              ))}
            </div>

            <div style={securityTipBoxStyles}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple)" strokeWidth="2" style={{ marginTop: '2px', flexShrink: 0 }}>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <span style={securityTipTextStyles}>
                <strong>Security:</strong> Read/write restricted dynamically under role rules. Refunds/voids strictly tracked by audit log webhooks.
              </span>
            </div>
          </div>
        </div>

        {/* Transactions Panel (Strict Audit Logs for Finance/Admin) */}
        <div className="glass-panel" style={transactionsPanelStyles}>
          <div style={transactionsHeaderStyles}>
            <h3 style={sectionTitleStyles}>System Billing Audit Logs</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Stripe webhook charge sync</span>
          </div>

          <div style={tableScrollContainerStyles}>
            <table style={tableStyles}>
              <thead>
                <tr style={tableHeaderRowStyles}>
                  <th style={tableHeaderStyles}>Date</th>
                  <th style={tableHeaderStyles}>Transaction ID</th>
                  <th style={tableHeaderStyles}>Invoice ID</th>
                  <th style={tableHeaderStyles}>Card details</th>
                  <th style={tableHeaderStyles}>Type</th>
                  <th style={tableHeaderStyles}>Amount</th>
                  <th style={tableHeaderStyles}>Webhook Status</th>
                  {currentRole === 'super_admin' && <th style={tableHeaderStyles}>Override Actions</th>}
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={currentRole === 'super_admin' ? 8 : 7} style={emptyTableStyles}>No transactions recorded.</td>
                  </tr>
                ) : (
                  transactions.map(txn => (
                    <tr key={txn.id} style={tableRowStyles}>
                      <td style={tableCellStyles}>{txn.date}</td>
                      <td style={{ ...tableCellStyles, fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>{txn.id}</td>
                      <td style={{ ...tableCellStyles, fontFamily: 'monospace', fontSize: '0.8rem' }}>{txn.invoiceId}</td>
                      <td style={tableCellStyles}>•••• {txn.cardLast4}</td>
                      <td style={tableCellStyles}>
                        <span style={typeBadgeStyles(txn.type)}>{txn.type}</span>
                      </td>
                      <td style={{ ...tableCellStyles, fontWeight: 700 }}>
                        {txn.type === 'refund' ? '-' : ''}${txn.amount.toFixed(2)}
                      </td>
                      <td style={tableCellStyles}>
                        <span className={`badge badge-${txn.status === 'success' ? 'active' : txn.status === 'failed' ? 'danger' : 'pending'}`}>
                          {txn.status === 'success' ? 'succeeded' : txn.status}
                        </span>
                      </td>
                      {currentRole === 'super_admin' && (
                        <td style={tableCellStyles}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {txn.type === 'charge' && txn.status === 'success' && (
                              <button 
                                onClick={() => overrideInvoiceStatus(txn.invoiceId, 'refunded')}
                                className="btn"
                                style={tableActionBtnStyles('refund')}
                              >
                                Refund
                              </button>
                            )}
                            {txn.status === 'failed' && (
                              <button 
                                onClick={() => overrideInvoiceStatus(txn.invoiceId, 'paid')}
                                className="btn"
                                style={tableActionBtnStyles('retry')}
                              >
                                Force Success
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // CUSTOMER / END-USER VIEW (App User & App Member)
  return (
    <div className="dashboard-content" style={dashboardContentStyles}>
      {/* Red past due banner if customer has billing issue */}
      {isPastDue && (
        <div className="glass-panel" style={errorBannerStyles}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)" strokeWidth="2.5">
              <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <div>
              <strong style={{ color: 'var(--accent-red)', fontSize: '0.9rem' }}>Subscription Action Required</strong>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Your payment attempt failed on the credit card linked to your account. Some features have been locked. Please update your payment method or retry the transaction.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Page Title */}
      <div style={headerTitleWrapperStyles}>
        <div>
          <h2 style={dashTitleStyles}>Usage & Subscription Console</h2>
          <p style={dashSubStyles}>Manage your team thresholds, subscription plan, and payment profiles.</p>
        </div>
        <span className="badge badge-active" style={{ textTransform: 'capitalize' }}>
          {currentRole.replace('_', ' ')}
        </span>
      </div>

      {/* Grid of Usage Metrics (App Users & App Members can view) */}
      <h3 style={{ ...sectionTitleStyles, marginBottom: '14px' }}>Active System Quotas</h3>
      <div className="three-col-grid" style={{ marginBottom: '32px' }}>
        {/* Seats gauge */}
        <div className="glass-panel" style={usageCardStyles(activeSubscription.usage.seats.used > activeSubscription.usage.seats.max)}>
          <div style={kpiHeaderStyles}>
            <span style={kpiLabelStyles}>Active Team Seats</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            </svg>
          </div>
          <div style={gaugeMainStyles}>
            <span style={gaugeNumberStyles}>{activeSubscription.usage.seats.used}</span>
            <span style={gaugeMaxStyles}>/ {activeSubscription.usage.seats.max} seats</span>
          </div>
          {/* Progress bar */}
          <div style={progressBarTrackStyles}>
            <div style={progressBarFillStyles(
              Math.min(100, (activeSubscription.usage.seats.used / activeSubscription.usage.seats.max) * 100),
              activeSubscription.usage.seats.used > activeSubscription.usage.seats.max ? 'var(--accent-red)' : 'var(--accent-cyan)'
            )}/>
          </div>
          <span style={gaugeAlertStyles(activeSubscription.usage.seats.used > activeSubscription.usage.seats.max)}>
            {activeSubscription.usage.seats.used > activeSubscription.usage.seats.max 
              ? '⚠️ Seat limit exceeded! Please upgrade.' 
              : 'Enterprise seat licensing active.'}
          </span>
        </div>

        {/* API Calls gauge */}
        <div className="glass-panel" style={usageCardStyles(false)}>
          <div style={kpiHeaderStyles}>
            <span style={kpiLabelStyles}>Monthly API Ingest</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <div style={gaugeMainStyles}>
            <span style={gaugeNumberStyles}>{activeSubscription.usage.apiCalls.used.toLocaleString()}</span>
            <span style={gaugeMaxStyles}>/ {activeSubscription.usage.apiCalls.max.toLocaleString()} reqs</span>
          </div>
          <div style={progressBarTrackStyles}>
            <div style={progressBarFillStyles(
              (activeSubscription.usage.apiCalls.used / activeSubscription.usage.apiCalls.max) * 100,
              'var(--accent-purple)'
            )}/>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '8px', display: 'block' }}>
            Resets automatically on next invoice cycle.
          </span>
        </div>

        {/* Cloud storage gauge */}
        <div className="glass-panel" style={usageCardStyles(false)}>
          <div style={kpiHeaderStyles}>
            <span style={kpiLabelStyles}>Stored Cloud Objects</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text-muted)' }}>
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            </svg>
          </div>
          <div style={gaugeMainStyles}>
            <span style={gaugeNumberStyles}>{activeSubscription.usage.storage.used.toFixed(1)}</span>
            <span style={gaugeMaxStyles}>/ {activeSubscription.usage.storage.max} GB</span>
          </div>
          <div style={progressBarTrackStyles}>
            <div style={progressBarFillStyles(
              (activeSubscription.usage.storage.used / activeSubscription.usage.storage.max) * 100,
              'var(--accent-green)'
            )}/>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '8px', display: 'block' }}>
            Hot-object secure object bucket storage.
          </span>
        </div>
      </div>

      {/* Subscription details card */}
      <div className="glass-panel" style={subscriptionOverviewCardStyles(isPastDue)}>
        <h3 style={sectionTitleStyles}>Active Subscriptions Overview</h3>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '20px' }}>Simulated Stripe billing lifecycle details.</p>

        <div style={subGridWrapperStyles}>
          <div style={subDetailCellStyles}>
            <span style={subLabelStyles}>Plan Tier</span>
            <span style={subMainValueStyles}>{activePlanDetails.name}</span>
            <span className={`badge badge-${isPastDue ? 'danger' : 'active'}`} style={{ marginTop: '8px', width: 'fit-content' }}>
              {activeSubscription.status.toUpperCase()}
            </span>
          </div>

          <div style={subDetailCellStyles}>
            <span style={subLabelStyles}>Recurrence Period</span>
            <span style={subMainValueStyles}>
              {activeSubscription.billingCycle === 'monthly' ? 'Monthly Billing' : 'Annual Billing'}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', display: 'block' }}>
              Next renewal: <strong>{activeSubscription.nextBillingDate}</strong>
            </span>
          </div>

          <div style={subDetailCellStyles}>
            <span style={subLabelStyles}>Primary Payment Card</span>
            {paymentMethods.length === 0 ? (
              <span style={{ ...subMainValueStyles, color: 'var(--accent-red)' }}>No Cards Connected</span>
            ) : (
              <div>
                <span style={{ ...subMainValueStyles, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={cardIconIndicatorStyles(paymentMethods[0].brand)}/>
                  •••• {paymentMethods[0].last4}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', display: 'block' }}>
                  Expires {paymentMethods[0].expMonth}/{paymentMethods[0].expYear} • {paymentMethods[0].cardholderName}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Styling structures
const dashboardContentStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
};

const headerTitleWrapperStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  paddingBottom: '16px',
  marginBottom: '24px',
};

const dashTitleStyles: React.CSSProperties = {
  fontSize: '1.4rem',
  fontWeight: 800,
  letterSpacing: '-0.02em',
  marginBottom: '4px',
};

const dashSubStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
};

const kpiCardStyles: React.CSSProperties = {
  padding: '20px',
  position: 'relative',
  overflow: 'hidden',
  minHeight: '140px',
};

const kpiHeaderStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '8px',
};

const kpiLabelStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--text-secondary)',
  letterSpacing: '0.05em',
};

const kpiValueStyles: React.CSSProperties = {
  fontSize: '1.8rem',
  fontWeight: 800,
  color: '#fff',
  letterSpacing: '-0.02em',
  lineHeight: '1.2',
  marginBottom: '4px',
};

const kpiChangeStyles = (dir: 'up' | 'down'): React.CSSProperties => ({
  fontSize: '0.75rem',
  fontWeight: 700,
  color: dir === 'up' ? 'var(--accent-green)' : 'var(--accent-red)',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
});

const arrowStyles = (): React.CSSProperties => ({
  fontWeight: 800,
});

const kpiChangeLabelStyles: React.CSSProperties = {
  color: 'var(--text-muted)',
  fontWeight: 500,
};

const sparklineStyles: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: '35px',
  width: '100%',
  opacity: 0.45,
};

const mainChartPanelStyles: React.CSSProperties = {
  padding: '24px',
  marginBottom: '24px',
};

const sectionTitleStyles: React.CSSProperties = {
  fontSize: '1rem',
  fontWeight: 700,
  color: '#fff',
  letterSpacing: '-0.01em',
};

const svgChartContainerStyles: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  marginTop: '20px',
};

const svgChartStyles: React.CSSProperties = {
  width: '100%',
  height: 'auto',
  overflow: 'visible',
};

const chartTooltipStyles = (x: number, y: number): React.CSSProperties => ({
  position: 'absolute',
  left: `${x - 20}px`,
  top: `${y - 50}px`,
  background: '#151722',
  border: '1px solid rgba(0, 242, 254, 0.3)',
  borderRadius: '4px',
  padding: '6px 10px',
  pointerEvents: 'none',
  boxShadow: 'var(--shadow-main)',
  zIndex: 100,
  transform: 'translateX(-50%)',
  textAlign: 'center',
});

const sideBreakdownPanelStyles: React.CSSProperties = {
  padding: '24px',
  marginBottom: '24px',
};

const subPlanSubStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  marginBottom: '16px',
};

const distributionListStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
};

const distributionItemStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

const distributionHeaderStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const colorIndicatorStyles = (color: string): React.CSSProperties => ({
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  background: color,
  boxShadow: `0 0 6px ${color}`,
});

const planNameTextStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  fontWeight: 600,
  color: 'var(--text-primary)',
};

const planCountTextStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  fontWeight: 700,
  color: '#fff',
};

const progressBarTrackStyles: React.CSSProperties = {
  width: '100%',
  height: '6px',
  background: 'rgba(255, 255, 255, 0.04)',
  borderRadius: '3px',
  overflow: 'hidden',
};

const progressBarFillStyles = (pct: number, color: string): React.CSSProperties => ({
  width: `${pct}%`,
  height: '100%',
  background: color,
  borderRadius: '3px',
  boxShadow: `0 0 10px ${color}`,
  transition: 'width 0.4s ease',
});

const securityTipBoxStyles: React.CSSProperties = {
  marginTop: '24px',
  background: 'rgba(155, 81, 224, 0.04)',
  border: '1px solid rgba(155, 81, 224, 0.1)',
  borderRadius: '8px',
  padding: '12px',
  display: 'flex',
  gap: '8px',
};

const securityTipTextStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-secondary)',
  lineHeight: '1.4',
};

const transactionsPanelStyles: React.CSSProperties = {
  padding: '24px',
  width: '100%',
};

const transactionsHeaderStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
};

const tableScrollContainerStyles: React.CSSProperties = {
  width: '100%',
  overflowX: 'auto',
};

const tableStyles: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
};

const tableHeaderRowStyles: React.CSSProperties = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
};

const tableHeaderStyles: React.CSSProperties = {
  padding: '12px',
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--text-secondary)',
  letterSpacing: '0.05em',
};

const tableRowStyles: React.CSSProperties = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
  transition: 'background 0.2s ease',
};

const tableCellStyles: React.CSSProperties = {
  padding: '14px 12px',
  fontSize: '0.8rem',
  color: 'var(--text-primary)',
};

const emptyTableStyles: React.CSSProperties = {
  textAlign: 'center',
  padding: '24px',
  color: 'var(--text-muted)',
  fontSize: '0.8rem',
};

const typeBadgeStyles = (type: 'charge' | 'refund'): React.CSSProperties => {
  const isRefund = type === 'refund';
  return {
    fontSize: '0.65rem',
    fontWeight: 800,
    textTransform: 'uppercase',
    padding: '3px 8px',
    borderRadius: '4px',
    background: isRefund ? 'rgba(255, 71, 87, 0.1)' : 'rgba(0, 242, 254, 0.1)',
    color: isRefund ? 'var(--accent-red)' : 'var(--accent-cyan)',
    border: isRefund ? '1px solid rgba(255, 71, 87, 0.2)' : '1px solid rgba(0, 242, 254, 0.2)',
  };
};

const tableActionBtnStyles = (action: 'refund' | 'retry'): React.CSSProperties => ({
  padding: '4px 10px',
  fontSize: '0.7rem',
  background: action === 'refund' ? 'rgba(255,71,87,0.06)' : 'rgba(0,245,160,0.06)',
  border: action === 'refund' ? '1px solid rgba(255,71,87,0.2)' : '1px solid rgba(0,245,160,0.2)',
  color: action === 'refund' ? 'var(--accent-red)' : 'var(--accent-green)',
  borderRadius: '4px',
  cursor: 'pointer',
});

// Customer View styles
const errorBannerStyles: React.CSSProperties = {
  background: 'rgba(255, 71, 87, 0.04)',
  border: '1px solid rgba(255, 71, 87, 0.2)',
  borderRadius: '12px',
  padding: '16px',
  marginBottom: '24px',
};

const usageCardStyles = (errorState: boolean): React.CSSProperties => ({
  padding: '20px',
  border: errorState ? '1px solid var(--accent-red)' : '1px solid var(--border-subtle)',
  boxShadow: errorState ? 'var(--glow-danger)' : 'none',
});

const gaugeMainStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'baseline',
  gap: '6px',
  margin: '12px 0 8px 0',
};

const gaugeNumberStyles: React.CSSProperties = {
  fontSize: '1.8rem',
  fontWeight: 800,
  color: '#fff',
  letterSpacing: '-0.02em',
};

const gaugeMaxStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  color: 'var(--text-secondary)',
  fontWeight: 500,
};

const gaugeAlertStyles = (alert: boolean): React.CSSProperties => ({
  fontSize: '0.7rem',
  color: alert ? 'var(--accent-red)' : 'var(--text-muted)',
  marginTop: '8px',
  display: 'block',
  fontWeight: alert ? 700 : 500,
});

const subscriptionOverviewCardStyles = (hasError: boolean): React.CSSProperties => ({
  padding: '24px',
  border: hasError ? '1px solid rgba(255, 71, 87, 0.25)' : '1px solid var(--border-subtle)',
  boxShadow: hasError ? '0 10px 40px rgba(255, 71, 87, 0.05)' : 'none',
});

const subGridWrapperStyles: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '24px',
  marginTop: '8px',
};

const subDetailCellStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const subLabelStyles: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
  marginBottom: '8px',
};

const subMainValueStyles: React.CSSProperties = {
  fontSize: '1.2rem',
  fontWeight: 800,
  color: '#fff',
  letterSpacing: '-0.01em',
};

const cardIconIndicatorStyles = (brand: string): React.CSSProperties => {
  const isVisa = brand.toLowerCase() === 'visa';
  return {
    width: '32px',
    height: '20px',
    background: isVisa ? '#1a1f71' : '#eb001b',
    borderRadius: '3px',
    display: 'inline-block',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    position: 'relative',
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
  };
};
