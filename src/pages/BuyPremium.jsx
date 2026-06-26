import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import GlassCard from '@/components/ui/GlassCard';
import CoinsRewardWidget from '@/features/coins/CoinsRewardWidget';
import api from '../services/api';
import { 
  Crown, Check, ShieldCheck, CreditCard, Sparkles, 
  ChevronRight, Loader2, Phone, X, Award, Zap, HardDrive, Tv, Play, Coins
} from 'lucide-react';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// Default plans array for initial state fallback
const DEFAULT_PLANS = [
  {
    id: 'weekly',
    name: '7 Days Premium',
    badge: 'Best for Trial',
    origPrice: 149,
    price: 49,
    features: [
      'Early access To TeraBox Viral Products',
      '1 Million+ Viral Content',
      'Ad-Free Experience',
      'HD Quality Playback',
      'Fast Download Speeds',
      'Bookmark Videos (100 Max)'
    ],
    popular: false,
    color: 'border-[#2d3139] bg-[#16181d]/80',
    btnColor: 'bg-[#7c3aed] hover:bg-[#6d28d9] text-white',
    btnText: 'Pay with UPI'
  },
  {
    id: 'pro',
    name: '30 Days Premium',
    badge: 'Most Popular',
    origPrice: 249,
    price: 99,
    features: [
      'Everything In Weekly Plan',
      'Early Access To Exclusive Viral Contents',
      '1 Million+ Viral Content',
      'Ad-Free Experience',
      'Unlimited Bookmarks',
      'Early Access To New Features'
    ],
    popular: true,
    color: 'border-[#fbbf24] bg-[#1a150b]/90 ring-1 ring-[#fbbf24]/50 shadow-xl shadow-amber-500/5',
    btnColor: 'bg-[#f97316] hover:bg-[#ea580c] text-white font-extrabold',
    btnText: 'Pay with UPI'
  },
  {
    id: 'lifetime',
    name: 'Lifetime Premium',
    badge: 'Best Value',
    origPrice: 999,
    price: 299,
    features: [
      'Everything in Monthly Plan',
      'Early Access To Exclusive Viral Contents',
      'Lifetime + Viral Content'
    ],
    popular: false,
    color: 'border-[#ec4899]/50 bg-[#1e131d]/80 ring-1 ring-[#ec4899]/30',
    btnColor: 'bg-[#ec4899] hover:bg-[#db2777] text-white',
    btnText: 'Pay with UPI'
  }
];

const getPlanStyles = (planId, popular) => {
  switch (planId) {
    case 'weekly':
      return {
        cardClass: 'border-slate-800 bg-[#0f1219]/90 hover:border-indigo-500/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] animate-neon-indigo bg-cyber-grid',
        badgeClass: 'bg-zinc-800 text-white border-zinc-700',
        btnClass: 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.4)] text-white font-extrabold active:scale-95'
      };
    case 'lifetime':
      return {
        cardClass: 'border-pink-500/25 bg-[#170e17]/95 hover:border-pink-500/50 hover:shadow-[0_0_40px_rgba(236,72,153,0.25)] animate-neon-pink ring-1 ring-pink-500/10 bg-cyber-grid',
        badgeClass: 'bg-pink-600 text-white border-pink-400',
        btnClass: 'bg-pink-600 hover:bg-pink-500 hover:shadow-[0_0_20px_rgba(236,72,153,0.4)] text-white font-extrabold active:scale-95'
      };
    case 'pro':
    default:
      return {
        cardClass: 'border-amber-500/30 bg-[#17130b]/95 hover:border-amber-400 hover:shadow-[0_0_40px_rgba(251,191,36,0.25)] animate-neon-amber ring-1 ring-amber-500/20 bg-cyber-grid',
        badgeClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-black border-amber-400 font-extrabold',
        btnClass: 'bg-amber-500 hover:bg-amber-400 hover:shadow-[0_0_20px_rgba(251,191,36,0.4)] text-black font-extrabold active:scale-95'
      };
  }
};

