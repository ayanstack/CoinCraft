import React, { useState } from 'react';
import { Phone, Mail, Clock, ShieldCheck, Send, CheckCircle2 } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

export const ContactPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [ticketNum, setTicketNum] = useState(100000);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setTicketNum(Math.floor(100000 + Math.random() * 900000));
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#081526] text-[#F7FAFF] flex flex-col font-sans">
      <PublicNavbar />

      <section className="bg-gradient-to-r from-[#081526] to-[#0D274D] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#1E4578]">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 uppercase tracking-wider">
            <Phone className="w-3.5 h-3.5" /> Project Contact Desk
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Portfolio Contact & Feedback</h1>
          <p className="text-sm sm:text-base text-[#94B4DB] max-w-2xl">
            Reach out regarding technical architecture inquiries, recruitment opportunities, or portfolio feedback. This is an educational demonstration project.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left 5 Cols: Contact Channels */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-4">
                <h3 className="font-bold text-lg text-[#F7FAFF]">Official Communication Channels</h3>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-[#D62839]/15 text-[#D62839] flex-shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-[#F7FAFF] block">24x7 Customer Helpline</span>
                      <a href="tel:+916267239091" className="text-[#D62839] font-bold text-base hover:underline">
                        +91 6267239091
                      </a>
                      <p className="text-xs text-[#94B4DB] mt-0.5">Available 24x7 for urgent account lock and banking support</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 flex-shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-[#F7FAFF] block">Dedicated Support Email</span>
                      <a href="mailto:ayanshaikh15082007@gmail.com" className="text-[#F7FAFF] font-medium hover:text-[#D62839] transition-colors break-all">
                        ayanshaikh15082007@gmail.com
                      </a>
                      <p className="text-xs text-[#94B4DB] mt-0.5">Response typically within 4 business hours</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-300 flex-shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-[#F7FAFF] block">Operational Hours</span>
                      <span className="text-[#F7FAFF] font-medium">Digital Banking: 24x7x365</span>
                      <p className="text-xs text-[#94B4DB] mt-0.5">Helpline Support: 24 Hours / 7 Days</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#0B1F3A] border border-[#1E4578] text-white shadow-card space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" /> Immediate Compromise Response
                </div>
                <h4 className="font-bold text-base text-[#F7FAFF]">Suspect unauthorized activity?</h4>
                <p className="text-xs text-[#94B4DB] leading-relaxed">
                  Log into your account immediately to toggle your account status to <strong>FROZEN</strong> from your dashboard, or call <a href="tel:+916267239091" className="text-emerald-400 font-bold underline">+91 6267239091</a> to freeze all operations instantly.
                </p>
              </div>
            </div>

            {/* Right 7 Cols: Inquiry Message Form */}
            <div className="lg:col-span-7">
              <div className="p-8 rounded-2xl bg-[#0D274D] border border-[#1E4578] shadow-card space-y-6">
                <div>
                  <h3 className="font-bold text-xl text-[#F7FAFF]">Send a Message to Support</h3>
                  <p className="text-xs text-[#94B4DB] mt-1">Please do not include sensitive information like passwords or PINs in your message.</p>
                </div>

                {submitted ? (
                  <div className="p-6 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-base text-emerald-300">Message Received</h4>
                    <p className="text-xs text-[#F7FAFF]/90 max-w-md mx-auto">
                      Thank you for contacting CoinCraft. Your inquiry ticket #CC-{ticketNum} has been logged. An officer will respond to your registered email shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({ name: '', email: '', subject: '', message: '' });
                      }}
                      className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                    >
                      Submit Another Query
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#94B4DB] mb-1.5">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your legal name"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#081526] text-[#F7FAFF] placeholder-[#628CBF] border border-[#1E4578] text-sm focus:outline-none focus:border-[#D62839]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#94B4DB] mb-1.5">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#081526] text-[#F7FAFF] placeholder-[#628CBF] border border-[#1E4578] text-sm focus:outline-none focus:border-[#D62839]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#94B4DB] mb-1.5">Subject *</label>
                      <input
                        type="text"
                        required
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Nature of inquiry (e.g., Transfer status, Statement request)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#081526] text-[#F7FAFF] placeholder-[#628CBF] border border-[#1E4578] text-sm focus:outline-none focus:border-[#D62839]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#94B4DB] mb-1.5">Message / Details *</label>
                      <textarea
                        required
                        rows={4}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Describe your inquiry or feedback..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#081526] text-[#F7FAFF] placeholder-[#628CBF] border border-[#1E4578] text-sm focus:outline-none focus:border-[#D62839] resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D62839] hover:bg-[#BA1E2E] text-white font-bold text-sm transition-colors shadow-glow-red"
                    >
                      <Send className="w-4 h-4" />
                      <span>Transmit Message to Support</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default ContactPage;
