import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import type { Invoice } from '../context/BillingContext';

export const InvoiceCenter: React.FC = () => {
  const { currentRole, invoices, overrideInvoiceStatus, currentUser } = useBilling();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const isRestricted = currentRole === 'app_member';
  const isAdmin = currentRole === 'super_admin' || currentRole === 'billing_admin';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="glass-panel" style={containerStyles}>
      <div style={headerStyles}>
        <div>
          <h3 style={titleStyles}>Invoice History</h3>
          <p style={subTitleStyles}>Review past payments, invoice details, and voided receipts.</p>
        </div>
      </div>

      {/* Role Restriction Check */}
      {isRestricted ? (
        <div style={restrictedContainerStyles}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)" strokeWidth="2.2" style={{ marginBottom: '12px' }}>
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <strong style={{ fontSize: '0.9rem', color: '#fff' }}>Access Restricted</strong>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '6px', maxWidth: '380px' }}>
            Only organization Billing Admins or Owners can view financial history or audit trails. Please contact Sarah Jenkins for assistance.
          </p>
        </div>
      ) : (
        <div style={tableContainerStyles}>
          <table style={tableStyles}>
            <thead>
              <tr style={tableHeaderRowStyles}>
                <th style={tableHeaderStyles}>Invoice ID</th>
                <th style={tableHeaderStyles}>Date</th>
                <th style={tableHeaderStyles}>Tier</th>
                <th style={tableHeaderStyles}>Recurrence</th>
                <th style={tableHeaderStyles}>Amount</th>
                <th style={tableHeaderStyles}>Status</th>
                <th style={tableHeaderStyles}><span style={{ display: 'block', textAlign: 'center' }}>Details</span></th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} style={emptyTableStyles}>No invoices registered.</td>
                </tr>
              ) : (
                invoices.map(inv => (
                  <tr key={inv.id} style={tableRowStyles}>
                    <td style={{ ...tableCellStyles, fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{inv.id}</td>
                    <td style={tableCellStyles}>{inv.date}</td>
                    <td style={{ ...tableCellStyles, fontWeight: 600 }}>{inv.planName}</td>
                    <td style={{ ...tableCellStyles, textTransform: 'capitalize' }}>{inv.billingCycle}</td>
                    <td style={{ ...tableCellStyles, fontWeight: 700 }}>${inv.amount.toFixed(2)}</td>
                    <td style={tableCellStyles}>
                      <span className={`badge badge-${
                        inv.status === 'paid' ? 'active' : 
                        inv.status === 'refunded' ? 'pending' : 
                        inv.status === 'overdue' ? 'danger' : 'info'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ ...tableCellStyles, textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                        <button 
                          onClick={() => setSelectedInvoice(inv)}
                          className="btn"
                          style={actionBtnStyles}
                        >
                          View Receipt
                        </button>
                        {isAdmin && inv.status === 'paid' && (
                          <button 
                            onClick={() => overrideInvoiceStatus(inv.id, 'refunded')}
                            className="btn"
                            style={adminRefundBtnStyles}
                            title="Issue Stripe Refund"
                          >
                            Refund
                          </button>
                        )}
                        {isAdmin && inv.status === 'overdue' && (
                          <button 
                            onClick={() => overrideInvoiceStatus(inv.id, 'void')}
                            className="btn"
                            style={adminVoidBtnStyles}
                            title="Void Invoice"
                          >
                            Void
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* DETAILED RECEIPT / PRINTABLE INVOICE MODAL */}
      {selectedInvoice && (
        <div className="modal-overlay select-modal-overlay">
          <div className="glass-panel printable-receipt-card" style={invoiceModalStyles}>
            
            {/* Modal Actions */}
            <div style={modalHeaderBtnRowStyles} className="no-print">
              <button onClick={handlePrint} className="btn btn-primary" style={modalPrintBtnStyles}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5">
                  <polyline points="6 9 6 2 18 2 18 9"/>
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                  <rect x="6" y="14" width="12" height="8"/>
                </svg>
                Print Invoice
              </button>
              <button onClick={() => setSelectedInvoice(null)} style={modalCloseBtnStyles}>×</button>
            </div>

            {/* Invoice Corporate Layout */}
            <div style={invoiceSheetStyles} className="invoice-print-sheet">
              <div style={invoiceSheetHeaderStyles}>
                <div>
                  <h2 style={corpLogoStyles}>AuraBilling Inc.</h2>
                  <p style={corpSubTextStyles}>100 Pine Street, Floor 14<br/>San Francisco, CA 94111<br/>support@aurabilling.com</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h3 style={invoiceTagTitleStyles}>INVOICE</h3>
                  <p style={invoiceTagSubStyles}>
                    Invoice Number: <strong style={{ color: '#00f2fe' }} className="print-color-black">{selectedInvoice.id}</strong><br/>
                    Date: {selectedInvoice.date}<br/>
                    Status: <strong style={{ textTransform: 'uppercase' }}>{selectedInvoice.status}</strong>
                  </p>
                </div>
              </div>

              <div style={dividerStyles}/>

              {/* Billed To / From */}
              <div style={billingPartyGridStyles}>
                <div>
                  <span style={partyLabelStyles}>BILLED TO:</span>
                  <strong style={partyNameStyles}>{currentUser.organization}</strong>
                  <p style={partySubStyles}>
                    Attn: {currentUser.name}<br/>
                    {currentUser.email}<br/>
                    San Francisco, California
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={partyLabelStyles}>PAYMENT METHOD:</span>
                  <strong style={partyNameStyles}>Visa ending in •••• 4242</strong>
                  <p style={partySubStyles}>
                    Authorized via Secure Stripe Web Gateway<br/>
                    Transaction Ref: txn_8832a81c
                  </p>
                </div>
              </div>

              {/* Itemized Table */}
              <table style={itemTableStyles}>
                <thead>
                  <tr style={itemTableHeaderRowStyles}>
                    <th style={itemTableHeaderCellStyles}>Description</th>
                    <th style={{ ...itemTableHeaderCellStyles, textAlign: 'center' }}>Billing Cycle</th>
                    <th style={{ ...itemTableHeaderCellStyles, textAlign: 'right' }}>Rate</th>
                    <th style={{ ...itemTableHeaderCellStyles, textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={itemTableCellStyles}>
                      <strong>SaaS Subscription Tiers - {selectedInvoice.planName}</strong><br/>
                      <small style={{ color: 'var(--text-muted)' }} className="print-color-grey">Cloud node seat licensing and API quota allocation.</small>
                    </td>
                    <td style={{ ...itemTableCellStyles, textAlign: 'center', textTransform: 'capitalize' }}>{selectedInvoice.billingCycle}</td>
                    <td style={{ ...itemTableCellStyles, textAlign: 'right' }}>${selectedInvoice.amount.toFixed(2)}</td>
                    <td style={{ ...itemTableCellStyles, textAlign: 'right', fontWeight: 600 }}>${selectedInvoice.amount.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              {/* Calculation Summary */}
              <div style={calcWrapperStyles}>
                <div style={calcColumnStyles}>
                  <div style={calcRowStyles}>
                    <span style={calcLabelStyles}>Subtotal:</span>
                    <span style={calcValStyles}>${selectedInvoice.amount.toFixed(2)}</span>
                  </div>
                  <div style={calcRowStyles}>
                    <span style={calcLabelStyles}>Estimated Taxes (0%):</span>
                    <span style={calcValStyles}>$0.00</span>
                  </div>
                  <div style={dividerStyles}/>
                  <div style={totalCalcRowStyles}>
                    <span>Total Due:</span>
                    <span>${selectedInvoice.amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Footer Stamp */}
              <div style={sheetFooterStyles}>
                <p>Thank you for your business! All payments processed via Stripe sandbox integrations.</p>
                <small style={{ color: 'var(--text-muted)' }}>Generated dynamically under authenticated workspace token.</small>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Global CSS overrides for clean window print */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .select-modal-overlay, .select-modal-overlay * {
            visibility: visible;
          }
          .select-modal-overlay {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            background: #fff !important;
            padding: 0;
            margin: 0;
          }
          .printable-receipt-card {
            background: #fff !important;
            border: none !important;
            box-shadow: none !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .invoice-print-sheet {
            color: #000 !important;
            background: #fff !important;
          }
          .invoice-print-sheet h2, .invoice-print-sheet h3, .invoice-print-sheet h4, .invoice-print-sheet strong {
            color: #000 !important;
          }
          .invoice-print-sheet p, .invoice-print-sheet span, .invoice-print-sheet td, .invoice-print-sheet th {
            color: #333 !important;
          }
          .invoice-print-sheet line, .invoice-print-sheet hr, .invoice-print-sheet div {
            border-color: #ccc !important;
          }
          .print-color-black {
            color: #000 !important;
          }
          .print-color-grey {
            color: #666 !important;
          }
          .item-table-print-border th {
            border-bottom: 2px solid #000 !important;
          }
          .item-table-print-border td {
            border-bottom: 1px solid #ddd !important;
          }
        }
      `}</style>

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

const restrictedContainerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '48px 24px',
  justifyContent: 'center',
};

const tableContainerStyles: React.CSSProperties = {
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
  fontSize: '0.72rem',
  fontWeight: 700,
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

const actionBtnStyles: React.CSSProperties = {
  padding: '4px 10px',
  fontSize: '0.7rem',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'var(--text-primary)',
  borderRadius: '4px',
  cursor: 'pointer',
};

const adminRefundBtnStyles: React.CSSProperties = {
  padding: '4px 10px',
  fontSize: '0.7rem',
  background: 'rgba(255, 71, 87, 0.08)',
  border: '1px solid rgba(255, 71, 87, 0.25)',
  color: 'var(--accent-red)',
  borderRadius: '4px',
  cursor: 'pointer',
};

const adminVoidBtnStyles: React.CSSProperties = {
  padding: '4px 10px',
  fontSize: '0.7rem',
  background: 'rgba(255, 192, 72, 0.08)',
  border: '1px solid rgba(255, 192, 72, 0.25)',
  color: 'var(--accent-yellow)',
  borderRadius: '4px',
  cursor: 'pointer',
};

// Modal specific printable details
const invoiceModalStyles: React.CSSProperties = {
  maxWidth: '720px',
  width: '100%',
  padding: '28px',
  borderRadius: 'var(--radius-md)',
  background: '#11131c',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
};

const modalHeaderBtnRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
};

const modalPrintBtnStyles: React.CSSProperties = {
  fontSize: '0.78rem',
  padding: '6px 14px',
};

const modalCloseBtnStyles: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'var(--text-muted)',
  fontSize: '1.8rem',
  cursor: 'pointer',
};

const invoiceSheetStyles: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.01)',
  border: '1px solid rgba(255, 255, 255, 0.03)',
  borderRadius: '8px',
  padding: '32px',
};

const invoiceSheetHeaderStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
};

