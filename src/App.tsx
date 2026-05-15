import React, { useState, useRef, useMemo, useEffect, ChangeEvent, DragEvent, FormEvent } from 'react';
import { 
  Upload, 
  RotateCw, 
  Trash2, 
  Maximize, 
  AlignCenter, 
  ArrowLeft,
  Truck,
  Receipt,
  Package,
  CheckCircle2,
  Lock,
  ArrowRight,
  Info,
  Layers,
  Zap,
  Clock,
  CreditCard,
  History,
  Gift,
  Bell,
  User,
  LogOut,
  Repeat,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PRODUCTS, 
  QUANTITIES, 
  MERCH_POS_QUANTITIES,
  FINISHES, 
  TURNAROUNDS, 
  calculatePrice,
  Product,
  ProductSize
} from './constants';
import { LegalOverlay } from './LegalDocs';

// Firebase
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  collectionGroup,
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';

// Stripe
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';

// Google Maps
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidMapsKey = Boolean(GOOGLE_MAPS_API_KEY) && GOOGLE_MAPS_API_KEY !== 'YOUR_API_KEY';

// Replace with your actual publishable key or use env var
const stripePromise = loadStripe((import.meta as any).env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51Pq5XyS2p6X... (placeholder)');

// --- Types ---
type Step = 'LANDING' | 'CATEGORY_VIEW' | 'PRODUCT' | 'ARTWORK' | 'MATERIAL' | 'CHECKOUT' | 'ACCOUNT' | 'ADMIN';

interface Config {
  productId: string;
  sizeId: string;
  material: string;
  quantity: number;
  finishId: string;
  turnaroundId: string;
  logoUrl: string | null;
  logoScale: number;
  logoRotation: number;
  substrateColor?: string;
}

// --- Shared Components ---

const PlaceAutocompleteInput = ({ onPlaceSelect }: { onPlaceSelect: (place: any) => void }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const places = useMapsLibrary('places');

  useEffect(() => {
    if (!places || !inputRef.current) return;

    const options = {
      fields: ['formatted_address', 'address_components', 'name'],
      componentRestrictions: { country: 'gb' }
    };

    const autocomplete = new places.Autocomplete(inputRef.current, options);

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      onPlaceSelect(place);
    });
  }, [places]);

  return (
    <input 
      ref={inputRef}
      type="text" 
      placeholder="Start typing your business address..." 
      className="w-full bg-neutral-medium border-2 border-neutral-dark p-3 outline-none focus:bg-white transition-colors" 
    />
  );
};

const ProductImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
  const [error, setError] = useState(false);

  // Reset error state when src changes
  useMemo(() => {
    setError(false);
  }, [src]);

  if (error || !src) {
    return (
      <div className={`bg-neutral-light/50 border-2 border-dashed border-neutral-dark/20 flex flex-col items-center justify-center text-neutral-dark/30 font-display font-medium uppercase text-[10px] p-6 text-center leading-tight transition-all group-hover:bg-neutral-dark/5 ${className}`}>
        <div className="mb-2 opacity-50">Artwork Preview</div>
        <div className="bg-neutral-dark/5 px-2 py-1 border border-neutral-dark/10 rounded">
          {alt.split(' ').slice(0, 2).join(' ')}...
        </div>
        <div className="mt-4 text-[9px] font-sans normal-case opacity-40">
          Upload {src.replace(/^\//, '')} to verify
        </div>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={className} 
      referrerPolicy="no-referrer"
      onError={() => {
        console.error("Failed to load image:", src);
        setError(true);
      }}
    />
  );
};

const Button = ({ children, variant = 'primary', className = '', ...props }: any) => {
  const variants: any = {
    primary: 'bg-[#ffd700] text-[#1a1c1c] hover:bg-[#705d00] hover:text-white',
    secondary: 'bg-[#b7102a] text-white hover:bg-opacity-90',
    outline: 'bg-white border-2 border-[#1a1c1c] text-[#1a1c1c] hover:bg-[#eeeeee]',
    dark: 'bg-[#1a1c1c] text-white hover:bg-opacity-90',
    ghost: 'bg-transparent text-[#1a1c1c] hover:bg-[#eeeeee]'
  };

  return (
    <button 
      className={`px-6 py-3 font-display font-semibold uppercase tracking-wider border-2 border-[#1a1c1c] hard-shadow hard-shadow-active ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const BrandboxLogo = ({ className = "" }: { className?: string }) => (
  <img 
    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDuviw_f83pI43qEqWCSJWJf3Cstt3itF0goOGDTccVfI7CL1OwWLfApOmdMmbesMBQHdQbT9KVvlDz2NrMS4E3KvcX0iObPYcllLkX1ZeTpzlSYzjQY4tbH86ZA7-BBA0SA_FKTqXbm5WdAmPHW87vSRIQ3LwTaeOiHFMAFp7hoTYc0x95J03wDrfT8Dr5DJkThHLXaYGBDS3z93oFDNPYdEelI1K9MI3xv5kaJa39BNuzZyUY_32NNWVztPQKbONtE9mlE_SxmWK9" 
    alt="Brandbox Logo" 
    className={`object-contain border-2 border-neutral-dark hard-shadow ${className}`}
  />
);

const CATEGORIES = ['Packaging', 'Promotional', 'POS', 'Merchandise'];

const Header = ({ 
  user,
  onHome, 
  onShop, 
  onSamples, 
  onCheckout,
  onCategory,
  onAccount
}: { 
  user: FirebaseUser | null;
  onHome: () => void; 
  onShop: () => void; 
  onSamples: () => void; 
  onCheckout: () => void;
  onCategory: (cat: string) => void;
  onAccount: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showShopMenu, setShowShopMenu] = useState(false);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onHome();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const navItems = [
    { label: 'Shop', onClick: () => setShowShopMenu(!showShopMenu), hasDropdown: true },
    { label: 'Samples', onClick: onSamples },
    ...(user ? [{ label: 'Account', onClick: onAccount, icon: User }] : []),
  ];

  const handleNavClick = (callback: () => void) => {
    callback();
    if (!callback.toString().includes('setShowShopMenu')) {
      setIsOpen(false);
      setShowShopMenu(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b-2 border-neutral-dark hard-shadow flex justify-between items-center px-4 md:px-8 py-3 md:py-4 gap-4">
      <div className="flex items-center cursor-pointer min-w-0" onClick={onHome}>
        <BrandboxLogo className="h-6 sm:h-8 md:h-12 w-auto max-w-[180px] sm:max-w-none object-left" />
      </div>
      
      <div className="flex items-center gap-2 md:gap-6">
        <nav className="hidden md:flex items-center gap-6 mr-2 relative">
          {navItems.map((item: any) => (
            <div key={item.label} className="relative group">
              <span 
                onClick={item.onClick}
                className="font-display text-sm font-bold uppercase cursor-pointer hover:text-primary-dark transition-colors flex items-center gap-1"
              >
                {item.icon && <item.icon size={14} className="mr-1" />}
                {item.label}
                {item.hasDropdown && <ArrowRight size={14} className="rotate-90" />}
              </span>
              
              {item.hasDropdown && showShopMenu && (
                <div className="absolute top-full left-0 mt-4 bg-white border-2 border-neutral-dark hard-shadow w-48 py-2 z-50">
                  {CATEGORIES.map(cat => (
                    <div 
                      key={cat}
                      className="px-4 py-2 hover:bg-primary font-display text-xs font-bold uppercase cursor-pointer"
                      onClick={() => {
                        onCategory(cat);
                        setShowShopMenu(false);
                      }}
                    >
                      {cat}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          {!user ? (
            <button 
              onClick={handleLogin}
              className="flex items-center gap-1 font-display text-sm font-bold uppercase cursor-pointer hover:text-primary-dark transition-colors"
            >
              <User size={14} /> Login
            </button>
          ) : (
            <button 
              onClick={handleLogout}
              className="flex items-center gap-1 font-display text-sm font-bold uppercase cursor-pointer hover:text-secondary transition-colors"
            >
              <LogOut size={14} /> 
            </button>
          )}
        </nav>
        
        <button 
          onClick={onCheckout}
          className="bg-primary px-3 md:px-4 py-1.5 md:py-2 border-2 border-neutral-dark hard-shadow font-display text-[10px] md:text-xs font-bold uppercase tracking-widest hover:scale-105 active:translate-y-0.5 transition-transform"
        >
          Checkout
        </button>

        <button 
          className="md:hidden p-1.5 border-2 border-neutral-dark bg-white hover:bg-neutral-light transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-neutral-dark/40 backdrop-blur-sm z-[51]"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-[280px] bg-white border-l-4 border-neutral-dark p-8 z-[52] flex flex-col hard-shadow-lg"
            >
              <div className="flex justify-between items-center mb-12">
                <BrandboxLogo className="h-6" />
                <button onClick={() => setIsOpen(false)}>
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-8 flex-1 overflow-y-auto">
                {user && (
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold uppercase text-neutral-dark/40 border-b border-neutral-dark/10 pb-2">Account</p>
                    <div 
                      className="font-display text-xl font-black uppercase tracking-tighter cursor-pointer hover:text-primary transition-colors flex items-center gap-2"
                      onClick={() => {
                        onAccount();
                        setIsOpen(false);
                      }}
                    >
                      <User size={20} /> Order History
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <p className="text-[10px] font-bold uppercase text-neutral-dark/40 border-b border-neutral-dark/10 pb-2">Categories</p>
                  {CATEGORIES.map(cat => (
                    <div 
                      key={cat}
                      className="font-display text-xl font-black uppercase tracking-tighter cursor-pointer hover:text-primary transition-colors"
                      onClick={() => {
                        onCategory(cat);
                        setIsOpen(false);
                      }}
                    >
                      {cat}
                    </div>
                  ))}
                </div>
                
                <div className="pt-4 border-t border-neutral-dark/10 space-y-4">
                  <div 
                    onClick={() => handleNavClick(onSamples)}
                    className="flex items-center justify-between font-display text-xl font-black uppercase tracking-tighter cursor-pointer group"
                  >
                    <span>Samples</span>
                    <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {!user ? (
                    <div 
                      onClick={handleLogin}
                      className="flex items-center justify-between font-display text-xl font-black uppercase tracking-tighter cursor-pointer group text-secondary"
                    >
                      <span>Login</span>
                      <User className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ) : (
                    <div 
                      onClick={handleLogout}
                      className="flex items-center justify-between font-display text-xl font-black uppercase tracking-tighter cursor-pointer group text-neutral-dark/40"
                    >
                      <span>Logout</span>
                      <LogOut className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t-2 border-neutral-dark pt-8 space-y-6">
                <Button variant="primary" className="w-full text-sm" onClick={() => handleNavClick(onCheckout)}>
                   Secure Checkout
                </Button>
                <div className="flex gap-4 justify-center opacity-40">
                  <div className="w-8 h-5 bg-neutral-medium rounded-sm border border-neutral-dark/20" />
                  <div className="w-8 h-5 bg-neutral-medium rounded-sm border border-neutral-dark/20" />
                  <div className="w-8 h-5 bg-neutral-medium rounded-sm border border-neutral-dark/20" />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

const OrderPanel = ({ config, step, setStep, pricing }: { config: Config; step: Step; setStep: (s: Step) => void; pricing: any }) => {
  const steps: { id: Step; label: string; icon: any }[] = [
    { id: 'PRODUCT', label: 'Product Selection', icon: Package },
    { id: 'ARTWORK', label: 'Artwork Upload', icon: Upload },
    { id: 'MATERIAL', label: 'Material Detail', icon: Receipt },
    { id: 'CHECKOUT', label: 'Order Summary', icon: CheckCircle2 },
  ];

  const product = useMemo(() => PRODUCTS.find(p => p.id === config.productId), [config.productId]);
  const size = useMemo(() => product?.sizes.find(s => s.id === config.sizeId), [product, config.sizeId]);
  const turnaround = useMemo(() => TURNAROUNDS.find(t => t.id === config.turnaroundId), [config.turnaroundId]);

  const deliveryEstimation = useMemo(() => {
    if (!product) return null;
    return config.turnaroundId === 'express' ? (product.expressLeadTime || product.leadTime) : product.leadTime;
  }, [product, config.turnaroundId]);

  return (
    <aside className="hidden lg:flex flex-col w-[320px] bg-neutral-medium border-l-2 border-neutral-dark p-6 sticky top-[80px] h-[calc(100vh-80px)] overflow-y-auto">
      <h2 className="font-display text-xl font-bold uppercase mb-8 text-neutral-dark/80">Order Panel</h2>
      
      <nav className="flex flex-col gap-3 mb-8">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          const isActive = s.id === step;
          const isDone = steps.findIndex(x => x.id === step) > idx;

          return (
            <div 
              key={s.id}
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-3 p-3 font-display text-sm font-bold uppercase border-2 transition-all cursor-pointer ${
                isActive 
                  ? 'bg-primary border-neutral-dark hard-shadow' 
                  : 'bg-transparent border-transparent text-neutral-dark/60 hover:bg-neutral-dark/5'
              }`}
            >
              <Icon size={18} />
              {s.label}
              {isDone && <CheckCircle2 size={16} className="ml-auto text-primary-dark" />}
            </div>
          );
        })}
      </nav>

      <div className="mt-auto border-t-2 border-neutral-dark pt-6">
        <div 
          onClick={() => setStep('PRODUCT')}
          className="bg-white border-2 border-neutral-dark p-4 hard-shadow mb-6 cursor-pointer hover:scale-[1.02] transition-transform"
        >
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-[10px] font-bold uppercase text-neutral-dark/60">Config</p>
              <h3 className="font-display text-lg font-bold leading-tight">{product?.name}</h3>
            </div>
            <div className="bg-primary p-1 border border-neutral-dark">
              <Package size={16} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase">
            <div className="text-neutral-dark/60">Qty</div>
            <div className="text-right">{config.quantity.toLocaleString()}</div>
            <div className="text-neutral-dark/60">Size</div>
            <div className="text-right">{size?.label}</div>
            <div className="text-neutral-dark/60">Paper</div>
            <div className="text-right truncate">{config.material}</div>
            {config.substrateColor && (
              <>
                <div className="text-neutral-dark/60">Colour</div>
                <div className="text-right truncate">{config.substrateColor}</div>
              </>
            )}
            <div className="text-neutral-dark/60">Lead Time</div>
            <div className="text-right text-secondary italic">{deliveryEstimation || 'TBC'}</div>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <span className="font-display text-xs font-bold uppercase text-neutral-dark/60">Total Est.</span>
          <span className="font-display text-2xl font-bold">£{pricing.total.toFixed(2)}</span>
        </div>
      </div>
    </aside>
  );
};

