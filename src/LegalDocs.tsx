import React from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';

const COMPANY_INFO = {
  name: "Brandbox",
  tradingName: "EXPRESS PRINT SERVICES LIMITED",
  companyNumber: "14383720",
  address: "Unit B3, South Point, Cardiff CF10 4SP",
  phone: "(02920) 497 017"
};

export const TermsAndConditions = () => (
  <div className="space-y-6 text-sm text-neutral-dark/80">
    <h2 className="text-2xl font-display font-bold text-neutral-dark uppercase">Terms & Conditions</h2>
    <p>Welcome to {COMPANY_INFO.name}. By using our services, you agree to the following terms:</p>
    
    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">1. Trading Name</h3>
      <p>{COMPANY_INFO.name} is a trading name of {COMPANY_INFO.tradingName}, registered in England and Wales under company number {COMPANY_INFO.companyNumber}.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">2. Artwork & Approval</h3>
      <p>Customers are responsible for the quality and accuracy of the artwork provided. Once artwork is approved or submitted via our platform, we cannot be held liable for errors in spelling, positioning, or low-resolution imagery.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">3. Custom Products & Returns</h3>
      <p>Due to the bespoke nature of custom branded packaging, goods are non-returnable and non-refundable unless found to be structurally defective or significantly different from the approved dieline.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">4. Delivery</h3>
      <p>While we aim for a 7-day turnaround, delivery dates are estimates. We are not liable for delays caused by third-party logistics or force majeure events.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">5. Payment</h3>
      <p>Full payment is required before production commences. All prices are subject to VAT at the prevailing rate where applicable.</p>
    </section>

    <div className="pt-8 border-t border-neutral-dark/10">
      <p className="font-bold">Registered Office:</p>
      <p>{COMPANY_INFO.address}</p>
      <p>Tel: {COMPANY_INFO.phone}</p>
    </div>
  </div>
);

export const PrivacyPolicy = () => (
  <div className="space-y-6 text-sm text-neutral-dark/80">
    <h2 className="text-2xl font-display font-bold text-neutral-dark uppercase">Privacy Policy</h2>
    <p>At {COMPANY_INFO.name}, we take your privacy seriously. This policy outlines how we handle your data.</p>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">1. Data Collection</h3>
      <p>We collect information such as your name, business name, delivery address, and contact details solely for the purpose of processing your custom packaging orders.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">2. Secure Payments</h3>
      <p>We do not store full credit card details. All payments are processed through secure, industry-standard payment gateways.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">3. Third Parties</h3>
      <p>Your delivery details are shared with our logistics partners to ensure your goods reach you. We do not sell your personal data to third-party marketing agencies.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-bold uppercase text-neutral-dark">4. Your Rights</h3>
      <p>You have the right to request access to the personal data we hold about you or ask for its deletion at any time by contacting our support team.</p>
    </section>

    <div className="pt-8 border-t border-neutral-dark/10">
      <p className="font-bold">{COMPANY_INFO.tradingName}</p>
      <p>{COMPANY_INFO.address}</p>
    </div>
  </div>
);

export const LegalOverlay = ({ type, onClose }: { type: 'terms' | 'privacy', onClose: () => void }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-neutral-dark/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-white border-4 border-neutral-dark p-8 md:p-12 hard-shadow-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto"
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-neutral-medium transition-colors border-2 border-transparent hover:border-neutral-dark"
        >
          <X size={24} />
        </button>
        {type === 'terms' ? <TermsAndConditions /> : <PrivacyPolicy />}
      </motion.div>
    </div>
  );
};
