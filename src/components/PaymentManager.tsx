import React, { useState } from 'react';
import { useBilling } from '../context/BillingContext';
import type { BillingPlan } from '../context/BillingContext';

interface PaymentManagerProps {
  plan: BillingPlan;
  cycle: 'monthly' | 'yearly';
  onClose: () => void;
}

export const PaymentManager: React.FC<PaymentManagerProps> = ({ plan, cycle, onClose }) => {
  const { addPaymentMethod, changeSubscriptionPlan } = useBilling();
  
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expDate, setExpDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const price = cycle === 'monthly' ? plan.priceMonthly : plan.priceYearly * 12;
  const tax = price * 0.08; // 8% simulated tax
  const total = price + tax;

  // Format Card Number (4-digit spacing)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    
    // Add spaces
    const formatted = value.match(/.{1,4}/g)?.join(' ') || '';
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);

    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setExpDate(value);
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCvv(value);
  };

  // Detect card brand
  const getCardBrand = () => {
    const cleanNum = cardNumber.replace(/\s/g, '');
    if (cleanNum.startsWith('4')) return 'visa';
    if (cleanNum.startsWith('5')) return 'mastercard';
    return 'generic';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.length < 19 || expDate.length < 5 || cvv.length < 3 || !cardName) {
      alert('Please fill out all payment card details correctly.');
      return;
    }

    setIsSubmitting(true);

    // Simulate network delay
    setTimeout(() => {
      const cleanNum = cardNumber.replace(/\s/g, '');
      const [month, year] = expDate.split('/');

      // Add to our context payment methods
      addPaymentMethod({
        brand: getCardBrand(),
        last4: cleanNum.slice(-4),
        expMonth: month,
        expYear: '20' + year,
        cardholderName: cardName
      });

      // Complete subscription change
      changeSubscriptionPlan(plan.id, cycle);
      
      setIsSubmitting(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel" style={checkoutContainerStyles}>
        {/* Close Button */}
        <button onClick={onClose} style={closeBtnStyles} aria-label="Close checkout modal">×</button>

        <div style={gridWrapperStyles}>
          {/* Left: Summary */}
          <div style={summaryPanelStyles}>
            <h3 style={summaryTitleStyles}>Checkout Order Summary</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Linked via secure dynamic Stripe API</p>

            <div style={summaryDetailsStyles}>
              <div style={summaryRowStyles}>
                <span style={summaryLabelStyles}>{plan.name} Tier</span>
                <span style={summaryValStyles}>
                  ${price.toFixed(2)} <small style={{ color: 'var(--text-muted)' }}>/{cycle === 'monthly' ? 'mo' : 'yr'}</small>
                </span>
              </div>
              <div style={summaryRowStyles}>
                <span style={summaryLabelStyles}>Simulated Taxes (8%)</span>
                <span style={summaryValStyles}>${tax.toFixed(2)}</span>
              </div>
              <div style={dividerStyles}/>
              <div style={totalRowStyles}>
                <span>Order Total</span>
                <span style={totalAmountStyles}>${total.toFixed(2)}</span>
              </div>
            </div>

            <div style={securityBadgeStyles}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="2.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <span style={securityBadgeTextStyles}>Mock Encrypted AES-256 Stripe Web Tunnel Active</span>
            </div>
          </div>

          {/* Right: Payment Card Form */}
          <div style={cardFormPanelStyles}>
            <h3 style={{ ...summaryTitleStyles, marginBottom: '20px' }}>Secure Payment Details</h3>

            {/* Interactive 3D Credit Card Visualizer */}
            <div style={cardPerspectiveContainerStyles}>
              <div style={cardFlipWrapperStyles(isFlipped)}>
                
                {/* CARD FRONT */}
                <div style={cardFrontStyles(getCardBrand())}>
                  <div style={cardHeaderRowStyles}>
                    {/* Metallic Chip */}
                    <div style={cardChipStyles}/>
                    
                    {/* Card Logo */}
                    <div style={brandLogoStyles(getCardBrand())}>
                      {getCardBrand().toUpperCase()}
                    </div>
                  </div>

                  <div style={cardNumberDisplayStyles}>
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>

                  <div style={cardFooterRowStyles}>
                    <div style={cardFooterBlockStyles}>
                      <span style={cardFooterLabelStyles}>Cardholder</span>
                      <span style={cardFooterValueStyles}>{cardName.toUpperCase() || 'YOUR FULL NAME'}</span>
                    </div>
                    <div style={cardFooterBlockStyles}>
                      <span style={cardFooterLabelStyles}>Expires</span>
                      <span style={cardFooterValueStyles}>{expDate || 'MM/YY'}</span>
                    </div>
                  </div>
                </div>

                {/* CARD BACK */}
                <div style={cardBackStyles}>
                  <div style={cardBlackStripStyles}/>
                  <div style={cardBackSignRowStyles}>
                    <div style={cardSignatureStyles}>
                      <span style={signaturePatternStyles}/>
                    </div>
                    <div style={cardCvvDisplayStyles}>{cvv || '•••'}</div>
                  </div>
                  <div style={cardBackMsgStyles}>
                    This mock card remains the secure property of AuraBilling Webhook Simulator. Do not enter real credit card numbers in local simulations.
                  </div>
                </div>

              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSubmit} style={formContainerStyles}>
              <div className="form-group">
                <label className="form-label" htmlFor="cardholder-name">Cardholder Name</label>
                <input 
                  id="cardholder-name"
                  type="text" 
                  className="form-input" 
                  placeholder="Sarah Jenkins" 
                  value={cardName}
                  onChange={e => setCardName(e.target.value)}
                  disabled={isSubmitting}
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="card-number">Card Number</label>
                <input 
                  id="card-number"
                  type="text" 
                  className="form-input" 
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  disabled={isSubmitting}
                  required 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="expiry-date">Expiration</label>
                  <input 
                    id="expiry-date"
                    type="text" 
                    className="form-input" 
                    placeholder="MM/YY" 
                    value={expDate}
                    onChange={handleExpiryChange}
                    disabled={isSubmitting}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="cvv-number">CVV Code</label>
                  <input 
                    id="cvv-number"
                    type="password" 
                    className="form-input" 
                    placeholder="•••" 
                    value={cvv}
                    onChange={handleCvvChange}
                    onFocus={() => setIsFlipped(true)}
                    onBlur={() => setIsFlipped(false)}
                    disabled={isSubmitting}
                    required 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={submitBtnStyles}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <svg className="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ animation: 'spin 1s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" stroke="rgba(0,0,0,0.1)"/>
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="#000"/>
                    </svg>
                    Authorizing Stripe Charge...
                  </span>
                ) : (
                  `Pay $${total.toFixed(2)} & Subscribe`
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Spinner animation keyframe style injected globally */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// Styles
const checkoutContainerStyles: React.CSSProperties = {
  maxWidth: '920px',
  width: '100%',
  padding: '0',
  borderRadius: 'var(--radius-lg)',
  overflow: 'hidden',
  position: 'relative',
  border: '1px solid rgba(255, 255, 255, 0.08)',
};

const closeBtnStyles: React.CSSProperties = {
  position: 'absolute',
  top: '20px',
  right: '24px',
  background: 'transparent',
  border: 'none',
  color: 'var(--text-muted)',
  fontSize: '1.8rem',
  cursor: 'pointer',
  zIndex: 100,
  transition: 'color 0.2s ease',
};

const gridWrapperStyles: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr',
};

// media query alternative in react style inject
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    @media (min-width: 768px) {
      .checkout-grid {
        grid-template-columns: 1.1fr 1.3fr !important;
      }
    }
  `;
  document.head.appendChild(style);
}
// Apply classname via code
const summaryPanelStyles: React.CSSProperties = {
  background: 'rgba(5, 6, 9, 0.65)',
  borderRight: '1px solid rgba(255, 255, 255, 0.06)',
  padding: '40px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
};

// To apply, we will map class and style
// Let's use standard grid layouts
const summaryTitleStyles: React.CSSProperties = {
  fontSize: '1.1rem',
  fontWeight: 700,
  color: '#fff',
  letterSpacing: '-0.01em',
};

const summaryDetailsStyles: React.CSSProperties = {
  marginTop: '32px',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
};

const summaryRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  fontSize: '0.82rem',
};

const summaryLabelStyles: React.CSSProperties = {
  color: 'var(--text-secondary)',
};

const summaryValStyles: React.CSSProperties = {
  fontWeight: 600,
  color: '#fff',
};

const dividerStyles: React.CSSProperties = {
  height: '1px',
  background: 'rgba(255, 255, 255, 0.08)',
  margin: '8px 0',
};

const totalRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  fontSize: '1.05rem',
  fontWeight: 700,
  color: '#fff',
};

const totalAmountStyles: React.CSSProperties = {
  fontSize: '1.7rem',
  fontWeight: 800,
  color: 'var(--accent-cyan)',
  textShadow: '0 0 15px rgba(0, 242, 254, 0.15)',
};

const securityBadgeStyles: React.CSSProperties = {
  marginTop: '40px',
  display: 'flex',
  gap: '10px',
  alignItems: 'center',
  background: 'rgba(0, 245, 160, 0.04)',
  border: '1px solid rgba(0, 245, 160, 0.1)',
  borderRadius: '8px',
  padding: '12px',
};

const securityBadgeTextStyles: React.CSSProperties = {
  fontSize: '0.7rem',
  color: 'var(--accent-green)',
  fontWeight: 600,
  lineHeight: 1.3,
};

const cardFormPanelStyles: React.CSSProperties = {
  padding: '40px',
};

const cardPerspectiveContainerStyles: React.CSSProperties = {
  perspective: '1000px',
  width: '100%',
  height: '190px',
  marginBottom: '28px',
};

const cardFlipWrapperStyles = (isFlipped: boolean): React.CSSProperties => ({
  position: 'relative',
  width: '100%',
  height: '100%',
  transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
  transformStyle: 'preserve-3d',
  transform: isFlipped ? 'rotateY(180deg)' : 'none',
});

const cardBaseStyles: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  borderRadius: '16px',
  padding: '24px',
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  boxShadow: '0 15px 35px rgba(0,0,0,0.5)',
};

const cardFrontStyles = (brand: string): React.CSSProperties => {
  let bg = 'linear-gradient(135deg, #2c3e50 0%, #000000 100%)'; // default steel

  if (brand === 'visa') {
    bg = 'linear-gradient(135deg, #110038 0%, #3e1b7a 50%, #150033 100%)';
  } else if (brand === 'mastercard') {
    bg = 'linear-gradient(135deg, #510a0a 0%, #c43a3a 50%, #420404 100%)';
  }

  return {
    ...cardBaseStyles,
    background: bg,
    border: '1px solid rgba(255,255,255,0.1)',
    zIndex: 2,
    transform: 'rotateY(0deg)',
  };
};

const cardBackStyles: React.CSSProperties = {
  ...cardBaseStyles,
  background: 'linear-gradient(135deg, #1c2833 0%, #090e14 100%)',
  border: '1px solid rgba(255,255,255,0.1)',
  padding: '24px 0',
  justifyContent: 'flex-start',
  gap: '16px',
  transform: 'rotateY(180deg)',
};

const cardHeaderRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const cardChipStyles: React.CSSProperties = {
  width: '40px',
  height: '30px',
  background: 'linear-gradient(135deg, #e6b0aa 0%, #f4d03f 100%)',
  borderRadius: '6px',
  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)',
};

const brandLogoStyles = (brand: string): React.CSSProperties => {
  let color = '#fff';
  if (brand === 'visa') color = '#00f2fe';
  if (brand === 'mastercard') color = '#ffc048';
  
  return {
    fontSize: '0.9rem',
    fontWeight: 800,
    letterSpacing: '0.05em',
    color,
    fontStyle: 'italic',
  };
};

const cardNumberDisplayStyles: React.CSSProperties = {
  fontSize: '1.35rem',
  color: '#fff',
  fontFamily: 'monospace',
  letterSpacing: '0.08em',
  textAlign: 'center',
  margin: '12px 0',
  textShadow: '0 2px 4px rgba(0,0,0,0.5)',
};

const cardFooterRowStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
};

const cardFooterBlockStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const cardFooterLabelStyles: React.CSSProperties = {
  fontSize: '0.55rem',
  textTransform: 'uppercase',
  color: 'rgba(255, 255, 255, 0.4)',
  letterSpacing: '0.05em',
};

const cardFooterValueStyles: React.CSSProperties = {
  fontSize: '0.8rem',
  color: '#fff',
  fontWeight: 600,
  letterSpacing: '0.02em',
  marginTop: '2px',
  maxWidth: '180px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

// Card Back Specifics
const cardBlackStripStyles: React.CSSProperties = {
  width: '100%',
  height: '40px',
  background: '#000',
  marginTop: '10px',
};

const cardBackSignRowStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '0 24px',
  gap: '12px',
  width: '100%',
};

const cardSignatureStyles: React.CSSProperties = {
  flexGrow: 1,
  height: '34px',
  background: 'rgba(255, 255, 255, 0.1)',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  overflow: 'hidden',
  border: '1px solid rgba(255, 255, 255, 0.15)',
};

const signaturePatternStyles: React.CSSProperties = {
  width: '100%',
  height: '6px',
  background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.05), rgba(255,255,255,0.05) 5px, rgba(255,255,255,0.15) 5px, rgba(255,255,255,0.15) 10px)',
};

const cardCvvDisplayStyles: React.CSSProperties = {
  width: '50px',
  background: '#fff',
  color: '#000',
  fontFamily: 'monospace',
  fontSize: '0.95rem',
  fontWeight: 700,
  textAlign: 'center',
  padding: '6px 0',
  borderRadius: '4px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
};

const cardBackMsgStyles: React.CSSProperties = {
  fontSize: '0.52rem',
  color: 'rgba(255,255,255,0.25)',
  lineHeight: '1.3',
  padding: '0 24px',
  textAlign: 'center',
  marginTop: '8px',
};

const formContainerStyles: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const submitBtnStyles: React.CSSProperties = {
  width: '100%',
  padding: '14px',
  marginTop: '12px',
  borderRadius: '8px',
  fontSize: '0.95rem',
};

// Add standard class mapping to HTML grid wrapper
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .checkout-grid-container {
      display: grid;
      grid-template-columns: 1fr;
    }
    @media (min-width: 768px) {
      .checkout-grid-container {
        grid-template-columns: 1fr 1.15fr !important;
      }
    }
  `;
  document.head.appendChild(style);
}
