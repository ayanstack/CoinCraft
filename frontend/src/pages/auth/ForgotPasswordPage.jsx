import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { forgotPassword } from '../../features/auth/authSlice';
import { addToast } from '../../features/ui/uiSlice';
import { wakeUpServer } from '../../services/api';
import Logo from '../../components/common/Logo';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import DemoBanner from '../../components/common/DemoBanner';
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  RotateCw,
  Copy,
  Check,
  KeyRound,
  UserCheck
} from 'lucide-react';

export const ForgotPasswordPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || '');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingDuration, setLoadingDuration] = useState(0);
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resetData, setResetData] = useState(null);
  const [copied, setCopied] = useState(false);

  // Wake up Render free-tier server immediately when user opens this page
  useEffect(() => {
    wakeUpServer();
  }, []);

  // Timer to inform user if cloud backend is waking up from idle sleep
  useEffect(() => {
    let timer;
    if (isLoading) {
      setLoadingDuration(0);
      timer = setInterval(() => {
        setLoadingDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setLoadingDuration(0);
    }
    return () => clearInterval(timer);
  }, [isLoading]);

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please provide a valid email address');
      return;
    }

    setIsLoading(true);
    setError('');

    const result = await dispatch(forgotPassword({ email: email.trim() }));
    setIsLoading(false);

    if (forgotPassword.fulfilled.match(result)) {
      setResetData(result.payload);
      setIsSubmitted(true);
      dispatch(
        addToast({
          type: 'success',
          title: 'Reset Link Ready',
          message: 'Password reset instructions have been generated successfully.',
        })
      );
    } else {
      setError(result.payload || 'Failed to process password reset request. Please try again.');
    }
  };

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setError('');
  };

  const copyResetLink = () => {
    if (resetData?.resetLink) {
      navigator.clipboard.writeText(resetData.resetLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      dispatch(
        addToast({
          type: 'info',
          title: 'Link Copied',
          message: 'Password reset link copied to clipboard.',
        })
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#081526] select-none">
      <DemoBanner />
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-[#0D274D] rounded-2xl shadow-panel border border-[#1E4578] p-6 sm:p-10 text-[#F7FAFF]">
          <div className="text-center mb-6">
            <Link to="/" className="inline-block mb-3">
              <Logo variant="light" size="default" />
            </Link>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 mb-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Demo Account Recovery
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#F7FAFF]">Reset Demo Password</h2>
            <p className="text-xs text-[#94B4DB] mt-1">
              Educational simulation recovery flow for testing purposes.
            </p>
          </div>

          {isSubmitted ? (
            <div className="text-center py-2 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#F7FAFF]">Password Reset Ready</h3>
                <p className="text-xs text-[#94B4DB] mt-1">
                  Reset instructions have been generated for{' '}
                  <span className="font-bold text-[#F7FAFF]">{email}</span>.
                </p>
              </div>

              {/* Instant Token / Link Card for Demo Testing */}
              {resetData?.resetToken && (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-left space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                    <KeyRound className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span>Demo Mode Instant Access</span>
                  </div>
                  <p className="text-[11px] text-amber-200/90 leading-relaxed">
                    In this simulation, you can proceed directly without waiting for email delivery.
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={copyResetLink}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#081526] border border-amber-500/40 text-xs font-semibold text-amber-200 hover:bg-[#12325E] transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-400" /> Copy Direct Reset Link
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-[#081526] border border-[#1E4578] text-left">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-[#F7FAFF] mb-0.5">Security Notice</p>
                    <p className="text-[11px] text-[#94B4DB] leading-relaxed">
                      The reset link expires in 15 minutes. If an email service is configured, check your inbox and spam folder.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {resetData?.resetToken ? (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => navigate(`/reset-password?token=${encodeURIComponent(resetData.resetToken)}`)}
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Proceed to Reset Password Now
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full"
                    onClick={() => navigate('/reset-password')}
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    I Have My Reset Token
                  </Button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setResetData(null);
                    setEmail('');
                  }}
                  className="text-xs font-bold text-[#94B4DB] hover:text-white hover:underline py-1"
                >
                  Try a different email
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Simulation Advisory */}
              <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-100">Educational Portfolio Demo</p>
                  <p className="text-amber-200/90 leading-snug">
                    Enter the registered email of your simulation account to generate a reset link.
                  </p>
                </div>
              </div>

              {/* Error Alert with Quick Retry */}
              {error && (
                <div className="mb-4 p-3.5 rounded-xl bg-[#D62839]/15 border border-[#D62839]/40 text-xs text-rose-200 space-y-2">
                  <div className="font-semibold flex items-start gap-2">
                    <span className="text-[#D62839] font-bold">•</span>
                    <span className="flex-1">{error}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    {error.toLowerCase().includes('no account') ? (
                      <Link to="/register" className="font-bold text-white underline hover:text-amber-300">
                        Create an account with this email →
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmit}
                        className="font-bold text-white underline hover:text-amber-300 inline-flex items-center gap-1"
                      >
                        <RotateCw className="w-3 h-3" /> Retry request
                      </button>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Registered Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  icon={Mail}
                  required
                />

                {/* Cloud Wake-up Warning */}
                {isLoading && loadingDuration >= 3 && (
                  <div className="p-2.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-[11px] text-blue-200 flex items-center gap-2 animate-pulse">
                    <RotateCw className="w-3.5 h-3.5 animate-spin text-blue-400 flex-shrink-0" />
                    <span>
                      Connecting to server... ({loadingDuration}s) Free cloud tier spins up from sleep (~30-45s).
                    </span>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isLoading}
                >
                  Send Password Reset Link
                </Button>
              </form>

              {/* Quick Demo Accounts for Testing */}
              <div className="mt-5 pt-4 border-t border-[#1E4578]">
                <p className="text-[11px] font-semibold text-[#94B4DB] mb-2 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#D62839]" />
                  Quick Test with Demo Accounts:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemoAccount('retail.client@securebank.com')}
                    className="p-2 text-left rounded-lg bg-[#081526] border border-[#1E4578] hover:border-[#D62839] hover:bg-[#12325E] text-[11px] transition-all"
                  >
                    <p className="font-bold text-[#F7FAFF] truncate">Retail Client</p>
                    <p className="text-[10px] text-[#94B4DB] truncate">retail.client@securebank.com</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount('corporate.client@securebank.com')}
                    className="p-2 text-left rounded-lg bg-[#081526] border border-[#1E4578] hover:border-[#D62839] hover:bg-[#12325E] text-[11px] transition-all"
                  >
                    <p className="font-bold text-[#F7FAFF] truncate">Corporate Client</p>
                    <p className="text-[10px] text-[#94B4DB] truncate">corporate.client@securebank.com</p>
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-3 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#94B4DB] hover:text-white hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
