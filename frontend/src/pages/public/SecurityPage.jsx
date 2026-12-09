import React from 'react';
import { ShieldCheck, Lock, AlertTriangle, KeyRound, EyeOff, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

export const SecurityPage = () => {
  return (
    <div className="min-h-screen bg-[#081526] text-[#F7FAFF] flex flex-col font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#081526] to-[#0D274D] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#1E4578]">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Security Architecture & Defense
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Security Architecture & Safe Banking Demo</h1>
          <p className="text-sm sm:text-base text-[#94B4DB] max-w-2xl">
            Review the defensive engineering controls implemented in this MERN portfolio simulation: bcrypt authorization PINs, JWT session lifecycle rotation, and NoSQL injection defense.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Anti-Phishing Advisory */}
          <div className="p-6 sm:p-8 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col md:flex-row items-start gap-5">
            <div className="p-3 rounded-xl bg-amber-500/20 text-amber-300 flex-shrink-0">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-amber-200">Educational Project Notice & Phishing Defense Advisory</h2>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                CoinCraft is an educational prototype and portfolio demonstration. It is <strong>NOT a real bank</strong>. This application will <strong>never</strong> request your real banking passwords, UPI PINs, ATM debit PINs, or real phone OTPs. Never input credentials from your actual bank accounts into this demonstration platform.
              </p>
            </div>
          </div>

          {/* 4 Pillars of Architecture */}
          <div>
            <h3 className="text-xl font-bold text-[#F7FAFF] mb-6">Our Platform Protections</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#D62839]/15 text-[#D62839] flex items-center justify-center font-bold">
                  <Lock className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-[#F7FAFF]">256-Bit SSL/TLS 1.3</h4>
                <p className="text-xs text-[#94B4DB] leading-relaxed">
                  All HTTP and WebSocket communications are encrypted over high-grade TLS protocols with strict transport security.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-300 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-[#F7FAFF]">Transaction PIN</h4>
                <p className="text-xs text-[#94B4DB] leading-relaxed">
                  Bcrypt-hashed 4-digit PIN is strictly required for outgoing transfers, isolating authorization from web session tokens.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-[#F7FAFF]">Instant Freeze Switch</h4>
                <p className="text-xs text-[#94B4DB] leading-relaxed">
                  Customers can freeze any account in real-time with one click from their accounts dashboard if a compromise is suspected.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center font-bold">
                  <EyeOff className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-[#F7FAFF]">NoSQL Injection Defense</h4>
                <p className="text-xs text-[#94B4DB] leading-relaxed">
                  Sanitized database inputs and validated query parameters prevent parameter tampering and data leaks.
                </p>
              </div>
            </div>
          </div>

          {/* Customer Best Practices Checklist */}
          <div className="p-8 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-6">
            <h3 className="text-lg font-bold text-[#F7FAFF]">Customer Best Practices for Safe NetBanking</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#081526] border border-[#1E4578]">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs text-[#F7FAFF]">Verify the Browser Address Bar</h5>
                  <p className="text-xs text-[#94B4DB] mt-0.5">Ensure you are connected to the official CoinCraft portal domain with a valid HTTPS lock icon.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#081526] border border-[#1E4578]">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs text-[#F7FAFF]">Use Strong, Unique Passwords</h5>
                  <p className="text-xs text-[#94B4DB] mt-0.5">Maintain at least 8 characters with a combination of uppercase, lowercase, numbers, and symbols.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#081526] border border-[#1E4578]">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs text-[#F7FAFF]">Always Log Out on Shared Devices</h5>
                  <p className="text-xs text-[#94B4DB] mt-0.5">Click the "Sign Out" button in your dashboard rather than simply closing your browser tab.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#081526] border border-[#1E4578]">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-bold text-xs text-[#F7FAFF]">Review Active Sessions Periodically</h5>
                  <p className="text-xs text-[#94B4DB] mt-0.5">Check your Profile &gt; Active Sessions tab and immediately terminate any unrecognized login instances.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default SecurityPage;
