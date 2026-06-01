import React, { createContext, useContext, useState } from 'react';

// Types
export type UserRole = 'super_admin' | 'billing_admin' | 'app_user' | 'app_member';

export interface User {
  id: string;
  name: string;
  email: string;
  organization: string;
}

export interface UsageMetric {
  used: number;
  max: number;
}

export interface SubscriptionUsage {
  seats: UsageMetric;
  apiCalls: UsageMetric;
  storage: UsageMetric;
}

export interface Subscription {
  planId: string;
  status: 'active' | 'past_due' | 'unpaid' | 'canceled';
  billingCycle: 'monthly' | 'yearly';
  startDate: string;
  nextBillingDate: string;
  usage: SubscriptionUsage;
}

export interface BillingPlan {
  id: string;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  seatsLimit: number;
  apiCallsLimit: number;
  storageLimitGB: number;
  features: string[];
  popular?: boolean;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'open' | 'overdue' | 'void' | 'refunded';
  planName: string;
  billingCycle: 'monthly' | 'yearly';
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: 'charge' | 'refund';
  status: 'success' | 'failed' | 'refunded';
  invoiceId: string;
  cardLast4: string;
}

export interface PaymentMethod {
  id: string;
  brand: string;
  last4: string;
  expMonth: string;
  expYear: string;
  isDefault: boolean;
  cardholderName: string;
}

export interface BillingNotification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
}

interface BillingContextProps {
  currentRole: UserRole;
  currentUser: User;
  activeSubscription: Subscription;
  billingPlans: BillingPlan[];
  invoices: Invoice[];
  transactions: Transaction[];
  paymentMethods: PaymentMethod[];
  notifications: BillingNotification[];
  setCurrentRole: (role: UserRole) => void;
  changeSubscriptionPlan: (planId: string, cycle: 'monthly' | 'yearly') => void;
  simulateWebhookEvent: (eventType: 'payment_failed' | 'payment_success' | 'overlimit' | 'renewal') => void;
  addPaymentMethod: (card: Omit<PaymentMethod, 'id' | 'isDefault'>) => void;
  removePaymentMethod: (id: string) => void;
  setDefaultPaymentMethod: (id: string) => void;
  addBillingPlan: (plan: BillingPlan) => void;
  updateBillingPlan: (plan: BillingPlan) => void;
  overrideInvoiceStatus: (invoiceId: string, newStatus: Invoice['status']) => void;
  clearNotification: (id: string) => void;
  addSystemNotification: (type: BillingNotification['type'], title: string, message: string) => void;
}

const BillingContext = createContext<BillingContextProps | undefined>(undefined);

// Initial Static Data
const INITIAL_PLANS: BillingPlan[] = [
  {
    id: 'free',
    name: 'Free Starter',
    priceMonthly: 0,
    priceYearly: 0,
    seatsLimit: 3,
    apiCallsLimit: 5000,
    storageLimitGB: 2,
    features: ['Up to 3 team members', '5,000 monthly API calls', '2GB secure storage', 'Community support'],
  },
  {
    id: 'pro',
    name: 'Pro Builder',
    priceMonthly: 49,
    priceYearly: 39,
    seatsLimit: 15,
    apiCallsLimit: 100000,
    storageLimitGB: 50,
    features: ['Up to 15 team members', '100,000 monthly API calls', '50GB secure storage', 'Priority email support', 'API webhooks & Web UI', 'Custom integrations'],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise Scale',
    priceMonthly: 249,
    priceYearly: 199,
    seatsLimit: 100,
    apiCallsLimit: 5000000,
    storageLimitGB: 1000,
    features: ['Up to 100 team members', '5,000,000 monthly API calls', '1TB cloud storage', '24/7 phone & Slack support', 'SSO & Advanced Security', 'Custom SLA agreements'],
  }
];