const BuyPremium = () => {
  const { user, updateProfileState } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // Dynamic Plans State
  const [plans, setPlans] = useState(DEFAULT_PLANS);
  const [plansLoading, setPlansLoading] = useState(true);

  // Pricing States
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [checkoutStep, setCheckoutStep] = useState('input'); // input -> processing -> success -> error
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Selection state for the bottom payment card
  const [selectedPlanId, setSelectedPlanId] = useState('pro');

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 22, seconds: 24 });

  const getDaysRemaining = () => {
    if (!user || !user.premiumPlan) return null;
    if (!user.premiumPlan.expiresAt) return 'Lifetime';
    
    const expiryDate = new Date(
      user.premiumPlan.expiresAt._seconds 
        ? user.premiumPlan.expiresAt._seconds * 1000 
        : user.premiumPlan.expiresAt
    );
    
    if (isNaN(expiryDate.getTime())) return 'Lifetime';
    if (expiryDate.getFullYear() > 2100) return 'Lifetime';
    
    const currentDate = new Date();
    const diffTime = expiryDate.getTime() - currentDate.getTime();
    if (diffTime <= 0) return 'Expired';
    
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} ${diffDays === 1 ? 'Day' : 'Days'} Remaining`;
  };

  const getExpiryDateStr = () => {
    if (!user || !user.premiumPlan) return '';
    if (!user.premiumPlan.expiresAt) return 'Never (Lifetime)';
    
    const expiryDate = new Date(
      user.premiumPlan.expiresAt._seconds 
        ? user.premiumPlan.expiresAt._seconds * 1000 
        : user.premiumPlan.expiresAt
    );
    if (isNaN(expiryDate.getTime()) || expiryDate.getFullYear() > 2100) return 'Never (Lifetime)';
    
    return expiryDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  useEffect(() => {
    // Preload Razorpay checkout script immediately on page mount
    loadRazorpayScript().catch((err) => {
      console.warn('[Razorpay Preload] Failed to preload Razorpay SDK:', err.message);
    });

    const fetchPlans = async () => {
      try {
        const res = await api.get('/users/plans');
        if (res.data.status === 'success' && res.data.data && res.data.data.length > 0) {
          setPlans(res.data.data);
        }
      } catch (err) {
        console.error('[BuyPremium] Error loading pricing plans:', err.message);
      } finally {
        setPlansLoading(false);
      }
    };
    fetchPlans();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 12, minutes: 22, seconds: 24 }; // reset
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (val) => String(val).padStart(2, '0');

  const handleOpenCheckout = async (planId, isPaypal = false) => {
    const targetPlan = plans.find(p => p.id === planId);
    if (!targetPlan) return;

    if (isPaypal) {
      setSelectedPlan({
        ...targetPlan,
        price: 5,
        name: `${targetPlan.name} (PayPal)`,
        currency: '$'
      });
      setCheckoutStep('input');
      setPhoneNumber('');
      setPaymentMethod('paypal');
      setIsModalOpen(true);
    } else {
      // Razorpay checkout integration
      setLoading(true);
      try {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
          toast.error('Failed to load Razorpay SDK. Please check your network connection.');
          setLoading(false);
          return;
        }

        const res = await api.post('/users/create-order', { planId });
        if (res.data.status === 'success') {
          const orderData = res.data.data;
          
          const options = {
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency || 'INR',
            name: 'TeraStream Premium',
            description: targetPlan.name,
            order_id: orderData.orderId,
            handler: async function (response) {
              setSelectedPlan(targetPlan);
              setIsModalOpen(true);
              setCheckoutStep('processing');
              setStatusMessage('Verifying payment details with server...');
              setLoading(true);
              
              try {
                const verifyRes = await api.post('/users/verify-payment', {
                  planId,
                  orderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                  signature: response.razorpay_signature
                });
                
                if (verifyRes.data.status === 'success') {
                  updateProfileState(verifyRes.data.data);
                  setCheckoutStep('success');
                } else {
                  setCheckoutStep('error');
                  setStatusMessage(verifyRes.data.message || 'Payment verification failed.');
                }
              } catch (err) {
                setCheckoutStep('error');
                setStatusMessage(err.response?.data?.message || 'Server error during payment verification.');
              } finally {
                setLoading(false);
              }
            },
            prefill: {
              name: user?.username || '',
              email: user?.email || '',
              contact: user?.phone || ''
            },
            theme: {
              color: '#fbbf24'
            },
            modal: {
              ondismiss: function() {
                console.log('Payment checkout closed by user.');
              }
            }
          };
          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          toast.error(res.data.message || 'Failed to create payment order.');
        }
      } catch (err) {
        console.error('[Checkout Error]', err);
        toast.error(err.response?.data?.message || 'Failed to initialize payment gateway.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSimulatePayment = async (e) => {
    e.preventDefault();
    if (paymentMethod !== 'paypal' && (!phoneNumber || phoneNumber.length < 10)) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setCheckoutStep('processing');
    setLoading(true);

    const priceText = selectedPlan.currency + selectedPlan.price;
    const steps = [
      'Connecting to secure gateway...',
      'Authorizing transaction credentials...',
      `Processing ${priceText} payment via ${paymentMethod.toUpperCase()}...`,
      'Updating your profile role to PREMIUM...'
    ];

    for (let i = 0; i < steps.length; i++) {
      setStatusMessage(steps[i]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    try {
      // If payment is USD, store Pro Plan or Lifetime Plan based on id
      const planName = selectedPlan.id === 'lifetime' ? 'Lifetime Plan' : selectedPlan.id === 'weekly' ? 'Weekly Plan' : 'Pro Plan';
      const pricePaid = selectedPlan.currency === '$' ? selectedPlan.price * 80 : selectedPlan.price; // conversion approximation for DB

      const res = await api.post('/users/upgrade-premium', {
        planName,
        pricePaid
      });

      if (res.data.status === 'success') {
        updateProfileState(res.data.data);
        setCheckoutStep('success');
      } else {
        setCheckoutStep('error');
        setStatusMessage(res.data.message || 'Payment simulated but profile upgrade failed.');
      }
    } catch (err) {
      setCheckoutStep('error');
      setStatusMessage(err.response?.data?.message || 'Server connection error during simulated checkout.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080a] text-white pb-20">
      {/* Outer wrapper max width matching screenshot */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-12 flex flex-col items-center gap-8 relative">
        
        {/* Glow overlay */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 filter blur-3xl rounded-full pointer-events-none"></div>

        {/* Crown Icon */}
        <div className="w-14 h-14 rounded-full bg-[#fbbf24]/10 border border-[#fbbf24]/20 flex items-center justify-center text-[#fbbf24] shadow-lg shadow-[#fbbf24]/5">
          <Crown className="w-7 h-7 fill-[#fbbf24]" />
        </div>

        {/* Header Titles */}
        <div className="text-center flex flex-col items-center gap-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-indigo-400 tracking-tight leading-tight">
            Premium Membership
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 font-medium tracking-wide">
            Unlimited streaming, faster downloads, and exclusive viral contents
          </p>
        </div>

        {/* Member count pill */}
        <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1b150b] border border-[#fbbf24]/30 text-[#fbbf24] text-[10px] font-extrabold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 fill-[#fbbf24]" />
          <span>2,000+ Premium Members</span>
        </div>

        {/* Active Subscription Status Banner */}
        {user && user.role === 'premium' && user.premiumPlan && (
          <div className="w-full max-w-xl bg-gradient-to-r from-[#1a150b] to-[#111317] border border-[#fbbf24]/30 rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl text-left animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-[#fbbf24]/10 rounded-xl flex items-center justify-center border border-[#fbbf24]/20 shrink-0">
                <Crown className="text-[#fbbf24] fill-[#fbbf24] w-5.5 h-5.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[9px] text-[#fbbf24] font-black uppercase tracking-wider">Your Active Plan</span>
                <h4 className="text-sm font-black text-white mt-0.5 truncate">{user.premiumPlan.planName || 'Premium Plan'}</h4>
                <p className="text-[11px] text-zinc-400 font-semibold mt-0.5">
                  Expires: <span className="text-white">{getExpiryDateStr()}</span>
                </p>
              </div>
            </div>
            <div className="bg-[#fbbf24]/10 border border-[#fbbf24]/30 text-[#fbbf24] px-4 py-2 rounded-xl text-xs font-black select-none tracking-wide text-center shrink-0">
              {getDaysRemaining()}
            </div>
          </div>
        )}

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-2 items-stretch">
          {plans.map((plan) => {
            const styles = getPlanStyles(plan.id, plan.popular);
            return (
              <div 
                key={plan.id}
                className={`flex flex-col rounded-3xl border p-6 justify-between relative transition-all duration-300 hover:scale-[1.02] group ${styles.cardClass}`}
              >
                {/* Custom glowing background radial orb */}
                <div className={`absolute inset-0 w-full h-full rounded-3xl opacity-5 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none ${
                  plan.id === 'weekly' ? 'bg-gradient-to-br from-indigo-500 to-transparent' :
                  plan.id === 'lifetime' ? 'bg-gradient-to-br from-pink-500 to-transparent' :
                  'bg-gradient-to-br from-amber-500 to-transparent'
                }`} />
                {/* Popular / Value Badges */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-lg ${styles.badgeClass}`}>
                    {plan.badge}
                  </span>
                </div>

                {/* Card Header */}
                <div className="flex flex-col items-center text-center mt-3">
                  <h3 className="text-md font-extrabold text-white/95">{plan.name}</h3>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">{plan.id === 'lifetime' ? 'Mega Deal - One-time payment' : 'Best For Trial'}</span>
                  
                  {/* Price Display */}
                  <div className="flex flex-col items-center mt-4">
                    <span className="text-xs text-zinc-500 line-through font-medium">₹{plan.origPrice}</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="text-3xl font-black text-white">₹{plan.price}</span>
                    </div>
                    <span className="text-[9px] font-extrabold text-red-500 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full mt-1.5 uppercase tracking-wider">
                      {plan.discount || (plan.origPrice ? `${Math.round(((plan.origPrice - plan.price) / plan.origPrice) * 100)}% OFF` : '')}
                    </span>
                  </div>

                  {/* Offer Ends Countdown */}
                  <div className="flex items-center gap-1.5 mt-3 text-[10px] text-zinc-400 bg-zinc-900/40 border border-white/5 py-1 px-3 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                    <span>Offer ends in {formatTime(timeLeft.hours)} : {formatTime(timeLeft.minutes)} : {formatTime(timeLeft.seconds)}</span>
                  </div>
                </div>

                <hr className="border-white/5 my-5" />

                {/* Feature Items */}
                <div className="flex flex-col gap-3.5 mb-6 flex-grow justify-start">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-left">
                      <div className="p-0.5 rounded-full bg-emerald-500/10 text-emerald-400 mt-0.5">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                      <span className="text-zinc-300 font-medium leading-tight">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Purchase Button(s) */}
                <div className="flex flex-col gap-2.5 mt-auto">
                  <button
                    onClick={() => handleOpenCheckout(plan.id)}
                    className={`w-full py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-md ${styles.btnClass}`}
                  >
                    {user && user.role === 'premium' 
                      ? `Extend Premium (₹${plan.price})`
                      : (plan.btnText ? (plan.btnText.includes('₹') ? plan.btnText : `${plan.btnText} (₹${plan.price})`) : `Pay with UPI (₹${plan.price})`)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Informational Alerts */}
        <div className="w-full max-w-3xl mt-4 bg-blue-950/20 border border-blue-800/30 rounded-2xl p-4 text-center text-xs flex flex-col gap-1.5 shadow-inner">
          <div className="flex items-center justify-center gap-2 text-blue-400 font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Tip: You can enter any phone number or email while paying via Razorpay - it doesn't need to be your real one.</span>
          </div>
          <p className="text-zinc-400 font-medium">
            सूचना (Important): भुगतान करते समय आप कोई भी mobile number या email डाल सकते हैं - इसकी आवश्यकता नहीं है।
          </p>
        </div>

        {/* Claim Free Premium with Coins */}
        {user && user.role !== 'guest' && (
          <div className="w-full max-w-5xl mt-6">
            <CoinsRewardWidget />
          </div>
        )}

        {/* Central Payment Select Box */}
        <div className="w-full max-w-md bg-[#111317] border border-zinc-800 rounded-3xl p-6 flex flex-col gap-4 shadow-xl">
          <div className="flex flex-col text-left gap-1">
            <span className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">Select Plan & Pay</span>
            <h4 className="text-sm font-bold text-white">Instant Checkout Console</h4>
          </div>

          <div className="flex flex-col gap-3">
            {/* Custom Dropdown select */}
            <select
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              className="w-full bg-[#16181d] border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white focus:outline-none focus:border-brand-primary cursor-pointer"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price}
                </option>
              ))}
            </select>

            {/* Pay Button */}
            <button
              onClick={() => handleOpenCheckout(selectedPlanId)}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-150 cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2"
            >
              <Zap className="w-3.5 h-3.5 fill-black" />
              <span>{user && user.role === 'premium' ? 'Extend Premium' : 'Pay with UPI'}</span>
            </button>
          </div>

          {/* Payment Badges Logos */}
          <div className="flex items-center justify-center gap-3.5 pt-2 border-t border-white/5 mt-1 opacity-70">
            <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">We Support:</span>
            <div className="flex gap-2">
              <span className="text-[9px] bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700 font-black text-white/80">UPI</span>
              <span className="text-[9px] bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700 font-black text-white/80">VISA</span>
              <span className="text-[9px] bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700 font-black text-white/80">MC</span>
              <span className="text-[9px] bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700 font-black text-white/80">RUPAY</span>
            </div>
          </div>
        </div>

        {/* Video Tutorial Section */}
        <div className="w-full max-w-3xl mt-8 flex flex-col items-center gap-3">
          <div className="text-center flex flex-col items-center gap-1">
            <h3 className="text-sm font-extrabold text-white tracking-wide uppercase flex items-center gap-1.5">
              <span>📹 How to Pay via Razorpay - Video Tutorial</span>
            </h3>
            <p className="text-[10px] text-zinc-400">Watch this step-by-step guide to complete your payment via Razorpay checkout</p>
          </div>

          {/* Mock Video Container */}
          <div className="w-full aspect-video max-w-xl bg-zinc-900 rounded-3xl border border-white/10 overflow-hidden relative group cursor-pointer shadow-2xl flex items-center justify-center">
            {/* Thumbnail Mockup */}
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/40 via-black to-zinc-900/60 flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur-sm group-hover:scale-110 transition-transform duration-200">
                <Play className="w-6 h-6 fill-white" />
              </div>
              <span className="text-xs text-zinc-400 font-bold mt-4">Tutorial: Simulating Razorpay Checkouts</span>
            </div>
          </div>
        </div>

      </div>

      {/* Simulated RazorPay-style Checkout Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#16181d] border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header banner styled like Razorpay */}
            <div className="bg-[#0f1014] px-6 py-5 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#2563eb] flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-black text-white tracking-tight leading-none">Razorpay Secure Checkout</span>
                  <span className="text-[9px] text-brand-muted font-bold uppercase tracking-wider mt-1">Simulated Gateway</span>
                </div>
              </div>
              
              {!loading && (
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-brand-muted hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Modal Contents based on Step */}
            {checkoutStep === 'input' && (
              <form onSubmit={handleSimulatePayment} className="p-6 flex flex-col gap-5">
                
                {/* Product Summary */}
                <div className="bg-black/30 p-4 rounded-2xl border border-white/5 flex justify-between items-center text-sm">
                  <div className="flex flex-col text-left gap-0.5">
                    <span className="font-extrabold text-white">{selectedPlan?.name}</span>
                    <span className="text-[10px] text-brand-muted">30-Days Subscription Period</span>
                  </div>
                  <span className="text-lg font-black text-white">{selectedPlan?.currency}{selectedPlan?.price}</span>
                </div>

                {/* Mobile number input */}
                {paymentMethod !== 'paypal' && (
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">Billing Mobile Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted w-4.5 h-4.5" />
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="Enter 10 digit number"
                        className="w-full pl-11 pr-4 py-3.5 bg-black/40 border border-white/10 rounded-xl focus:border-brand-primary focus:outline-none text-sm text-white"
                      />
                    </div>
                  </div>
                )}

                {/* Simulated payment options */}
                <div className="flex flex-col gap-2 text-left">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Simulated Method</span>
                  <div className="grid grid-cols-2 gap-3">
                    {paymentMethod !== 'paypal' ? (
                      <>
                        <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'upi' 
                            ? 'bg-brand-primary/10 border-brand-primary text-white' 
                            : 'bg-black/20 border-white/10 text-brand-muted hover:text-white'
                        }`}>
                          <input 
                            type="radio" 
                            name="paymentMethod" 
                            value="upi"
                            checked={paymentMethod === 'upi'}
                            onChange={() => setPaymentMethod('upi')}
                            className="hidden" 
                          />
                          <Zap className="w-4 h-4" />
                          <span className="text-xs font-bold">UPI / GPay</span>
                        </label>

                        <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          paymentMethod === 'card' 
                            ? 'bg-brand-primary/10 border-brand-primary text-white' 
                            : 'bg-black/20 border-white/10 text-brand-muted hover:text-white'
                        }`}>
                          <input 
                            type="radio" 
                            name="paymentMethod" 
                            value="card"
                            checked={paymentMethod === 'card'}
                            onChange={() => setPaymentMethod('card')}
                            className="hidden" 
                          />
                          <CreditCard className="w-4 h-4" />
                          <span className="text-xs font-bold">Card / Net</span>
                        </label>
                      </>
                    ) : (
                      <div className="col-span-2 p-3 bg-blue-500/10 border border-blue-500/30 text-blue-400 font-bold text-xs rounded-xl flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        <span>Simulating international payment via PayPal Secure Gateway</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <button
                  type="submit"
                  className="w-full btn-primary py-3.5 rounded-xl text-sm font-bold mt-2 hover:opacity-95 transition-opacity"
                >
                  Pay {selectedPlan?.currency}{selectedPlan?.price}
                </button>
              </form>
            )}

            {checkoutStep === 'processing' && (
              <div className="p-8 flex flex-col items-center justify-center gap-4 text-center">
                <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
                <h3 className="text-md font-bold text-white mt-2">Processing Transaction</h3>
                <p className="text-xs text-brand-muted max-w-[250px] leading-relaxed">{statusMessage}</p>
              </div>
            )}

            {checkoutStep === 'success' && (
              <div className="p-8 flex flex-col items-center justify-center gap-5 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shadow-lg shadow-emerald-500/10 animate-bounce">
                  <Award className="w-8 h-8" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-lg font-black text-white">Upgrade Successful!</h3>
                  <p className="text-xs text-brand-muted leading-relaxed">
                    You are now a registered **Premium User**. Enjoy unlimited direct streaming and Cloudflare R2 video sync features.
                  </p>
                </div>
                
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    navigate('/home');
                    window.location.reload(); // Force a clean page reload to completely wipe ad script listeners and sync the premium profile state in the window object!
                  }}
                  className="w-full btn-primary bg-emerald-600 hover:bg-emerald-700 py-3 rounded-xl text-xs font-bold mt-2 animate-pulse"
                >
                  Start Streaming Premium
                </button>
              </div>
            )}

            {checkoutStep === 'error' && (
              <div className="p-8 flex flex-col items-center justify-center gap-4 text-center">
                <div className="w-12 h-12 rounded-full bg-brand-error/10 border border-brand-error/20 flex items-center justify-center text-brand-error">
                  <X className="w-6 h-6" />
                </div>
                <h3 className="text-md font-bold text-white">Transaction Failed</h3>
                <p className="text-xs text-brand-muted">{statusMessage}</p>
                
                <button
                  onClick={() => setCheckoutStep('input')}
                  className="w-full btn-primary py-3 rounded-xl text-xs font-bold mt-2"
                >
                  Retry Payment
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default BuyPremium;