const corpLogoStyles: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 800,
  background: 'linear-gradient(135deg, #fff 50%, var(--accent-cyan) 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const corpSubTextStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.4,
  marginTop: '6px',
};

const invoiceTagTitleStyles: React.CSSProperties = {
  fontSize: '1.3rem',
  fontWeight: 800,
  letterSpacing: '0.05em',
  color: '#fff',
};

const invoiceTagSubStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.5,
  marginTop: '6px',
};

const dividerStyles: React.CSSProperties = {
  height: '1px',
  background: 'rgba(255,255,255,0.06)',
  margin: '20px 0',
};

const billingPartyGridStyles: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '24px',
};

const partyLabelStyles: React.CSSProperties = {
  display: 'block',
  fontSize: '0.62rem',
  fontWeight: 700,
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
  marginBottom: '6px',
};

const partyNameStyles: React.CSSProperties = {
  fontSize: '0.85rem',
  color: '#fff',
  fontWeight: 700,
};

const partySubStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--text-secondary)',
  lineHeight: 1.4,
  marginTop: '4px',
};

// Itemised lists
const itemTableStyles: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '28px',
};

const itemTableHeaderRowStyles: React.CSSProperties = {
  borderBottom: '2px solid rgba(255,255,255,0.08)',
};

const itemTableHeaderCellStyles: React.CSSProperties = {
  padding: '8px 4px',
  fontSize: '0.68rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  letterSpacing: '0.05em',
};

const itemTableCellStyles: React.CSSProperties = {
  padding: '14px 4px',
  fontSize: '0.78rem',
  color: 'var(--text-primary)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
};

const calcWrapperStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: '20px',
};

const calcColumnStyles: React.CSSProperties = {
  width: '240px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const calcRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.75rem',
};

const calcLabelStyles: React.CSSProperties = {
  color: 'var(--text-secondary)',
};

const calcValStyles: React.CSSProperties = {
  fontWeight: 600,
  color: '#fff',
};

const totalCalcRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.9rem',
  fontWeight: 700,
  color: 'var(--accent-cyan)',
};

const sheetFooterStyles: React.CSSProperties = {
  textAlign: 'center',
  marginTop: '36px',
  fontSize: '0.65rem',
  color: 'var(--text-muted)',
  lineHeight: '1.4',
};