export const BillingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setRoleState] = useState<UserRole>('app_user');
  
  const currentUser: User = {
    id: 'usr_98f12a3',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@acmelabs.com',
    organization: 'Acme Laboratories Inc.',
  };

  const [billingPlans, setBillingPlans] = useState<BillingPlan[]>(INITIAL_PLANS);

  const [activeSubscription, setActiveSubscription] = useState<Subscription>({
    planId: 'pro',
    status: 'active',
    billingCycle: 'monthly',
    startDate: '2026-04-15',
    nextBillingDate: '2026-06-15',
    usage: {
      seats: { used: 8, max: 15 },
      apiCalls: { used: 64230, max: 100000 },
      storage: { used: 34.2, max: 50 }
    }
  });

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: 'pm_1',
      brand: 'visa',
      last4: '4242',
      expMonth: '12',
      expYear: '2029',
      isDefault: true,
      cardholderName: 'Sarah Jenkins'
    },
    {
      id: 'pm_2',
      brand: 'mastercard',
      last4: '8841',
      expMonth: '08',
      expYear: '2028',
      isDefault: false,
      cardholderName: 'Sarah Jenkins'
    }
  ]);

  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: 'inv_1092',
      date: '2026-05-15',
      amount: 49.00,
      status: 'paid',
      planName: 'Pro Builder',
      billingCycle: 'monthly'
    },
    {
      id: 'inv_1091',
      date: '2026-04-15',
      amount: 49.00,
      status: 'paid',
      planName: 'Pro Builder',
      billingCycle: 'monthly'
    }
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'txn_99012',
      date: '2026-05-15',
      amount: 49.00,
      type: 'charge',
      status: 'success',
      invoiceId: 'inv_1092',
      cardLast4: '4242'
    },
    {
      id: 'txn_99011',
      date: '2026-04-15',
      amount: 49.00,
      type: 'charge',
      status: 'success',
      invoiceId: 'inv_1091',
      cardLast4: '4242'
    }
  ]);

  const [notifications, setNotifications] = useState<BillingNotification[]>([]);

  // Helpers
  const addSystemNotification = (type: BillingNotification['type'], title: string, message: string) => {
    const newNotif: BillingNotification = {
      id: Math.random().toString(36).substring(7),
      type,
      title,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 10)); // Keep last 10 notifications
  };

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const setCurrentRole = (role: UserRole) => {
    setRoleState(role);
    addSystemNotification('info', 'Role Switched', `Switched context to ${role.toUpperCase().replace('_', ' ')}.`);
  };

  const addPaymentMethod = (card: Omit<PaymentMethod, 'id' | 'isDefault'>) => {
    const newPm: PaymentMethod = {
      ...card,
      id: 'pm_' + Math.random().toString(36).substring(7),
      isDefault: paymentMethods.length === 0
    };
    setPaymentMethods(prev => [...prev, newPm]);
    addSystemNotification('success', 'Payment Method Added', `Card ending in •••• ${card.last4} was linked.`);
  };

  const removePaymentMethod = (id: string) => {
    const toRemove = paymentMethods.find(p => p.id === id);
    if (!toRemove) return;
    setPaymentMethods(prev => prev.filter(p => p.id !== id));
    addSystemNotification('warning', 'Payment Method Deleted', `Card ending in •••• ${toRemove.last4} was removed.`);
  };

  const setDefaultPaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.map(p => ({
      ...p,
      isDefault: p.id === id
    })));
    const target = paymentMethods.find(p => p.id === id);
    addSystemNotification('info', 'Payment Method Changed', `Default card set to •••• ${target?.last4}.`);
  };

  const changeSubscriptionPlan = (planId: string, cycle: 'monthly' | 'yearly') => {
    const targetPlan = billingPlans.find(p => p.id === planId);
    if (!targetPlan) return;

    const oldPlanId = activeSubscription.planId;
    const price = cycle === 'monthly' ? targetPlan.priceMonthly : targetPlan.priceYearly * 12;

    setActiveSubscription(prev => {
      // Scale usage limits based on new plan limits
      return {
        ...prev,
        planId,
        billingCycle: cycle,
        status: price === 0 ? 'active' : prev.status, // Free plan is always active immediately
        usage: {
          ...prev.usage,
          seats: { ...prev.usage.seats, max: targetPlan.seatsLimit },
          apiCalls: { ...prev.usage.apiCalls, max: targetPlan.apiCallsLimit },
          storage: { ...prev.usage.storage, max: targetPlan.storageLimitGB }
        }
      };
    });

    if (price > 0 && oldPlanId !== planId) {
      // Generate a mock invoice for upgrade
      const newInvoiceId = 'inv_' + Math.floor(1000 + Math.random() * 9000);
      const newInv: Invoice = {
        id: newInvoiceId,
        date: new Date().toISOString().split('T')[0],
        amount: price,
        status: 'paid',
        planName: targetPlan.name,
        billingCycle: cycle
      };

      setInvoices(prev => [newInv, ...prev]);

      const defaultCard = paymentMethods.find(p => p.isDefault) || paymentMethods[0];
      const newTxn: Transaction = {
        id: 'txn_' + Math.floor(90000 + Math.random() * 9000),
        date: new Date().toISOString().split('T')[0],
        amount: price,
        type: 'charge',
        status: 'success',
        invoiceId: newInvoiceId,
        cardLast4: defaultCard ? defaultCard.last4 : '4242'
      };
      setTransactions(prev => [newTxn, ...prev]);
    }

    addSystemNotification('success', 'Subscription Updated', `Switched to ${targetPlan.name} (${cycle} billing).`);
  };

  const addBillingPlan = (plan: BillingPlan) => {
    setBillingPlans(prev => [...prev, plan]);
    addSystemNotification('success', 'SaaS Tier Created', `Webhook: stripe.plan.created. New pricing tier ${plan.name} registered.`);
  };

  const updateBillingPlan = (plan: BillingPlan) => {
    setBillingPlans(prev => prev.map(p => p.id === plan.id ? plan : p));
    addSystemNotification('info', 'SaaS Tier Modified', `Webhook: stripe.plan.updated. Plan ${plan.name} pricing and thresholds modified.`);
  };

  const overrideInvoiceStatus = (invoiceId: string, newStatus: Invoice['status']) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id !== invoiceId) return inv;

      // Handle refunds or adjustments
      if (newStatus === 'refunded' && inv.status !== 'refunded') {
        const matchingTxn = transactions.find(t => t.invoiceId === invoiceId && t.type === 'charge');
        const defaultCard = paymentMethods.find(p => p.isDefault) || paymentMethods[0];

        const refundTxn: Transaction = {
          id: 'txn_' + Math.floor(90000 + Math.random() * 9000),
          date: new Date().toISOString().split('T')[0],
          amount: inv.amount,
          type: 'refund',
          status: 'success',
          invoiceId: invoiceId,
          cardLast4: matchingTxn ? matchingTxn.cardLast4 : (defaultCard?.last4 || '4242')
        };
        setTransactions(prev => [refundTxn, ...prev]);
        addSystemNotification('warning', 'Refund Processed', `Webhook: charge.refunded. Refund of $${inv.amount.toFixed(2)} issued.`);
      } else {
        addSystemNotification('info', 'Invoice Status Adjusted', `Invoice ${invoiceId} marked as ${newStatus.toUpperCase()}.`);
      }

      return { ...inv, status: newStatus };
    }));
  };

  // Webhook and State Simulator
  const simulateWebhookEvent = (eventType: 'payment_failed' | 'payment_success' | 'overlimit' | 'renewal') => {
    switch (eventType) {
      case 'payment_failed': {
        setActiveSubscription(prev => ({
          ...prev,
          status: 'past_due'
        }));
        
        const newInvoiceId = 'inv_' + Math.floor(1000 + Math.random() * 9000);
        const currentPlan = billingPlans.find(p => p.id === activeSubscription.planId) || billingPlans[1];
        const price = activeSubscription.billingCycle === 'monthly' ? currentPlan.priceMonthly : currentPlan.priceYearly * 12;

        const unpaidInvoice: Invoice = {
          id: newInvoiceId,
          date: new Date().toISOString().split('T')[0],
          amount: price,
          status: 'overdue',
          planName: currentPlan.name,
          billingCycle: activeSubscription.billingCycle
        };

        setInvoices(prev => [unpaidInvoice, ...prev]);

        const failedTxn: Transaction = {
          id: 'txn_' + Math.floor(90000 + Math.random() * 9000),
          date: new Date().toISOString().split('T')[0],
          amount: price,
          type: 'charge',
          status: 'failed',
          invoiceId: newInvoiceId,
          cardLast4: paymentMethods.find(p => p.isDefault)?.last4 || '4242'
        };
        setTransactions(prev => [failedTxn, ...prev]);

        addSystemNotification(
          'error',
          'Webhook: invoice.payment_failed',
          `Stripe payment attempt failed. Subscription marked as PAST DUE. Access restricted.`
        );
        break;
      }

      case 'payment_success': {
        setActiveSubscription(prev => ({
          ...prev,
          status: 'active'
        }));
        
        // Resolve any overdue/open invoices
        setInvoices(prev => prev.map(inv => inv.status === 'overdue' ? { ...inv, status: 'paid' } : inv));
        
        addSystemNotification(
          'success',
          'Webhook: invoice.payment_succeeded',
          `Stripe retry succeeded. Payment received. Subscription restored to ACTIVE.`
        );
        break;
      }

      case 'overlimit': {
        const currentPlan = billingPlans.find(p => p.id === activeSubscription.planId) || billingPlans[0];
        
        setActiveSubscription(prev => ({
          ...prev,
          usage: {
            ...prev.usage,
            seats: { used: currentPlan.seatsLimit + 2, max: currentPlan.seatsLimit }
          }
        }));

        addSystemNotification(
          'warning',
          'Webhook: quota.limit_exceeded',
          `Workspace seat count (${currentPlan.seatsLimit + 2}) exceeds allowance for current plan (${currentPlan.seatsLimit} seats).`
        );
        break;
      }

      case 'renewal': {
        const currentPlan = billingPlans.find(p => p.id === activeSubscription.planId) || billingPlans[0];
        const price = activeSubscription.billingCycle === 'monthly' ? currentPlan.priceMonthly : currentPlan.priceYearly * 12;

        if (price === 0) {
          addSystemNotification('info', 'Renewal Processed', 'Free tier renewed. Date advanced.');
          setActiveSubscription(prev => {
            const today = new Date();
            const nextMonth = new Date(today.setMonth(today.getMonth() + 1));
            return {
              ...prev,
              nextBillingDate: nextMonth.toISOString().split('T')[0]
            };
          });
          return;
        }

        const newInvoiceId = 'inv_' + Math.floor(1000 + Math.random() * 9000);
        const newInvoice: Invoice = {
          id: newInvoiceId,
          date: new Date().toISOString().split('T')[0],
          amount: price,
          status: 'paid',
          planName: currentPlan.name,
          billingCycle: activeSubscription.billingCycle
        };

        setInvoices(prev => [newInvoice, ...prev]);

        const defaultCard = paymentMethods.find(p => p.isDefault) || paymentMethods[0];
        const newTxn: Transaction = {
          id: 'txn_' + Math.floor(90000 + Math.random() * 9000),
          date: new Date().toISOString().split('T')[0],
          amount: price,
          type: 'charge',
          status: 'success',
          invoiceId: newInvoiceId,
          cardLast4: defaultCard ? defaultCard.last4 : '4242'
        };
        setTransactions(prev => [newTxn, ...prev]);

        setActiveSubscription(prev => {
          const nextDate = new Date(prev.nextBillingDate);
          nextDate.setMonth(nextDate.getMonth() + (prev.billingCycle === 'monthly' ? 1 : 12));
          return {
            ...prev,
            status: 'active',
            nextBillingDate: nextDate.toISOString().split('T')[0],
            usage: {
              ...prev.usage,
              apiCalls: { used: Math.floor(Math.random() * 5000), max: prev.usage.apiCalls.max }
            }
          };
        });

        addSystemNotification(
          'success',
          'Webhook: customer.subscription.renewed',
          `Subscription successfully renewed. New cycle invoice ${newInvoiceId} generated.`
        );
        break;
      }
    }
  };

  return (
    <BillingContext.Provider value={{
      currentRole,
      currentUser,
      activeSubscription,
      billingPlans,
      invoices,
      transactions,
      paymentMethods,
      notifications,
      setCurrentRole,
      changeSubscriptionPlan,
      simulateWebhookEvent,
      addPaymentMethod,
      removePaymentMethod,
      setDefaultPaymentMethod,
      addBillingPlan,
      updateBillingPlan,
      overrideInvoiceStatus,
      clearNotification,
      addSystemNotification
    }}>
      {children}
    </BillingContext.Provider>
  );
};

export const useBilling = () => {
  const context = useContext(BillingContext);
  if (context === undefined) {
    throw new Error('useBilling must be used within a BillingProvider');
  }
  return context;
};