// --- Admin Panel Component ---

const AdminPanel = ({ onBack }: { onBack: () => void }) => {
  const [activeTab, setActiveTab] = useState<'STATS' | 'DEAL' | 'PRICING' | 'USERS' | 'DISCOUNTS'>('STATS');
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [discounts, setDiscounts] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [bulkDiscountId, setBulkDiscountId] = useState<string>('');

  const enrichedUsers = useMemo(() => {
    return users.map(u => {
      const userOrders = orders.filter(o => o.userId === u.id);
      const totalSpend = userOrders.reduce((acc, o) => acc + (o.total || 0), 0);
      const lastOrder = userOrders.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))[0];
      return {
        ...u,
        totalSpend,
        lastOrderDate: lastOrder?.createdAt?.seconds ? new Date(lastOrder.createdAt.seconds * 1000) : null,
        orderCount: userOrders.length
      };
    });
  }, [users, orders]);

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => {
      handleFirestoreError(e, OperationType.GET, 'users');
    });
    const unsubOrders = onSnapshot(collectionGroup(db, 'orders'), (snap) => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => {
      handleFirestoreError(e, OperationType.GET, 'collectionGroup:orders');
    });
    const unsubDiscounts = onSnapshot(collection(db, 'discounts'), (snap) => {
      setDiscounts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (e) => {
      handleFirestoreError(e, OperationType.GET, 'discounts');
    });
    const unsubConfig = onSnapshot(doc(db, 'config', 'global'), (snap) => {
      if (snap.exists()) setConfig(snap.data());
    }, (e) => {
      handleFirestoreError(e, OperationType.GET, 'config/global');
    });

    setLoading(false);
    return () => {
      unsubUsers();
      unsubOrders();
      unsubDiscounts();
      unsubConfig();
    };
  }, []);

  const updateDeal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      dealOfTheWeekId: formData.get('productId'),
      dealDiscount: formData.get('discount'),
      dealDescription: formData.get('description')
    };
    try {
      await setDoc(doc(db, 'config', 'global'), data, { merge: true });
      console.log("Deal updated!");
    } catch (error) {
      console.error(error);
    }
    setSaving(false);
  };

  const updatePrice = async (productId: string, price: number) => {
    const currentOverrides = config?.priceOverrides || {};
    const newOverrides = { ...currentOverrides, [productId]: price };
    try {
      await setDoc(doc(db, 'config', 'global'), { priceOverrides: newOverrides }, { merge: true });
    } catch (error) {
      console.error("Failed to update price:", error);
    }
  };

  const setAdmin = async (userId: string, currentRole: string) => {
    try {
      await setDoc(doc(db, 'users', userId), { role: currentRole === 'admin' ? 'user' : 'admin' }, { merge: true });
    } catch (error) {
      console.error("Failed to update role:", error);
    }
  };

  const createDiscount = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const formData = new FormData(e.currentTarget);
    const applicable = formData.get('applicableProducts') as string;
    const data = {
      code: formData.get('code'),
      percentage: Number(formData.get('percentage')),
      description: formData.get('description'),
      active: true,
      applicableProductIds: applicable ? applicable.split(',').map(s => s.trim()) : []
    };
    try {
      await addDoc(collection(db, 'discounts'), data);
      (e.target as HTMLFormElement).reset();
      console.log("Discount created!");
    } catch (error) {
      console.error(error);
    }
    setSaving(false);
  };

  const deleteDiscount = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'discounts', id));
    } catch (error) {
      console.error(error);
    }
  };

  const sendDiscount = async (discount: any, targetUserIds?: string[]) => {
    const listToUse = targetUserIds ? users.filter(u => targetUserIds.includes(u.id)) : users;
    const usersWithEmail = listToUse.filter(u => u.email);
    
    if (usersWithEmail.length === 0) {
      alert("No users to send to.");
      return;
    }

    if (!confirm(`Send ${discount.code} to ${usersWithEmail.length} users?`)) return;

    setSaving(true);
    try {
      // Send in parallel batches of 5 to avoid overloading
      const sendEmail = async (user: any) => {
        return fetch("/api/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: user.email,
            subject: `🎁 A special gift for you from Brandbox!`,
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border: 4px solid #1a1c1c;">
                <h1 style="text-transform: uppercase; font-size: 40px; margin-bottom: 20px;">Your Exclusive Discount</h1>
                <p style="font-size: 18px; margin-bottom: 30px;">Enjoy <strong>${discount.percentage}% OFF</strong> your next order with Brandbox!</p>
                <div style="background: #e3ff00; padding: 20px; text-align: center; border: 2px solid #1a1c1c; font-size: 24px; font-weight: bold; letter-spacing: 2px;">
                  ${discount.code}
                </div>
                <p style="margin-top: 30px; font-size: 14px; color: #666;">Apply this code at checkout to claim your discount.</p>
                ${discount.applicableProductIds?.length > 0 ? `<p style="font-size: 12px; color: #999;">Only applicable to: ${discount.applicableProductIds.join(', ')}</p>` : ''}
                <div style="margin-top: 40px; border-top: 2px solid #eee; padding-top: 20px;">
                  <p style="font-weight: bold;">TEAM BRANDBOX</p>
                </div>
              </div>
            `
          }),
        });
      };

      const promises = usersWithEmail.map(u => sendEmail(u));
      await Promise.all(promises);
      alert(`Sent to ${usersWithEmail.length} users!`);
    } catch (error) {
      console.error(error);
      alert("Failed to send emails.");
    }
    setSaving(false);
  };

  if (loading) return <div className="p-20 text-center uppercase font-bold animate-pulse">Loading Admin Data...</div>;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-center border-b-4 border-neutral-dark pb-8 gap-4">
        <h1 className="font-display text-5xl font-bold uppercase tracking-tight">Admin Control</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setActiveTab('STATS')} className={activeTab === 'STATS' ? 'bg-primary' : ''}>Stats</Button>
          <Button variant="outline" onClick={() => setActiveTab('DEAL')} className={activeTab === 'DEAL' ? 'bg-primary' : ''}>Deal</Button>
          <Button variant="outline" onClick={() => setActiveTab('PRICING')} className={activeTab === 'PRICING' ? 'bg-primary' : ''}>Pricing</Button>
          <Button variant="outline" onClick={() => setActiveTab('USERS')} className={activeTab === 'USERS' ? 'bg-primary' : ''}>Users</Button>
          <Button variant="outline" onClick={() => setActiveTab('DISCOUNTS')} className={activeTab === 'DISCOUNTS' ? 'bg-primary' : ''}>Discounts</Button>
          <Button variant="dark" onClick={onBack}>Exit</Button>
        </div>
      </div>

      {activeTab === 'STATS' && (
        <div className="space-y-12">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border-4 border-neutral-dark p-8 hard-shadow flex flex-col justify-center items-center">
              <span className="text-xs font-bold uppercase opacity-60">Total Users</span>
              <span className="font-display text-6xl font-black">{users.length}</span>
            </div>
            <div className="bg-white border-4 border-neutral-dark p-8 hard-shadow flex flex-col justify-center items-center">
              <span className="text-xs font-bold uppercase opacity-60">Total Orders</span>
              <span className="font-display text-6xl font-black">{orders.length}</span>
            </div>
            <div className="bg-white border-4 border-neutral-dark p-8 hard-shadow flex flex-col justify-center items-center col-span-2 md:col-span-1">
              <span className="text-xs font-bold uppercase opacity-60">Revenue (Estimated)</span>
              <span className="font-display text-4xl font-black text-secondary">
                £{orders.reduce((acc, o) => acc + (o.total || 0), 0).toLocaleString()}
              </span>
            </div>
          </section>
          
          <section className="space-y-6">
            <h2 className="font-display text-3xl font-bold uppercase">Recent Activity</h2>
            <div className="bg-white border-4 border-neutral-dark overflow-x-auto hard-shadow h-[400px]">
              <table className="w-full text-left">
                <thead className="bg-neutral-medium border-b-2 border-neutral-dark text-[10px] font-bold uppercase sticky top-0">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-neutral-dark/10">
                  {orders.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 50).map((o) => (
                    <tr key={o.id} className="text-xs group hover:bg-neutral-medium/50">
                      <td className="px-6 py-4 font-bold">
                        {o.createdAt?.seconds ? new Date(o.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold">{o.productName}</div>
                        <div className="text-[9px] opacity-60 uppercase truncate w-32">{o.quantity} units</div>
                      </td>
                      <td className="px-6 py-4 font-display font-bold">£{(o.total || 0).toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 border border-neutral-dark text-[9px] font-bold uppercase">
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'DEAL' && (
        <section className="bg-primary p-8 border-4 border-neutral-dark hard-shadow space-y-6 max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-bold uppercase text-center">Manage Deal of the Week</h2>
          <form onSubmit={updateDeal} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase">Featured Product ID</label>
              <select name="productId" defaultValue={config?.dealOfTheWeekId} className="w-full p-3 border-2 border-neutral-dark bg-white font-bold outline-none">
                {PRODUCTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase">Discount Text (e.g. 20% OFF)</label>
              <input name="discount" defaultValue={config?.dealDiscount} type="text" className="w-full p-3 border-2 border-neutral-dark bg-white outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase">Upsell Description</label>
              <textarea name="description" defaultValue={config?.dealDescription} className="w-full p-3 border-2 border-neutral-dark bg-white outline-none" rows={3}></textarea>
            </div>
            <Button type="submit" variant="dark" className="w-full py-4 text-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Update Featured Deal'}
            </Button>
          </form>
        </section>
      )}

      {activeTab === 'PRICING' && (
        <section className="space-y-6">
          <h2 className="font-display text-3xl font-bold uppercase">Overall Price Management</h2>
          <p className="text-sm text-neutral-dark/60 uppercase font-bold">Update base pricing for each product category across the site.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRODUCTS.map(p => {
              const currentPrice = config?.priceOverrides?.[p.id] || p.sizes[0].basePrice;
              return (
                <div key={p.id} className="bg-white border-4 border-neutral-dark p-6 hard-shadow space-y-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-display text-lg font-bold uppercase leading-tight">{p.name}</h3>
                    <span className="text-[9px] px-2 py-0.5 bg-neutral-medium border border-neutral-dark font-bold uppercase">{p.category}</span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase opacity-60">Base Price (£/unit)</label>
                    <div className="flex gap-2">
                      <input 
                        type="number" 
                        step="0.01"
                        defaultValue={currentPrice}
                        onBlur={(e) => updatePrice(p.id, Number(e.target.value))}
                        className="flex-1 p-2 border-2 border-neutral-dark bg-neutral-medium focus:bg-white outline-none font-bold"
                      />
                      <div className="bg-neutral-dark text-white px-3 flex items-center justify-center">
                        <Zap size={14} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'USERS' && (
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="font-display text-3xl font-bold uppercase">User Directory</h2>
            <div className="flex flex-wrap gap-2">
              <Button 
                variant="outline" 
                className="text-[9px] py-1.5"
                onClick={() => {
                  const thirtyDaysAgo = new Date();
                  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                  const inactive = enrichedUsers
                    .filter(u => !u.lastOrderDate || u.lastOrderDate < thirtyDaysAgo)
                    .map(u => u.id);
                  setSelectedUserIds(inactive);
                }}
              >
                Select Inactive ({'>'}30d)
              </Button>
              <Button 
                variant="outline" 
                className="text-[9px] py-1.5"
                onClick={() => {
                  const bigSpenders = enrichedUsers
                    .filter(u => u.totalSpend > 500)
                    .map(u => u.id);
                  setSelectedUserIds(bigSpenders);
                }}
              >
                Select High Spend ({'>'}£500)
              </Button>
              <Button 
                variant="ghost" 
                className="text-[9px] py-1.5"
                onClick={() => setSelectedUserIds([])}
              >
                Clear Selection
              </Button>
            </div>
          </div>

          {selectedUserIds.length > 0 && (
            <div className="bg-primary p-4 border-4 border-neutral-dark hard-shadow flex flex-col md:flex-row justify-between items-center gap-4 animate-in slide-in-from-top-4">
              <div className="font-bold uppercase text-xs">
                {selectedUserIds.length} users selected
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <select 
                  value={bulkDiscountId}
                  onChange={(e) => setBulkDiscountId(e.target.value)}
                  className="bg-white border-2 border-neutral-dark p-2 text-[10px] font-bold uppercase outline-none flex-1 md:w-48"
                >
                  <option value="">Select Discount...</option>
                  {discounts.filter(d => d.active).map(d => (
                    <option key={d.id} value={d.id}>{d.code} ({d.percentage}%)</option>
                  ))}
                </select>
                <Button 
                  variant="dark"
                  disabled={!bulkDiscountId || saving}
                  className="text-[10px] py-2 whitespace-nowrap"
                  onClick={() => {
                    const discount = discounts.find(d => d.id === bulkDiscountId);
                    if (discount) sendDiscount(discount, selectedUserIds);
                  }}
                >
                  Send to Selected
                </Button>
              </div>
            </div>
          )}

          <div className="bg-white border-4 border-neutral-dark overflow-x-auto hard-shadow h-[600px]">
            <table className="w-full text-left">
              <thead className="bg-neutral-medium border-b-2 border-neutral-dark text-[10px] font-bold uppercase sticky top-0">
                <tr>
                  <th className="px-6 py-4 w-12">
                    <input 
                      type="checkbox" 
                      onChange={(e) => {
                        if (e.target.checked) setSelectedUserIds(enrichedUsers.map(u => u.id));
                        else setSelectedUserIds([]);
                      }}
                      checked={selectedUserIds.length === enrichedUsers.length && enrichedUsers.length > 0}
                    />
                  </th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Stats</th>
                  <th className="px-6 py-4">Last Activity</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-neutral-dark/10">
                {enrichedUsers.map((u) => (
                  <tr key={u.id} className={`text-xs font-bold group hover:bg-neutral-medium/50 ${selectedUserIds.includes(u.id) ? 'bg-primary/10' : ''}`}>
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedUserIds.includes(u.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedUserIds(prev => [...prev, u.id]);
                          else setSelectedUserIds(prev => prev.filter(id => id !== u.id));
                        }}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>{u.displayName || 'Anonymous'}</div>
                      <div className="text-[10px] opacity-60">{u.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-secondary">£{u.totalSpend.toLocaleString()}</div>
                      <div className="text-[9px] opacity-40 uppercase">{u.orderCount} Orders</div>
                    </td>
                    <td className="px-6 py-4 text-neutral-dark/60">
                      {u.lastOrderDate ? u.lastOrderDate.toLocaleDateString() : 'Never'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 border border-neutral-dark uppercase text-[9px] ${u.role === 'admin' ? 'bg-black text-white' : 'bg-primary'}`}>
                        {u.role || 'user'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setAdmin(u.id, u.role)}
                        className="text-[9px] uppercase underline hover:text-secondary"
                      >
                        {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'DISCOUNTS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <section className="bg-white p-8 border-4 border-neutral-dark hard-shadow space-y-6">
            <h2 className="font-display text-2xl font-bold uppercase">Create Discount</h2>
            <form onSubmit={createDiscount} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase">Promo Code</label>
                <input name="code" required placeholder="e.g. SUMMER25" type="text" className="w-full p-3 border-2 border-neutral-dark bg-neutral-medium focus:bg-white outline-none font-bold placeholder:opacity-30" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase">Percentage Off (%)</label>
                <input name="percentage" required type="number" min="1" max="100" className="w-full p-3 border-2 border-neutral-dark bg-neutral-medium focus:bg-white outline-none font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase">Product IDs (Optional, comma separated)</label>
                <input name="applicableProducts" placeholder="e.g. pizza-box, paper-bag" type="text" className="w-full p-3 border-2 border-neutral-dark bg-neutral-medium focus:bg-white outline-none text-sm placeholder:opacity-30" />
                <p className="text-[10px] opacity-40 uppercase font-bold italic">Leave empty for site-wide discount</p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase">Public Description</label>
                <textarea name="description" placeholder="e.g. Summer sale across all packaging" className="w-full p-3 border-2 border-neutral-dark bg-neutral-medium focus:bg-white outline-none text-sm placeholder:opacity-30" rows={2}></textarea>
              </div>
              <Button type="submit" variant="dark" className="w-full py-4 text-sm" disabled={saving}>
                {saving ? 'Creating...' : 'Create Promo Code'}
              </Button>
            </form>
          </section>

          <section className="lg:col-span-2 space-y-6">
            <h2 className="font-display text-3xl font-bold uppercase">Active Offers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {discounts.length > 0 ? discounts.map((d) => (
                <div key={d.id} className={`p-6 border-4 border-neutral-dark hard-shadow relative group ${d.active ? 'bg-primary' : 'bg-neutral-medium opacity-50'}`}>
                   <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-display text-2xl font-black italic tracking-tighter leading-none">{d.code}</h3>
                        <p className="text-[10px] font-bold uppercase opacity-60">Value: {d.percentage}% OFF</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => deleteDiscount(d.id)} className="p-2 text-secondary hover:bg-white/20 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                   </div>
                   <p className="text-xs font-bold italic mb-6 min-h-[2rem] leading-tight opacity-70">
                    {d.description || 'Global store-wide discount code.'}
                   </p>
                   <div className="flex items-center justify-between border-t-2 border-neutral-dark/10 pt-4">
                      <div className="flex -space-x-2">
                         {PRODUCTS.filter(p => d.applicableProductIds?.length > 0 ? d.applicableProductIds.includes(p.id) : true).slice(0, 3).map(p => (
                           <div key={p.id} className="w-6 h-6 rounded-full border border-neutral-dark bg-white flex items-center justify-center overflow-hidden">
                              <img src={p.previewImg} alt={p.name} className="w-full h-full object-cover" />
                           </div>
                         ))}
                         {(d.applicableProductIds?.length || PRODUCTS.length) > 3 && (
                           <div className="w-6 h-6 rounded-full border border-neutral-dark bg-neutral-dark text-white text-[8px] flex items-center justify-center font-bold">
                             +{(d.applicableProductIds?.length || PRODUCTS.length) - 3}
                           </div>
                         )}
                      </div>
                      <Button 
                        variant="dark" 
                        disabled={saving}
                        className="text-[9px] py-1.5 px-3 flex items-center gap-1"
                        onClick={() => sendDiscount(d)}
                      >
                         <Gift size={10} /> {saving ? 'Sending...' : 'Send to Users'}
                      </Button>
                   </div>
                </div>
              )) : (
                <div className="col-span-full py-12 text-center font-display font-bold uppercase opacity-30 border-4 border-dashed border-neutral-dark/10">
                   No discount codes found
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

// --- Landing Page Component ---

const LandingPage = ({ onCategory, onProduct, dealConfig }: { onCategory: (cat: string) => void; onProduct: (id: string) => void; dealConfig: any }) => {
  const dealProduct = useMemo(() => {
    // Robust fallback for deal product
    const dealId = dealConfig?.dealOfTheWeekId || 'packaging-stickers';
    const found = PRODUCTS.find(p => p.id === dealId);
    if (!found) {
      console.warn(`Product ID "${dealId}" not found for deal. Falling back to stickers.`);
      return PRODUCTS.find(p => p.id === 'packaging-stickers') || PRODUCTS[0];
    }
    return found;
  }, [dealConfig]);

  const popularProducts = useMemo(() => {
    // Show all products except the deal product
    return PRODUCTS.filter(p => p.id !== (dealConfig?.dealOfTheWeekId || 'packaging-stickers'));
  }, [dealConfig]);

  return (
    <div className="space-y-24 py-12 md:py-20 text-neutral-dark">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
        <div className="space-y-8">
          <BrandboxLogo className="w-full h-auto sm:h-32 md:h-48 md:w-auto md:object-left mb-4 sm:mb-6" />
          <div className="inline-block bg-primary px-3 py-1 border-2 border-neutral-dark font-display text-[10px] md:text-xs font-bold uppercase tracking-widest hard-shadow">
             Levelling up your local hotspot
          </div>
          <h1 className="font-display text-5xl sm:text-6xl md:text-8xl font-bold uppercase tracking-tighter leading-none">
            Your Brand, <br />
            <span className="text-secondary italic underline decoration-neutral-dark">Out of the Box.</span>
          </h1>
          <p className="text-lg md:text-xl text-neutral-dark/70 max-w-lg leading-relaxed">
            The UK's fastest growing custom food packaging platform. Catering for small startups and national chains alike.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button variant="secondary" onClick={() => onCategory('Packaging')} className="px-8 md:px-10 py-4 md:py-5 text-lg md:text-xl w-full sm:w-auto">
              GET COOKING <ArrowRight className="inline-block ml-2" />
            </Button>
            <Button variant="outline" onClick={() => onCategory('Merchandise')} className="px-8 md:px-10 py-4 md:py-5 text-lg md:text-xl w-full sm:w-auto">
              VIEW MENU
            </Button>
          </div>
        </div>
        <div className="relative">
          <div className="bg-white border-4 border-neutral-dark hard-shadow-lg aspect-square relative overflow-hidden flex items-center justify-center bg-[radial-gradient(#1a1c1c_1px,transparent_1px)] bg-[size:32px_32px]">
            <div className="w-full h-full flex items-center justify-center">
              <ProductImage 
                src="/greaseproof_branded_wrap2.jpeg" 
                alt="Greaseproof Branded Wrap Hero" 
                className="w-full h-full object-cover drop-shadow-2xl"
              />
            </div>
            <div className="absolute top-8 right-8 bg-neutral-dark text-white p-4 font-display text-sm font-bold uppercase hard-shadow rotate-12">
              Free Cardiff <br /> Delivery
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-secondary border-4 border-neutral-dark hard-shadow -z-10 rounded-full"></div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="space-y-12">
        <div className="flex justify-between items-end border-b-4 border-neutral-dark pb-6">
          <div>
            <p className="text-xs font-bold uppercase text-neutral-dark/60 mb-2">The Brand</p>
            <h2 className="font-display text-4xl font-bold uppercase">Shop by Category</h2>
          </div>
          <p className="hidden md:block font-display text-sm font-bold uppercase text-neutral-dark/60 tracking-wider">01 — Selection</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { id: 'packaging', name: 'Packaging', desc: 'Bags, Napkins, Sleeves & Wraps', img: '/premium_pizza_box.jpeg' },
            { id: 'promotional', name: 'Promotional', desc: 'Flyers, Menus & Loyalty Cards', img: '/Menu.jpeg' },
            { id: 'pos', name: 'POS', desc: 'Banners, Stands & Signage', img: '/window_vinyl.jpeg' },
            { id: 'merchandise', name: 'Merchandise', desc: 'T-Shirts, Hoodies & Reusable Cups', img: '/premium_tshirt_model.jpeg' },
          ].map((cat) => (
            <div 
              key={cat.name}
              onClick={() => onCategory(cat.name)}
              className="group bg-white border-2 border-neutral-dark p-6 hard-shadow cursor-pointer hover:bg-primary transition-all hover:-translate-y-1 active:translate-y-0.5 active:hard-shadow-active"
            >
              <div className="aspect-square bg-neutral-medium border-2 border-neutral-dark mb-6 overflow-hidden">
                <ProductImage src={cat.img} alt={cat.name} className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105" />
              </div>
              <h3 className="font-display text-2xl font-bold uppercase mb-2 leading-tight">{cat.name}</h3>
              <p className="text-xs font-bold text-neutral-dark/60 group-hover:text-neutral-dark transition-colors uppercase leading-tight">{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-12">
        <div className="flex justify-between items-end border-b-4 border-neutral-dark pb-6">
          <h2 className="font-display text-4xl font-bold uppercase">Popular Items</h2>
          <Button variant="ghost" onClick={() => onCategory('Packaging')} className="text-xs underline border-none shadow-none hover:bg-primary/10">View All</Button>
        </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l-4 border-t-4 border-neutral-dark">
            {/* Deal of the Week (Double Width & Height) */}
            {dealProduct && (
              <div 
                onClick={() => onProduct(dealProduct.id)}
                className="md:col-span-2 md:row-span-2 group bg-primary border-r-4 border-b-4 border-neutral-dark p-6 md:p-12 transition-all cursor-pointer relative overflow-hidden flex flex-col md:flex-row gap-8 items-center"
              >
              <div className="absolute top-4 right-4 md:top-6 md:right-auto md:left-6 z-20">
                <div className="bg-secondary text-white px-3 py-1.5 md:px-5 md:py-2 font-display text-lg md:text-2xl font-black italic border-4 border-neutral-dark hard-shadow -rotate-3 group-hover:rotate-0 transition-transform">
                  DEAL OF THE WEEK
                </div>
              </div>

              <div className="w-full md:w-1/2 aspect-square bg-white border-4 border-neutral-dark overflow-hidden hard-shadow relative z-10 flex-shrink-0">
                <ProductImage 
                  src={dealProduct.previewImg} 
                  alt={dealProduct.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                />
              </div>

              <div className="w-full md:w-1/2 space-y-4 md:space-y-6 relative z-10 pr-0 md:pr-12">
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-neutral-dark text-white rounded-full">{dealProduct.category}</span>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 bg-secondary text-white rounded-full animate-bounce">{dealConfig.dealDiscount || '20% OFF'}</span>
                  </div>
                  <h3 className="font-display text-4xl md:text-6xl font-black uppercase leading-none tracking-tighter italic drop-shadow-sm">{dealProduct.name}</h3>
                </div>
                
                <div className="space-y-4">
                  <p className="text-lg md:text-xl font-bold italic leading-tight opacity-90">
                    {dealConfig.dealDescription || 'Cheap and cheerful with a thousand uses. Boost your brand visibility with our premium custom branded solutions.'}
                  </p>
                  <ul className="hidden sm:block text-[10px] font-bold uppercase space-y-1 opacity-60">
                    <li>✓ High Definition Printing</li>
                    <li>✓ Fast Turnaround</li>
                    <li>✓ Design Support Included</li>
                  </ul>
                </div>

                <div className="flex items-center gap-4 pt-4">
                   <Button variant="dark" className="px-6 md:px-10 py-4 md:py-5 text-xs md:text-sm group-hover:bg-secondary group-hover:scale-105 border-none transition-all hard-shadow">Order Deal Now</Button>
                   <div>
                     <p className="text-[9px] font-bold uppercase opacity-40">Starting from</p>
                     <p className="text-lg font-display font-black leading-none">£{((dealConfig?.priceOverrides?.[dealProduct.id]) ?? dealProduct.sizes[0].basePrice).toFixed(2)}<span className="text-[10px] uppercase ml-1">/unit</span></p>
                   </div>
                </div>
              </div>

              {/* Decorative background branding */}
              <div className="absolute -bottom-10 -right-10 opacity-5 font-display text-[120px] font-black pointer-events-none select-none uppercase">
                {dealProduct.name.split(' ')[0]}
              </div>
            </div>
          )}

          {popularProducts.map((p) => (
            <div 
              key={p.id} 
              onClick={() => onProduct(p.id)}
              className="group bg-white border-r-4 border-b-4 border-neutral-dark p-8 transition-all cursor-pointer hover:bg-neutral-dark hover:text-white"
            >
              <div className="aspect-video bg-neutral-medium/50 border-2 border-neutral-dark mb-8 overflow-hidden flex items-center justify-center p-0">
                <ProductImage 
                  src={p.previewImg} 
                  alt={p.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-[10px] font-bold uppercase opacity-60 mb-1 group-hover:text-primary transition-colors">{p.category}</p>
                  <h3 className="font-display text-2xl font-bold uppercase leading-none tracking-tight">{p.name}</h3>
                </div>
                <div className="p-2 border-2 border-current rounded-full group-hover:bg-primary group-hover:text-neutral-dark transition-colors">
                  <ArrowRight size={20} />
                </div>
              </div>
              <p className="text-sm opacity-60 line-clamp-2 leading-relaxed">{p.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust / Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Minimum Order', value: 'Low', icon: Package },
          { label: 'Real Support, No Bots', value: 'Human', icon: Lock },
          { label: 'Artwork Review Included', value: 'Free', icon: Layers },
          { label: 'Direct From Our UK Lab', value: 'Cardiff', icon: Zap },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white border-2 border-neutral-dark p-6 hard-shadow flex flex-col items-center text-center space-y-2">
            <div className="bg-primary p-2 border-2 border-neutral-dark mb-2">
              <stat.icon size={20} />
            </div>
            <p className="font-display text-3xl font-bold uppercase">{stat.value}</p>
            <p className="text-[10px] font-bold uppercase text-neutral-dark/60">{stat.label}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

// --- Account Page Component ---

const AccountPage = ({ user, userData, onReorder, setStep }: { user: FirebaseUser; userData: any; onReorder: (productId: string) => void; setStep: (s: Step) => void }) => {
  const [orders, setOrders] = useState<any[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Listen to orders
    const ordersQuery = query(
      collection(db, 'users', user.uid, 'orders')
    );
    const unsubOrders = onSnapshot(ordersQuery, (snap) => {
      console.log("Orders updated, new count:", snap.docs.length);
      const sorted = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .sort((a: any, b: any) => {
          // Handle pending server timestamps
          const timeA = a.createdAt?.toMillis?.() || Date.now();
          const timeB = b.createdAt?.toMillis?.() || Date.now();
          return timeB - timeA;
        });
      setOrders(sorted);
      setLoading(false);
    }, e => {
      console.error("Orders sync failed", e);
      setLoading(false);
    });

    // Listen to reminders
    const unsubReminders = onSnapshot(collection(db, 'users', user.uid, 'reminders'), (snap) => {
      setReminders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, e => console.error("Reminders sync failed", e));

    return () => {
      unsubOrders();
      unsubReminders();
    };
  }, [user.uid]);

  const handleSeed = async () => {
    if (!user) {
      alert("Session lost. Please log in again.");
      return;
    }

    console.log("Starting batch seed for:", user.uid);
    setSeeding(true);
    
    try {
      // Small artificial delay so the user sees the state change
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const batch = writeBatch(db);
      
      // 1. Update Profile
      const userRef = doc(db, 'users', user.uid);
      console.log("Preparing profile update...");
      batch.set(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Demo User',
        businessName: 'The Coffee Collective',
        tier: 'GOLD',
        points: 1240,
        walletBalance: 42.50,
        bonusCodes: [
          { code: 'LOYALTY10', discount: '10% OFF', description: 'Available on all packaging orders', expires: '31 Dec 2024' },
          { code: 'FREESHIP', discount: 'FREE DELIVERY', description: 'Free express shipping on orders over £100', expires: 'Ongoing' }
        ]
      }, { merge: true });

      // 2. Add Orders
      const ordersRef = collection(db, 'users', user.uid, 'orders');
      
      console.log("Preparing orders...");
      // Order 1
      batch.set(doc(ordersRef), {
        userId: user.uid,
        productId: 'burger-box',
        productName: 'Printed Burger Box',
        quantity: 1000,
        total: 180.00,
        status: 'Processing',
        createdAt: serverTimestamp()
      });

      // Order 2
      batch.set(doc(ordersRef), {
        userId: user.uid,
        productId: 'tote-bag',
        productName: 'Printed Tote Bag',
        quantity: 50,
        total: 105.00,
        status: 'Delivered',
        createdAt: serverTimestamp()
      });

      // 3. Add Reminder
      const remRef = collection(db, 'users', user.uid, 'reminders');
      console.log("Preparing reminders...");
      batch.set(doc(remRef), {
        userId: user.uid,
        productId: 'paper-bag',
        productName: 'Printed Paper Bag',
        frequency: 'Monthly',
        nextDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString()
      });

      console.log("Committing batch...");
      await batch.commit();
      console.log("Batch success.");
      alert("Welcome to GOLD status! Demo data has been generated successfully.");
    } catch (e: any) {
      console.error("Critical Seed Failure:", e);
      alert("Error seeding data: " + (e.message || "Unknown error"));
    } finally {
      setSeeding(false);
    }
  };

  const addReminder = async (productId: string, productName: string) => {
    if (!user) return;
    
    // Check if already exists
    if (reminders.some(r => r.productId === productId)) {
      alert("Reminder already set for this product.");
      return;
    }

    try {
      await addDoc(collection(db, 'users', user.uid, 'reminders'), {
        userId: user.uid,
        productId,
        productName,
        frequency: 'Monthly',
        nextDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}/reminders`);
    }
  };

  const deleteReminder = async (id: string) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'reminders', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `users/${user.uid}/reminders/${id}`);
    }
  };

  if (loading) {
    return <div className="py-24 text-center font-display font-bold uppercase opacity-40">Loading Portal...</div>;
  }

  return (
    <div className="space-y-16 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-4 border-neutral-dark pb-8">
        <div className="space-y-2">
          <div className="inline-block bg-primary px-3 py-1 border-2 border-neutral-dark font-display text-[10px] font-bold uppercase tracking-widest hard-shadow mb-2">
            {userData?.businessName ? `${userData.businessName} • ` : ''}Welcome back, {userData?.displayName?.split(' ')[0] || 'Sarah'}
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-bold uppercase tracking-tight">Customer Portal</h1>
        </div>
        <div className="flex flex-wrap gap-4 items-end">
           {(userData?.role === 'admin' || user.email === 'thefight.io83@gmail.com') && (
             <Button 
               variant="primary" 
               className="hard-shadow -translate-y-1 flex items-center"
               onClick={() => setStep('ADMIN')}
             >
               <Lock size={16} className="mr-2" /> Admin Panel
             </Button>
           )}
           <div className="bg-white border-2 border-neutral-dark p-4 hard-shadow flex flex-col items-center min-w-[80px]">
              <span className="text-[10px] font-bold uppercase text-neutral-dark/60">Tier</span>
              <span className="font-display text-lg font-bold">{userData?.tier || 'SILVER'}</span>
           </div>
           <div className="bg-white border-2 border-neutral-dark p-4 hard-shadow flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase text-neutral-dark/60">Points</span>
              <span className="font-display text-lg font-bold">{(userData?.points || 0).toLocaleString()}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
        {/* Left Column: Orders & Reminders */}
        <div className="xl:col-span-2 space-y-12">
          {/* Order History */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <History size={24} className="text-secondary" />
              <h2 className="font-display text-2xl font-bold uppercase">Recent Orders</h2>
            </div>
            {orders.length > 0 ? (
              <div className="bg-white border-2 border-neutral-dark overflow-x-auto hard-shadow">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-neutral-medium border-b-2 border-neutral-dark text-[10px] font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Order ID</th>
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4">Quantity</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-neutral-dark/10">
                    {orders.map((order) => (
                      <tr key={order.id} className="text-xs group hover:bg-primary/5 transition-colors">
                        <td className="px-6 py-4 font-bold">{order.id.slice(0, 8)}</td>
                        <td className="px-6 py-4">
                          <div className="font-bold">{order.productName}</div>
                          <div className="text-[10px] opacity-60 uppercase">
                            {order.createdAt?.seconds ? new Date(order.createdAt.seconds * 1000).toLocaleDateString() : 'Recent'}
                          </div>
                        </td>
                        <td className="px-6 py-4">{(order.quantity || 0).toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 border border-neutral-dark font-bold text-[9px] uppercase ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-800' : 'bg-primary/20 text-neutral-dark'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                          <button 
                            onClick={() => onReorder(order.productId)}
                            className="flex items-center gap-1 font-display font-bold uppercase text-[10px] bg-secondary text-white px-3 py-1.5 hover:scale-105 transition-transform"
                          >
                            <Repeat size={12} /> Reorder
                          </button>
                          <button 
                            onClick={() => addReminder(order.productId, order.productName)}
                            className="p-1.5 border-2 border-neutral-dark hover:bg-primary transition-colors"
                            title="Set Reminder"
                          >
                            <Bell size={12} />
                          </button>
                        </td>
                    </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 border-2 border-dashed border-neutral-dark/20 text-center space-y-4">
                <Package size={40} className="mx-auto text-neutral-dark/20" />
                <p className="font-display text-sm font-bold uppercase text-neutral-dark/40">No orders yet</p>
                <div className="flex justify-center gap-4">
                  <Button 
                    variant="secondary" 
                    className="py-3 px-8 text-sm hard-shadow flex items-center gap-2" 
                    disabled={seeding}
                    onClick={handleSeed}
                  >
                    {seeding ? (
                      <RotateCw size={16} className="animate-spin" />
                    ) : (
                      <Zap size={16} />
                    )}
                    {seeding ? 'Seeding...' : 'Seed Demo Data'}
                  </Button>
                </div>
              </div>
            )}
          </section>

          {/* Reminders */}
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell size={24} className="text-secondary" />
                <h2 className="font-display text-2xl font-bold uppercase">Inventory Reminders</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reminders.map((rem) => (
                <div key={rem.id} className="bg-white border-2 border-neutral-dark p-6 hard-shadow flex gap-4 items-center">
                  <div className="bg-neutral-medium p-3 border-2 border-neutral-dark">
                    <Clock size={20} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-sm font-bold uppercase">{rem.productName}</h3>
                    <p className="text-[10px] font-bold text-neutral-dark/60 uppercase">{rem.frequency} • Next: {rem.nextDate}</p>
                  </div>
                  <button 
                    onClick={() => deleteReminder(rem.id)}
                    className="p-2 hover:bg-secondary/10 text-secondary border border-transparent hover:border-secondary transition-all"
                    title="Remove Reminder"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button 
                    onClick={() => onReorder(rem.productId)}
                    className="p-2 hover:bg-neutral-medium border border-transparent hover:border-neutral-dark transition-all"
                    title="Order Now"
                  >
                    <RotateCw size={16} />
                  </button>
                </div>
              ))}
              <div className="bg-neutral-light border-2 border-dashed border-neutral-dark/20 p-6 flex flex-col items-center justify-center text-center group cursor-pointer hover:border-neutral-dark transition-colors">
                 <Bell size={20} className="mb-2 opacity-40 group-hover:opacity-100" />
                 <p className="text-[10px] font-bold uppercase opacity-40 group-hover:opacity-100">Set Reminders in checkout</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Bonus Codes & Stats */}
        <aside className="space-y-12">
          {/* Bonus Codes */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <Gift size={24} className="text-secondary" />
              <h2 className="font-display text-2xl font-bold uppercase">Bonus Codes</h2>
            </div>
            <div className="space-y-4">
              {(userData?.bonusCodes || []).map((bonus: any) => (
                <div key={bonus.code} className="bg-secondary text-white p-6 hard-shadow border-2 border-neutral-dark relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Gift size={64} className="-rotate-12" />
                  </div>
                  <div className="relative z-10 space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="font-display text-2xl font-black italic tracking-tighter">{bonus.discount}</span>
                      <span className="text-[9px] font-bold uppercase bg-white/20 px-2 py-0.5">Expires: {bonus.expires}</span>
                    </div>
                    <p className="text-[10px] font-bold uppercase opacity-80 leading-tight">{bonus.description}</p>
                    <div className="pt-2">
                      <div className="bg-white/10 border border-dashed border-white/40 p-2 text-center font-mono font-bold tracking-widest text-sm select-all cursor-pointer hover:bg-white/20 transition-colors">
                        {bonus.code}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Wallet / Credit */}
          <div className="bg-primary p-6 border-2 border-neutral-dark hard-shadow space-y-4">
             <div className="flex items-center gap-2">
                <CreditCard size={18} />
                <h3 className="font-display text-sm font-bold uppercase">Loyalty Wallet</h3>
             </div>
             <p className="text-3xl font-display font-black leading-none">£{(userData?.walletBalance || 0).toFixed(2)} <span className="text-xs font-sans font-bold uppercase opacity-40 italic">CREDIT</span></p>
             <p className="text-[10px] font-bold uppercase opacity-60">Auto-applied to your next checkout above £100.</p>
             <Button variant="dark" className="w-full text-[10px] py-2">Account Settings</Button>
          </div>
        </aside>
      </div>
    </div>
  );
};

// --- Stripe Components ---

const StripeCheckoutForm = ({ total, onSuccess }: { total: number; onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setErrorMessage(submitError.message || "An error occurred");
      setIsProcessing(false);
      return;
    }

    try {
      // Create PaymentIntent on the server
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      });

      const { clientSecret, error: serverError } = await res.json();
      if (serverError) {
        setErrorMessage(serverError);
        setIsProcessing(false);
        return;
      }

      const { error } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: window.location.href,
        },
        redirect: 'if_required' 
      });

      if (error) {
        setErrorMessage(error.message || "Payment failed");
      } else {
        onSuccess();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Something went wrong.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-primary/5 p-4 border-2 border-primary-dark/20 mb-4 flex items-center gap-3">
        <Info size={16} className="text-primary-dark" />
        <p className="text-[10px] font-bold uppercase text-primary-dark">Google Pay & Apple Pay enabled automatically</p>
      </div>
      
      <PaymentElement />
      
      {errorMessage && (
        <div className="bg-secondary/10 border-2 border-secondary p-3 text-secondary text-xs font-bold uppercase">
          {errorMessage}
        </div>
      )}

      <Button 
        variant="secondary" 
        className="w-full py-5 text-lg hard-shadow-lg" 
        type="submit"
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? (
          <div className="flex items-center justify-center gap-2">
            <RotateCw size={20} className="animate-spin" />
            <span>Processing...</span>
          </div>
        ) : (
          `Securely Pay £${total.toFixed(2)}`
        )}
      </Button>
    </form>
  );
};

// --- App Root ---

const Footer = ({ onOpenLegal }: { onOpenLegal: (type: 'terms' | 'privacy') => void }) => (
  <footer className="bg-neutral-dark text-white py-12 px-6 mt-24">
    <div className="max-w-[1440px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
        <div className="space-y-6">
          <BrandboxLogo className="h-10 invert brightness-110" />
          <p className="text-sm text-white/60 leading-relaxed max-w-xs">
            The UK's fastest growing custom food packaging platform. Catering for small startups and national chains alike.
          </p>
        </div>
        
        <div className="space-y-4">
          <h4 className="font-display font-bold uppercase text-primary">Marketplace</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li className="hover:text-primary transition-colors cursor-pointer">Greaseproof Wrap</li>
            <li className="hover:text-primary transition-colors cursor-pointer">Pizza Boxes</li>
            <li className="hover:text-primary transition-colors cursor-pointer">Coffee Sleeves</li>
            <li className="hover:text-primary transition-colors cursor-pointer">Foil Lids</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="font-display font-bold uppercase text-primary">Legal</h4>
          <ul className="space-y-2 text-sm text-white/60">
            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => onOpenLegal('terms')}>Terms & Conditions</li>
            <li className="hover:text-primary transition-colors cursor-pointer" onClick={() => onOpenLegal('privacy')}>Privacy Policy</li>
            <li className="hover:text-primary transition-colors cursor-pointer">Cookie Policy</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="font-display font-bold uppercase text-primary">Contact</h4>
          <div className="text-sm text-white/60 space-y-1">
            <p>Telephone: (02920) 497 017</p>
            <p>Email: hello@brandbox.io</p>
            <p className="mt-4">Unit B3, South Point,</p>
            <p>Cardiff CF10 4SP</p>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-white/10 text-[10px] sm:text-xs text-white/40 space-y-4">
        <p className="max-w-3xl">
          Brandbox is a trading name of EXPRESS PRINT SERVICES LIMITED. Registered in England & Wales. Company number 14383720. 
          Registered Office: Unit B3, South Point, Cardiff CF10 4SP.
        </p>
        <div className="flex justify-between items-center flex-wrap gap-4">
          <p>© 2024 Brandbox. All rights reserved.</p>
          <div className="flex gap-4 opacity-30">
            <div className="w-8 h-5 bg-white/20 rounded-sm" />
            <div className="w-8 h-5 bg-white/20 rounded-sm" />
            <div className="w-8 h-5 bg-white/20 rounded-sm" />
          </div>
        </div>
      </div>
    </div>
  </footer>
);

export default function App() {
  const [step, setStep] = useState<Step>('LANDING');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [dealConfig, setDealConfig] = useState<any>({
    dealOfTheWeekId: 'packaging-stickers',
    dealDiscount: '20% OFF',
    dealDescription: 'Cheap and cheerful with a thousand uses. Boost your brand visibility with our premium custom branded solutions.',
    priceOverrides: {}
  });
  const [isOrdering, setIsOrdering] = useState(false);
  const [checkoutInfo, setCheckoutInfo] = useState({
    fullName: '',
    email: '',
    businessName: '',
    postcode: '',
    address: ''
  });
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<any>(null);
  const [validatingCode, setValidatingCode] = useState(false);

  const validateDiscountCode = async () => {
    if (!discountCode.trim()) return;
    setValidatingCode(true);
    try {
      const codesQuery = query(collection(db, 'discounts'), where('code', '==', discountCode.trim().toUpperCase()));
      const snap = await getDocs(codesQuery);
      
      if (snap.empty) {
        alert("Invalid discount code.");
        setAppliedDiscount(null);
      } else {
        const d = ({ id: snap.docs[0].id, ...snap.docs[0].data() } as any);
        if (!d.active) {
          alert("This discount code is no longer active.");
          setAppliedDiscount(null);
        } else if (d.applicableProductIds?.length > 0 && !d.applicableProductIds.includes(config.productId)) {
          alert(`This code is only applicable to specific products: ${d.applicableProductIds.join(', ')}`);
          setAppliedDiscount(null);
        } else {
          setAppliedDiscount(d);
        }
      }
    } catch (err) {
      console.error(err);
      alert("Error validating code.");
    }
    setValidatingCode(false);
  };

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!user) {
      setUserData(null);
      return;
    }

    const unsubProfile = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setUserData(data);
        
        // Auto-fill checkout info if not already touched
        setCheckoutInfo(prev => ({
          ...prev,
          fullName: prev.fullName || data.displayName || '',
          email: prev.email || data.email || '',
          businessName: prev.businessName || data.businessName || ''
        }));
      } else {
        // Initialize user profile if it doesn't exist
        const initialUser = {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          businessName: '',
          tier: 'GOLD',
          points: 1240,
          walletBalance: 42.50,
          bonusCodes: [
            { code: 'LOYALTY10', discount: '10% OFF', description: 'Available on all packaging orders', expires: '31 Dec 2024' },
            { code: 'FREESHIP', discount: 'FREE DELIVERY', description: 'Free express shipping on orders over £100', expires: 'Ongoing' }
          ]
        };
        setDoc(doc(db, 'users', user.uid), initialUser).catch(e => {
          handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`);
        });
      }
    }, (e) => {
      handleFirestoreError(e, OperationType.GET, `users/${user.uid}`);
    });

    return unsubProfile;
  }, [user]);

  useEffect(() => {
    console.log("Subscribing to deal config...");
    return onSnapshot(doc(db, 'config', 'global'), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        console.log("Deal config loaded:", data);
        setDealConfig({
          dealOfTheWeekId: data.dealOfTheWeekId || 'packaging-stickers',
          dealDiscount: data.dealDiscount || '20% OFF',
          dealDescription: data.dealDescription || 'Cheap and cheerful with a thousand uses. Boost your brand visibility with our premium custom branded solutions.',
          priceOverrides: data.priceOverrides || {}
        });
      } else {
        console.log("Deal config doc not found, setting default...");
        setDealConfig({
          dealOfTheWeekId: 'packaging-stickers',
          dealDiscount: '20% OFF',
          dealDescription: 'Cheap and cheerful with a thousand uses. Boost your brand visibility with our premium custom branded solutions.',
          priceOverrides: {}
        });
      }
    }, (error) => {
      console.warn("Firestore error on deal config:", error);
      // Fallback to default on error
      setDealConfig({
        dealOfTheWeekId: 'packaging-stickers',
        dealDiscount: '20% OFF',
        dealDescription: 'Cheap and cheerful with a thousand uses. Boost your brand visibility with our premium custom branded solutions.',
        priceOverrides: {}
      });
    });
  }, []);

  const handlePlaceSelect = (place: any) => {
    const address = place.formatted_address || '';
    let pc = '';
    
    // Extract postcode
    place.address_components?.forEach((comp: any) => {
      if (comp.types.includes('postal_code')) {
        pc = comp.long_name;
      }
    });

    setCheckoutInfo(prev => ({
      ...prev,
      address: address,
      postcode: pc,
      businessName: place.name || prev.businessName
    }));
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      alert("Please login to place an order.");
      return;
    }

    setIsOrdering(true);
    try {
      const orderData = {
        userId: user.uid,
        productId: config.productId,
        productName: product.name,
        quantity: config.quantity,
        total: pricing.total,
        status: 'Processing',
        createdAt: serverTimestamp(),
        deliveryDetails: checkoutInfo
      };
      
      await addDoc(collection(db, 'users', user.uid, 'orders'), orderData);
      
      // Send Confirmation Email
      try {
        await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: (checkoutInfo.email || user.email) as string,
            subject: `Order Confirmed: ${product.name} - BRANDBOX`,
            html: `
              <div style="font-family: sans-serif; padding: 20px; border: 4px solid #1a1c1c;">
                <h1 style="text-transform: uppercase;">Order Confirmed!</h1>
                <p>Hello ${checkoutInfo.fullName},</p>
                <p>Thanks for choosing BRANDBOX. Your order for <strong>${config.quantity}x ${product.name}</strong> is now being processed.</p>
                <hr style="border: 1px solid #1a1c1c;"/>
                <p><strong>Total:</strong> £${pricing.total.toFixed(2)}</p>
                <p><strong>Delivery to:</strong> ${checkoutInfo.address}, ${checkoutInfo.postcode}</p>
                <p>We'll notify you when your items hit the production line.</p>
              </div>
            `
          })
        });
      } catch (err) {
        console.error("Email notification failed", err);
      }

      // Also potentially update user points
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const currentPoints = userSnap.data().points || 0;
        await setDoc(userRef, { points: currentPoints + Math.floor(pricing.total) }, { merge: true });
      }

      alert('Order placed successfully! Check your account for details.');
      setStep('ACCOUNT');
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}/orders`);
    } finally {
      setIsOrdering(false);
    }
  };
  const [legalView, setLegalView] = useState<'terms' | 'privacy' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Packaging');
  const [config, setConfig] = useState<Config>({
    productId: PRODUCTS[0].id,
    sizeId: PRODUCTS[0].sizes[0].id,
    material: PRODUCTS[0].materials[0],
    quantity: QUANTITIES[2], // 500
    finishId: FINISHES[0].id,
    turnaroundId: TURNAROUNDS[0].id,
    logoUrl: null,
    logoScale: 1,
    logoRotation: 0,
    substrateColor: PRODUCTS[0].colors?.[0]?.name,
  });

  const product = useMemo(() => {
    const p = PRODUCTS.find(p => p.id === config.productId);
    return p || PRODUCTS[0];
  }, [config.productId]);

  const size = useMemo(() => {
    const s = product.sizes.find(s => s.id === config.sizeId);
    return s || product.sizes[0];
  }, [product, config.sizeId]);

  const finish = useMemo(() => FINISHES.find(f => f.id === config.finishId)!, [config.finishId]);
  const turnaround = useMemo(() => TURNAROUNDS.find(t => t.id === config.turnaroundId)!, [config.turnaroundId]);

  const availableQuantities = useMemo(() => {
    if (product.customQuantities) return product.customQuantities;
    const baseQuantities = ['Merchandise', 'POS'].includes(product.category) ? MERCH_POS_QUANTITIES : QUANTITIES;
    let filtered = baseQuantities.filter(q => q >= (product.minOrder || 0));
    if (product.minOrder && !filtered.includes(product.minOrder)) {
      filtered = [product.minOrder, ...filtered].sort((a, b) => a - b);
    }
    return filtered;
  }, [product]);

  const pricing = useMemo(() => {
    const basePrice = (dealConfig?.priceOverrides?.[product.id]) ?? size.basePrice;
    let p = calculatePrice(basePrice, config.quantity, finish.priceMod, turnaround.priceMod);
    
    if (appliedDiscount) {
      const discountAmount = p.total * (appliedDiscount.percentage / 100);
      p = {
        ...p,
        discount: discountAmount,
        total: p.total - discountAmount
      } as any;
    }
    
    return p;
  }, [size, config.quantity, finish, turnaround, dealConfig, product.id, appliedDiscount]);

  const [isDragging, setIsDragging] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const processFile = (file: File) => {
    if (file) {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'application/pdf'];
      if (allowedTypes.includes(file.type)) {
        const url = URL.createObjectURL(file);
        setConfig(prev => ({ ...prev, logoUrl: url }));
      } else {
        alert('File type not supported. Please upload PNG, JPG, SVG, or PDF.');
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const nextStep = () => {
    const sequence: Step[] = ['LANDING', 'CATEGORY_VIEW', 'PRODUCT', 'ARTWORK', 'MATERIAL', 'CHECKOUT'];
    const idx = sequence.indexOf(step);
    if (idx < sequence.length - 1) {
      setStep(sequence[idx + 1]);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    const sequence: Step[] = ['LANDING', 'CATEGORY_VIEW', 'PRODUCT', 'ARTWORK', 'MATERIAL', 'CHECKOUT'];
    const idx = sequence.indexOf(step);
    if (idx > 0) {
      setStep(sequence[idx - 1]);
      window.scrollTo(0, 0);
    }
  };

  const handleProductChange = (id: string) => {
    const newP = PRODUCTS.find(p => p.id === id)!;
    const isMerchPos = ['Merchandise', 'POS'].includes(newP.category);
    
    let newQuantities = newP.customQuantities;
    if (!newQuantities) {
      const base = isMerchPos ? MERCH_POS_QUANTITIES : QUANTITIES;
      newQuantities = base.filter(q => q >= (newP.minOrder || 0));
      if (newP.minOrder && !newQuantities.includes(newP.minOrder)) {
        newQuantities = [newP.minOrder, ...newQuantities].sort((a, b) => a - b);
      }
    }
    
    setSelectedCategory(newP.category);
    setConfig({
      ...config,
      productId: id,
      sizeId: newP.sizes[0].id,
      material: newP.materials[0],
      substrateColor: newP.colors?.[0]?.name,
      quantity: newQuantities[0]
    });
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    // Find the first product in this category and set it as default config
    const firstProduct = PRODUCTS.find(p => p.category === cat);
    if (firstProduct) {
      handleProductChange(firstProduct.id);
    }
    setStep('CATEGORY_VIEW');
    window.scrollTo(0, 0);
  };

  const handleProductSelection = (productId: string) => {
    handleProductChange(productId);
    setStep('PRODUCT');
    window.scrollTo(0, 0);
  };

  const handleShop = (productId?: string) => {
    if (productId) {
      handleProductChange(productId);
      setStep('PRODUCT');
    } else {
      setStep('CATEGORY_VIEW');
    }
    window.scrollTo(0, 0);
  };

  if (!hasValidMapsKey) {
    return (
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',fontFamily:'sans-serif', backgroundColor: '#fefce8'}}>
        <div style={{textAlign:'center',maxWidth:520, padding: 40, border: '4px solid #1a1c1c', backgroundColor: 'white', boxShadow: '12px 12px 0px #1a1c1c'}}>
          <h2 style={{textTransform: 'uppercase', fontWeight: 900, fontSize: '1.5rem', marginBottom: 20}}>Logistics Setup Required</h2>
          <p style={{marginBottom: 10}}>To enable real-time address validation and shipping logistics, please provide a Google Maps API Key.</p>
          <div style={{textAlign: 'left', backgroundColor: '#f3f4f6', padding: 20, border: '2px solid #1a1c1c'}}>
            <p><strong>1.</strong> <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener" style={{color: '#000', textDecoration: 'underline'}}>Get an API Key</a></p>
            <p><strong>2.</strong> Open <strong>Settings</strong> (⚙️ icon, top-right)</p>
            <li>Select <strong>Secrets</strong></li>
            <li>Add <code>GOOGLE_MAPS_PLATFORM_KEY</code></li>
          </div>
          <p style={{marginTop: 20, fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase'}}>The app rebuilds automatically upon enter.</p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} version="weekly">
      <div className="min-h-screen flex flex-col">
      <Header 
        user={user}
        onHome={() => setStep('LANDING')}
        onShop={() => handleShop()}
        onSamples={() => {
          setConfig(c => ({...c, finishId: 'unprinted', turnaroundId: 'standard'}));
          setStep('PRODUCT');
        }}
        onCheckout={() => setStep('CHECKOUT')} 
        onCategory={handleCategorySelect}
        onAccount={() => setStep('ACCOUNT')}
      />
      
      <main className="flex-1 flex max-w-[1440px] mx-auto w-full">
        {/* Main Workspace */}
        <div className="flex-1 p-6 md:p-12" ref={scrollRef}>
          <AnimatePresence mode="wait">
            {step === 'LANDING' && (
              <motion.div 
                key="landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <LandingPage dealConfig={dealConfig} onCategory={handleCategorySelect} onProduct={handleProductSelection} />
              </motion.div>
            )}

            {step === 'ADMIN' && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
              >
                <AdminPanel onBack={() => setStep('ACCOUNT')} />
              </motion.div>
            )}

            {step === 'ACCOUNT' && (
              <motion.div 
                key="account"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <AccountPage user={user!} userData={userData} onReorder={handleProductSelection} setStep={setStep} />
              </motion.div>
            )}

            {step === 'CATEGORY_VIEW' && (
              <motion.div 
                key="category_view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="space-y-12"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b-4 border-neutral-dark pb-8">
                  <div className="space-y-2">
                    <button 
                      onClick={() => setStep('LANDING')}
                      className="flex items-center gap-2 text-xs font-bold uppercase text-neutral-dark/60 hover:text-secondary transition-colors"
                    >
                      <ArrowLeft size={14} /> Back to Home
                    </button>
                    <h1 className="font-display text-5xl md:text-6xl font-bold uppercase tracking-tight">
                      {selectedCategory}
                    </h1>
                  </div>
                  <p className="text-lg text-neutral-dark/70 max-w-sm leading-tight uppercase font-medium">
                    Pick your product and start customizing in seconds.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {PRODUCTS.filter(p => p.category === selectedCategory).map((p) => (
                    <div 
                      key={p.id}
                      onClick={() => handleProductSelection(p.id)}
                      className="group bg-white border-2 border-neutral-dark hard-shadow hover:bg-primary transition-all cursor-pointer p-6 flex flex-col"
                    >
                      <div className="aspect-square bg-neutral-medium border-2 border-neutral-dark mb-6 overflow-hidden flex items-center justify-center p-4">
                        <ProductImage 
                          src={p.previewImg} 
                          alt={p.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-display text-2xl font-bold uppercase tracking-tighter leading-none">{p.name}</h3>
                        <div className="bg-neutral-dark text-white p-2 rounded-full group-hover:bg-white group-hover:text-neutral-dark transition-colors">
                          <ArrowRight size={18} />
                        </div>
                      </div>
                      <p className="text-xs font-bold text-neutral-dark/60 group-hover:text-neutral-dark transition-colors uppercase leading-tight mb-4">
                        {p.sizes.length} Sizes Available • From £{((dealConfig?.priceOverrides?.[p.id]) ?? p.sizes[0].basePrice).toFixed(2)}
                      </p>
                      <Button variant="dark" className="w-full text-xs mt-auto py-2 group-hover:bg-white group-hover:text-neutral-dark group-hover:border-white">
                        Configure
                      </Button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 'PRODUCT' && (
              <motion.div 
                key="product"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => handleCategorySelect(cat)}
                        className={`px-4 py-1.5 font-display text-[10px] font-bold uppercase transition-all border-2 border-neutral-dark ${
                          selectedCategory === cat ? 'bg-primary hard-shadow-sm' : 'bg-white hover:bg-neutral-medium'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <h1 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-tight">Product: {product.name}</h1>
                  <p className="text-lg text-neutral-dark/70 max-w-2xl">
                    Configure your high-impact branding. Select from our range of {selectedCategory.toLowerCase()} products.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                  <div className="bg-white border-2 border-neutral-dark hard-shadow-lg aspect-square flex items-center justify-center relative bg-[radial-gradient(#1a1c1c_1px,transparent_1px)] bg-[size:16px_16px] sm:bg-[size:24px_24px] opacity-100 overflow-hidden">
                    <ProductImage 
                      src={product.previewImg} 
                      alt="Product Preview" 
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4 border-2 border-dashed border-neutral-dark/30 px-3 py-1 font-display text-[10px] font-bold uppercase pointer-events-none bg-white/80">Customer Preview</div>
                  </div>

                  <div className="space-y-8">
                    <div className="bg-primary-container p-6 border-2 border-neutral-dark hard-shadow">
                      <h3 className="font-display text-lg font-bold uppercase mb-4 border-b-2 border-neutral-dark pb-2">Configuration</h3>
                      <div className="space-y-6">
                        {/* Product Type */}
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase text-neutral-dark/60">Product Choice</label>
                          <select 
                            value={config.productId}
                            onChange={(e) => handleProductChange(e.target.value)}
                            className="w-full bg-white border-2 border-neutral-dark p-3 font-display font-bold uppercase outline-none focus:ring-0 appearance-none"
                          >
                            {PRODUCTS.filter(p => p.category === selectedCategory).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                        </div>

                        {/* Size choice */}
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase text-neutral-dark/60">Size / Spec</label>
                          <select 
                            value={config.sizeId}
                            onChange={(e) => setConfig({ ...config, sizeId: e.target.value })}
                            className="w-full bg-white border-2 border-neutral-dark p-3 font-display font-bold uppercase outline-none focus:ring-0 appearance-none"
                          >
                            {product.sizes.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          {/* Unit Selector */}
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-neutral-dark/60">Quantity</label>
                            <select 
                              value={config.quantity}
                              onChange={(e) => setConfig({ ...config, quantity: Number(e.target.value) })}
                              className="w-full bg-white border-2 border-neutral-dark p-3 font-display font-bold uppercase outline-none focus:ring-0 appearance-none"
                            >
                              {availableQuantities.map(q => (
                                <option key={q} value={q}>{q.toLocaleString()}</option>
                              ))}
                            </select>
                          </div>
                          {/* Finish */}
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase text-neutral-dark/60">Print Finish</label>
                            <select 
                              value={config.finishId}
                              onChange={(e) => setConfig({ ...config, finishId: e.target.value })}
                              className="w-full bg-white border-2 border-neutral-dark p-3 font-display font-bold uppercase outline-none focus:ring-0 appearance-none"
                            >
                              {FINISHES.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                            </select>
                          </div>
                        </div>

                        {/* Turnaround */}
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase text-neutral-dark/60">Turnaround Speed</label>
                          <select 
                            value={config.turnaroundId}
                            onChange={(e) => setConfig({ ...config, turnaroundId: e.target.value })}
                            className="w-full bg-white border-2 border-neutral-dark p-3 font-display font-bold uppercase outline-none focus:ring-0 appearance-none"
                          >
                            {TURNAROUNDS.map(t => {
                               const days = t.id === 'express' ? (product.expressLeadTime || product.leadTime) : product.leadTime;
                               return (
                                 <option key={t.id} value={t.id}>
                                   {t.label} {days ? `(${days})` : ''}
                                 </option>
                               );
                            })}
                          </select>
                        </div>

                        {/* Substrate Color Choice */}
                        {product.colors && (
                          <div className="space-y-3 pt-4 border-t border-neutral-dark/10">
                            <label className="text-xs font-bold uppercase text-neutral-dark/60 block">Garment / Substrate Colour</label>
                            <div className="flex flex-wrap gap-3">
                              {product.colors.map(color => (
                                <button
                                  key={color.name}
                                  onClick={() => setConfig({ ...config, substrateColor: color.name })}
                                  className={`group relative w-10 h-10 border-2 transition-all ${
                                    config.substrateColor === color.name ? 'border-primary-dark hard-shadow-sm scale-110' : 'border-neutral-dark hover:scale-105'
                                  }`}
                                  title={color.name}
                                >
                                  <div 
                                    className="w-full h-full" 
                                    style={{ backgroundColor: color.hex }}
                                  />
                                  {config.substrateColor === color.name && (
                                    <div className="absolute -top-1 -right-1 bg-primary-dark text-white rounded-full p-0.5">
                                      <CheckCircle2 size={10} />
                                    </div>
                                  )}
                                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-neutral-dark text-white text-[8px] px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                    {color.name}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Fit Guide Card */}
                    <div className="bg-white border-2 border-neutral-dark p-6 hard-shadow flex gap-4">
                        <div className="bg-neutral-medium p-3 border-2 border-neutral-dark flex items-center justify-center">
                          <Info size={24} className="text-primary-dark" />
                        </div>
                        <div className="space-y-2">
                           <h4 className="font-display text-sm font-bold uppercase border-b border-neutral-dark/10 pb-1">Spec: {size.label}</h4>
                           <div className="text-xs space-y-1">
                              {size.dieline && <p><span className="text-neutral-dark/60 uppercase">Dimensions:</span> <span className="font-bold">{size.dieline}</span></p>}
                              <p><span className="text-neutral-dark/60 uppercase">Details:</span> {size.fits}</p>
                              <p><span className="text-neutral-dark/60 uppercase">Common Uses:</span> {size.uses}</p>
                           </div>
                        </div>
                    </div>

                    <div className="bg-white border-2 border-neutral-dark p-6 hard-shadow flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold uppercase text-neutral-dark/60 mb-1">Total Unit Cost</p>
                        <p className="font-display text-3xl font-bold">£{pricing.unit.toFixed(2)}</p>
                      </div>
                      <Button variant="secondary" onClick={nextStep} className="flex items-center gap-2">
                        Next: Artwork <ArrowRight size={20} />
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'ARTWORK' && (
              <motion.div 
                key="artwork"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <div className="flex items-center gap-2 mb-4 group cursor-pointer" onClick={prevStep}>
                  <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  <span className="font-display text-sm font-bold uppercase">Back to Configuration</span>
                </div>

                <div className="space-y-4">
                  <h1 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-tight">Position Branding</h1>
                  <p className="text-lg text-neutral-dark/70 max-w-2xl">
                    Upload your logo and position it on your chosen {product.name.toLowerCase()}. This is how your retail customers will see your brand.
                  </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="xl:col-span-2 space-y-8">
                    <div className="bg-white border-2 border-neutral-dark hard-shadow aspect-video relative flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 bg-[radial-gradient(#1a1c1c_1px,transparent_1px)] bg-[size:24px_24px] opacity-100"></div>
                      <ProductImage 
                        src={product.previewImg} 
                        alt="Canvas" 
                        className="w-full h-full object-cover blur-[2px] opacity-40"
                      />
                      
                      {/* Logo Mockup Container */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-[40%] h-[30%] border-2 border-dashed border-primary-dark/40 bg-primary/5 flex items-center justify-center pointer-events-none relative overflow-hidden">
                          {!config.logoUrl && (
                            <p className="text-[10px] font-bold uppercase text-primary-dark/60">Upload Logo First</p>
                          )}
                          {config.logoUrl && (
                            <motion.div
                              drag
                              dragConstraints={{ left: -100, right: 100, top: -50, bottom: 50 }}
                              className="w-full h-full flex items-center justify-center cursor-move pointer-events-auto"
                            >
                              <motion.img 
                                src={config.logoUrl} 
                                alt="Logo Layer"
                                style={{ 
                                  scale: config.logoScale, 
                                  rotate: config.logoRotation 
                                }}
                                className="max-w-full max-h-full object-contain"
                              />
                            </motion.div>
                          )}
                        </div>
                      </div>
                      
                      <div className="absolute bottom-4 left-4 bg-neutral-dark text-white px-4 py-1 font-display text-[10px] font-bold uppercase tracking-wider">
                        PREVIEW: {size.label} {product.name}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <Button variant="outline" onClick={() => setConfig(p => ({ ...p, logoScale: 1 }))} className="flex flex-col items-center gap-2 py-4">
                        <Maximize size={20} /> <span className="text-[10px]">Fit</span>
                      </Button>
                      <Button variant="outline" onClick={() => setConfig(p => ({ ...p, logoRotation: (p.logoRotation + 90) % 360 }))} className="flex flex-col items-center gap-2 py-4">
                        <RotateCw size={20} /> <span className="text-[10px]">Rotate</span>
                      </Button>
                      <Button variant="outline" onClick={() => setConfig(p => ({ ...p, logoScale: 1, logoRotation: 0 }))} className="flex flex-col items-center gap-2 py-4">
                        <AlignCenter size={20} /> <span className="text-[10px]">Center</span>
                      </Button>
                      <Button variant="outline" onClick={() => setConfig(p => ({ ...p, logoUrl: null }))} className="flex flex-col items-center gap-2 py-4 hover:bg-secondary/10 hover:text-secondary hover:border-secondary">
                        <Trash2 size={20} /> <span className="text-[10px]">Clear</span>
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <label 
                      className={`block border-2 border-dashed p-12 text-center cursor-pointer transition-all hard-shadow ${
                        isDragging 
                          ? 'bg-primary/10 border-primary-dark scale-[1.02] ring-4 ring-primary/20' 
                          : 'bg-white border-neutral-dark hover:bg-neutral-medium'
                        } ${config.logoUrl ? 'border-primary-dark/30' : ''}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                    >
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".png,.jpg,.jpeg,.svg,.pdf" 
                        onChange={handleFileChange} 
                      />
                      <Upload 
                        size={48} 
                        className={`mx-auto mb-4 transition-transform duration-300 ${
                          isDragging ? 'text-primary-dark scale-110 -translate-y-2' : 'text-neutral-dark/40'
                        }`} 
                      />
                      <p className={`font-display text-xl font-bold uppercase ${isDragging ? 'text-primary-dark' : ''}`}>
                        {isDragging ? 'Drop it here!' : 'Drag and Drop'}
                      </p>
                      <p className="text-sm text-neutral-dark/60 mt-1">or <span className="text-primary-dark underline">Browse Files</span></p>
                      <p className="text-[10px] font-bold text-neutral-dark/40 uppercase mt-4">PNG, JPG, SVG, OR PDF</p>
                    </label>

                    <div className="bg-neutral-medium border-2 border-neutral-dark p-6 hard-shadow">
                      <div className="flex justify-between items-center mb-6">
                        <span className="font-display font-bold uppercase">Artwork Scale</span>
                        <span className="font-display text-xl font-bold">{Math.round(config.logoScale * 100)}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="3" 
                        step="0.05"
                        value={config.logoScale}
                        onChange={(e) => setConfig({ ...config, logoScale: Number(e.target.value) })}
                        className="w-full h-8 cursor-pointer accent-primary"
                      />
                      <div className="flex justify-between text-[10px] font-bold uppercase text-neutral-dark/40 mt-2">
                        <span>Min</span>
                        <span>Max</span>
                      </div>
                    </div>

                    <Button variant="secondary" onClick={nextStep} className="w-full">Next: Material Selection</Button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 'MATERIAL' && (
              <motion.div 
                key="material"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                 <div className="flex items-center gap-2 mb-4 group cursor-pointer" onClick={prevStep}>
                  <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  <span className="font-display text-sm font-bold uppercase">Back to Artwork</span>
                </div>

                <div className="space-y-4">
                  <h1 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-tight">Material Detail</h1>
                  <p className="text-lg text-neutral-dark/70 max-w-2xl">
                    Choose the foundation of your branded products. All materials are selected for professional quality and durability.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {product.materials.map(mName => (
                    <div 
                      key={mName}
                      onClick={() => setConfig({ ...config, material: mName })}
                      className={`bg-white border-2 cursor-pointer transition-all ${
                        config.material === mName 
                          ? 'border-primary-dark hard-shadow-primary' 
                          : 'border-neutral-dark hover:hard-shadow'
                      } flex flex-col p-6 space-y-4`}
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="font-display text-xl font-bold uppercase leading-tight">{mName}</h3>
                        {config.material === mName && <CheckCircle2 className="text-primary-dark" size={24} />}
                      </div>
                      <div className="flex-1 flex flex-col justify-end">
                        <div className={`text-center py-3 font-display text-xs font-bold uppercase border-2 border-neutral-dark ${
                          config.material === mName ? 'bg-primary' : 'bg-neutral-medium'
                        }`}>
                          {config.material === mName ? 'Selected' : 'Select Material'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                   <Button variant="secondary" onClick={nextStep} className="w-full md:w-auto">Confirm and Next: Order Summary</Button>
                </div>
              </motion.div>
            )}

            {step === 'CHECKOUT' && (
              <motion.div 
                key="checkout"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-12 pb-24"
              >
                <div className="flex items-center gap-2 mb-4 group cursor-pointer" onClick={prevStep}>
                  <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                  <span className="font-display text-sm font-bold uppercase">Back to Materials</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                  <div className="lg:col-span-2 space-y-12">
                    {/* Delivery Info */}
                    <section className="space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary p-2 border-2 border-neutral-dark">
                          <Truck size={24} />
                        </div>
                        <h2 className="font-display text-3xl font-bold uppercase">Delivery Info</h2>
                      </div>
                      <div className="bg-white border-2 border-neutral-dark p-8 hard-shadow space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-xs font-bold uppercase text-neutral-dark/60">Full Name</label>
                             <input 
                               type="text" 
                               placeholder="John Doe" 
                               value={checkoutInfo.fullName}
                               onChange={(e) => setCheckoutInfo({...checkoutInfo, fullName: e.target.value})}
                               className="w-full bg-neutral-medium border-2 border-neutral-dark p-3 outline-none focus:bg-white transition-colors" 
                             />
                          </div>
                          <div className="space-y-2">
                             <label className="text-xs font-bold uppercase text-neutral-dark/60">Email Address</label>
                             <input 
                               type="email" 
                               placeholder="john@business.com" 
                               value={checkoutInfo.email}
                               onChange={(e) => setCheckoutInfo({...checkoutInfo, email: e.target.value})}
                               className="w-full bg-neutral-medium border-2 border-neutral-dark p-3 outline-none focus:bg-white transition-colors" 
                             />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                              <label className="text-xs font-bold uppercase text-neutral-dark/60">Business Name</label>
                              <input 
                                type="text" 
                                placeholder="The Coffee Collective" 
                                value={checkoutInfo.businessName}
                                onChange={(e) => setCheckoutInfo({...checkoutInfo, businessName: e.target.value})}
                                className="w-full bg-neutral-medium border-2 border-neutral-dark p-3 outline-none focus:bg-white transition-colors" 
                              />
                           </div>
                           <div className="space-y-2">
                              <label className="text-xs font-bold uppercase text-neutral-dark/60">Postcode</label>
                              <input 
                                type="text" 
                                placeholder="SW1A 1AA" 
                                value={checkoutInfo.postcode}
                                onChange={(e) => setCheckoutInfo({...checkoutInfo, postcode: e.target.value})}
                                className="w-full bg-neutral-medium border-2 border-neutral-dark p-3 outline-none focus:bg-white transition-colors" 
                              />
                           </div>
                        </div>
                        <div className="space-y-3">
                           <div className="flex justify-between items-center">
                            <label className="text-xs font-bold uppercase text-neutral-dark/60">Delivery Address Lookup</label>
                            <span className="text-[8px] font-bold uppercase text-primary-dark bg-primary px-1">Powered by Google</span>
                           </div>
                           <PlaceAutocompleteInput onPlaceSelect={handlePlaceSelect} />
                           
                           {checkoutInfo.address && (
                             <div className="mt-2 space-y-2">
                               <label className="text-xs font-bold uppercase text-neutral-dark/60">Verified Address</label>
                               <textarea 
                                 value={checkoutInfo.address} 
                                 onChange={(e) => setCheckoutInfo({...checkoutInfo, address: e.target.value})}
                                 rows={3} 
                                 className="w-full bg-white border-2 border-neutral-dark p-3 outline-none transition-colors" 
                               />
                             </div>
                           )}
                        </div>
                      </div>
                    </section>

                    {/* Payment Method */}
                    <section className="space-y-6">
                       <div className="flex items-center gap-3">
                        <div className="bg-primary p-2 border-2 border-neutral-dark">
                          <Receipt size={24} />
                        </div>
                        <h2 className="font-display text-3xl font-bold uppercase">Payment</h2>
                      </div>
                      
                      <div className="bg-white border-2 border-neutral-dark p-8 hard-shadow">
                        <Elements stripe={stripePromise} options={{
                          mode: 'payment',
                          amount: Math.round(pricing.total * 100),
                          currency: 'gbp',
                          appearance: {
                            theme: 'flat',
                            variables: {
                              fontFamily: 'Space Grotesk, sans-serif',
                              borderRadius: '0px',
                              colorPrimary: '#ffe600',
                            },
                          }
                        }}>
                          <StripeCheckoutForm 
                            total={pricing.total} 
                            onSuccess={handlePlaceOrder} 
                          />
                        </Elements>
                      </div>
                    </section>
                  </div>

                  <aside className="space-y-8 lg:sticky lg:top-[120px]">
                     <div className="bg-white border-2 border-neutral-dark p-6 hard-shadow space-y-6">
                        <div className="border-b-2 border-neutral-dark pb-4">
                           <h3 className="font-display text-xl font-bold uppercase">Final Summary</h3>
                        </div>
                        <div className="space-y-3">
                           <div className="flex justify-between text-sm font-bold uppercase">
                              <span className="text-neutral-dark/60 text-[10px]">Product</span>
                              <span>{product.name}</span>
                           </div>
                           <div className="flex justify-between text-sm font-bold uppercase">
                              <span className="text-neutral-dark/60 text-[10px]">Qty</span>
                              <span>{config.quantity.toLocaleString()}</span>
                           </div>
                           <div className="flex justify-between text-sm font-bold uppercase">
                              <span className="text-neutral-dark/60 text-[10px]">Lead Time</span>
                              <span className="text-secondary">{config.turnaroundId === 'express' ? (product.expressLeadTime || product.leadTime) : (product.leadTime || 'TBC')}</span>
                           </div>
                           {config.substrateColor && (
                             <div className="flex justify-between text-sm font-bold uppercase">
                               <span className="text-neutral-dark/60 text-[10px]">Colour</span>
                               <span>{config.substrateColor}</span>
                             </div>
                           )}
                           <div className="flex justify-between text-sm font-bold uppercase">
                              <span className="text-neutral-dark/60 text-[10px]">Subtotal</span>
                              <span>£{pricing.subtotal.toFixed(2)}</span>
                           </div>
                           {pricing.discount && (
                              <div className="flex justify-between text-sm font-bold uppercase text-secondary">
                                <span className="text-[10px] flex items-center gap-1">
                                  <Gift size={12} /> Discount ({appliedDiscount.code})
                                </span>
                                <span>-£{pricing.discount.toFixed(2)}</span>
                              </div>
                           )}
                           <div className="flex justify-between text-sm font-bold uppercase">
                              <span className="text-neutral-dark/60 text-[10px]">Delivery</span>
                              <span className="text-secondary">FREE</span>
                           </div>

                           {/* Discount Code Input */}
                           <div className="pt-4 border-t border-neutral-dark/10">
                             {!appliedDiscount ? (
                               <div className="flex gap-2">
                                  <input 
                                    type="text" 
                                    placeholder="PROMO CODE" 
                                    value={discountCode}
                                    onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                                    className="flex-1 bg-neutral-medium border-2 border-neutral-dark p-2 text-[10px] font-bold uppercase outline-none focus:bg-white transition-colors"
                                  />
                                  <button 
                                    onClick={validateDiscountCode}
                                    disabled={validatingCode || !discountCode}
                                    className="bg-neutral-dark text-white px-3 py-2 font-display text-[9px] font-bold uppercase hover:bg-neutral-dark/80 disabled:opacity-50"
                                  >
                                    {validatingCode ? '...' : 'Apply'}
                                  </button>
                               </div>
                             ) : (
                               <div className="bg-primary/20 border-2 border-dashed border-primary-dark p-3 flex justify-between items-center">
                                  <div className="flex items-center gap-1">
                                     <CheckCircle2 size={12} className="text-primary-dark" />
                                     <span className="text-[9px] font-bold uppercase">{appliedDiscount.code} APPLIED</span>
                                  </div>
                                  <button 
                                    onClick={() => {
                                      setAppliedDiscount(null);
                                      setDiscountCode('');
                                    }}
                                    className="text-[9px] uppercase underline opacity-60 hover:opacity-100"
                                  >
                                    Remove
                                  </button>
                               </div>
                             )}
                           </div>

                           <div className="flex justify-between text-xl font-bold uppercase pt-4 border-t-2 border-neutral-dark border-dashed">
                              <span>Total</span>
                              <span>£{pricing.total.toFixed(2)}</span>
                           </div>
                        </div>

                        <p className="text-[10px] text-center font-bold text-neutral-dark/60 uppercase">
                           By placing an order you agree to our <span className="underline cursor-pointer hover:text-neutral-dark" onClick={() => setLegalView('terms')}>Terms of Service</span>.
                        </p>
                     </div>


                     <div className="bg-primary-container p-4 border-2 border-neutral-dark border-dashed text-center">
                        <p className="text-xs font-bold uppercase">Need priority shipping?</p>
                        <p className="text-[10px] mt-1">Chat with our logistics team for bulk pallet rates.</p>
                     </div>
                  </aside>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Persistent Tracker Panel */}
        {step !== 'LANDING' && step !== 'ACCOUNT' && (
          <OrderPanel config={config} step={step} setStep={setStep} pricing={pricing} />
        )}
      </main>

      <Footer onOpenLegal={setLegalView} />
      
      <AnimatePresence>
        {legalView && (
          <LegalOverlay type={legalView} onClose={() => setLegalView(null)} />
        )}
      </AnimatePresence>

      {/* Mobile Bottom Bar */}
      {step !== 'LANDING' && step !== 'ACCOUNT' && (
        <div className="lg:hidden sticky bottom-0 z-50 bg-white border-t-2 border-neutral-dark p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase text-neutral-dark/60">Total Est.</p>
            <p className="font-display text-xl font-bold">£{pricing.total.toFixed(2)}</p>
          </div>
          {step !== 'CHECKOUT' && (
            <Button variant="secondary" onClick={nextStep} className="py-2 px-4 text-xs">
              Next Step
            </Button>
          )}
        </div>
      )}
    </div>
    </APIProvider>
  );
}
