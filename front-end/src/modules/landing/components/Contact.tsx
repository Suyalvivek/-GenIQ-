import React, { useState } from 'react';
import { Mail, MessageSquare, Phone, Send, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Thank you! Your message has been sent.");
  };

  return (
    <section id="contact" className="py-20 sm:py-28 bg-[#f8fafc] text-slate-900 border-b border-slate-200/80">
      <div className="container mx-auto px-4 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold border border-indigo-200 shadow-sm">
            <MessageSquare className="w-3.5 h-3.5" />
            Get in Touch
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            Have Questions? <br />
            <span className="gradient-text">We'd Love to Connect</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Reach out to our support team for inquiries, feature suggestions, or feedback.
          </p>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Contact Form */}
          <div className="glass-panel p-8 rounded-3xl border border-slate-200 bg-white shadow-lg space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Send Us a Message</h3>
                <p className="text-xs text-slate-500">We usually reply within 24 hours</p>
              </div>
            </div>

            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Message Received!</h4>
                <p className="text-xs text-slate-500">Thank you for reaching out. We will get back to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-700 font-medium">First Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Alex"
                      className="w-full glass-input h-10 px-3.5 text-xs rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-700 font-medium">Last Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Morgan"
                      className="w-full glass-input h-10 px-3.5 text-xs rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-700 font-medium">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="alex@example.com"
                    className="w-full glass-input h-10 px-3.5 text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-700 font-medium">Message</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="How can we help you?"
                    className="w-full glass-input p-3 text-xs rounded-xl"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full glow-button text-white font-semibold text-xs h-11 rounded-xl shadow-md flex items-center justify-center gap-2 mt-2"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Inquiry
                </button>
              </form>
            )}
          </div>

          {/* Contact Info Cards */}
          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Email Support</h4>
                <p className="text-xs text-indigo-600 font-medium mt-0.5">support@testengine.com</p>
                <p className="text-[11px] text-slate-500 mt-1">Dedicated team available Monday to Friday.</p>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-100">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Community Discord & Forum</h4>
                <p className="text-xs text-cyan-600 font-medium mt-0.5">discord.gg/testengine</p>
                <p className="text-[11px] text-slate-500 mt-1">Connect with other quiz creators and developers.</p>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Direct Inquiries</h4>
                <p className="text-xs text-emerald-600 font-medium mt-0.5">+1 (800) 555-QUIZ</p>
                <p className="text-[11px] text-slate-500 mt-1">Enterprise & educator partner assistance.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
 