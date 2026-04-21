import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { X, Loader2, CheckCircle2, ShieldCheck, Building2, Phone, Mail, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

function OtpInput({ value, onChange }) {
  const refs = useRef([]);
  const digits = value.padEnd(6, ' ').split('');

  const handleChange = (e, i) => {
    const ch = e.target.value.replace(/\D/g, '').slice(-1);
    if (!ch) return;
    const arr = value.padEnd(6, ' ').split('');
    arr[i] = ch;
    onChange(arr.join('').replace(/ /g, '').slice(0, 6));
    if (i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (e, i) => {
    if (e.key === 'Backspace') {
      onChange(value.slice(0, i) || value.slice(0, -1));
      if (i > 0) refs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const p = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (p) {
      onChange(p);
      refs.current[Math.min(p.length, 5)]?.focus();
    }
    e.preventDefault();
  };

  return (
    <div className="flex gap-2 justify-center">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className="w-12 h-14 text-center text-2xl font-bold border border-input rounded-lg bg-transparent text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
          maxLength={1}
          value={digits[i].trim()}
          inputMode="numeric"
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKey(e, i)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  );
}

function unwrap(res) {
  return res?.data ?? res ?? {};
}

export default function ClaimModal({ post, open, onClose, onClaimed }) {
  const { user } = useAuth();
  const [step, setStep] = useState(0); // 0=contact, 1=verify, 2=success
  const [contact, setContact] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('email');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [voiceLoading, setVoiceLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (user?.email && post?.contact_email) setContact(user.email);
      else setContact('');
    } else {
      setStep(0);
      setOtp('');
      setError('');
      setResendCount(0);
      setResendTimer(0);
    }
  }, [open, user, post]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const sendCode = async () => {
    setError('');
    setLoading(true);
    try {
      const data = unwrap(
        await base44.functions.invoke('sendClaimCode', {
          postId: post.id,
          contact: contact.trim(),
        })
      );
      if (data.error) {
        setError(data.error);
        return;
      }
      if (!data.match) {
        setError('This email or phone number does not match the contact on file for this listing.');
        return;
      }
      setDeliveryMethod(data.deliveryMethod === 'sms' ? 'sms' : 'email');
      setResendTimer(30);
      setStep(1);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    if (resendCount >= 3 || resendTimer > 0) return;
    setError('');
    setLoading(true);
    try {
      const data = unwrap(
        await base44.functions.invoke('resendClaimCode', { postId: post.id })
      );
      if (data.error) {
        setError(data.error);
        return;
      }
      setResendCount((c) => c + 1);
      setResendTimer(30);
    } catch (err) {
      console.error(err);
      setError('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const requestVoiceCall = async () => {
    if (resendCount >= 3) return;
    setError('');
    setVoiceLoading(true);
    try {
      const data = unwrap(
        await base44.functions.invoke('sendVoiceClaimCode', { postId: post.id })
      );
      if (data.error) {
        setError(data.error);
        return;
      }
      setResendCount((c) => c + 1);
      setResendTimer(30);
    } catch (err) {
      console.error(err);
      setError('Failed to place call. Please try again.');
    } finally {
      setVoiceLoading(false);
    }
  };

  const verifyCode = async () => {
    setError('');
    setLoading(true);
    try {
      const data = unwrap(
        await base44.functions.invoke('verifyClaimCode', {
          postId: post.id,
          code: otp,
        })
      );
      if (!data.valid) {
        setError(data.error || 'Invalid or expired code.');
        return;
      }
      setStep(2);
      if (onClaimed) onClaimed();
    } catch (err) {
      console.error(err);
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!open || !post) return null;

  const stepDots = [0, 1];

  return ReactDOM.createPortal(
    <>
      <style>{`@keyframes claimSlideUp { from { opacity:0; transform:translateY(16px) scale(0.98); } to { opacity:1; transform:none; } }`}</style>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        style={{ zIndex: 60 }}
        onClick={() => step < 2 && onClose()}
      />
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card rounded-2xl shadow-2xl border border-border overflow-hidden"
        style={{ zIndex: 70, animation: 'claimSlideUp 0.22s cubic-bezier(0.16,1,0.3,1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 pb-4 border-b border-border">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-0.5">
                  {step === 0
                    ? 'Step 1 of 2 — Contact'
                    : step === 1
                    ? 'Step 2 of 2 — Verify'
                    : 'Complete'}
                </p>
                <h2 className="text-lg font-bold text-foreground leading-tight">
                  {step === 0
                    ? 'Claim Business Ownership'
                    : step === 1
                    ? `Verify Your ${deliveryMethod === 'email' ? 'Email' : 'Phone'}`
                    : "You're Now the Owner!"}
                </h2>
              </div>
            </div>
            {step < 2 && (
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {step < 2 && (
            <div className="flex gap-2 mt-4">
              {stepDots.map((i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                    i <= step ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="p-6 space-y-4">
          {step < 2 && (
            <div className="flex items-center gap-3 bg-muted/50 rounded-xl p-3 border border-border">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{post.title}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {post.contact_email || post.contact_phone || 'Business Listing'}
                </p>
              </div>
            </div>
          )}

          {step === 0 && (
            <>
              <p className="text-sm text-muted-foreground">
                Enter the email or phone number used when this listing was created to verify you're the business owner.
              </p>
              <div className="space-y-1.5">
                <Label>Business Email or Phone Number</Label>
                <Input
                  autoFocus
                  placeholder="owner@business.com or +1 555 000 1234"
                  value={contact}
                  onChange={(e) => { setContact(e.target.value); setError(''); }}
                  className={error ? 'border-destructive focus-visible:ring-destructive' : ''}
                />
                <p className="text-xs text-muted-foreground">Must match the contact registered for this listing.</p>
              </div>
              {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                  ⚠ {error}
                </div>
              )}
              <div className="flex flex-col gap-2 pt-1">
                <Button onClick={sendCode} disabled={loading || !contact.trim()} className="w-full bg-primary hover:bg-primary/90">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</> : 'Send Verification Code →'}
                </Button>
                <Button variant="ghost" onClick={onClose} disabled={loading} className="w-full">Cancel</Button>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground">
                We sent a 6-digit code to{' '}
                <span className="font-medium text-foreground">{contact}</span> via{' '}
                {deliveryMethod === 'email' ? 'email' : 'SMS'}. Enter it below.
              </p>
              <div className="space-y-2">
                <Label className="block text-center">6-digit verification code</Label>
                <OtpInput value={otp} onChange={(v) => { setOtp(v); setError(''); }} />
              </div>
              {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                  ⚠ {error}
                </div>
              )}
              <div className="flex flex-col gap-2 pt-1">
                <Button onClick={verifyCode} disabled={loading || otp.length < 6} className="w-full bg-primary hover:bg-primary/90">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : '✓ Verify & Claim Listing'}
                </Button>

                <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-2">
                  <p className="text-xs text-muted-foreground text-center">Didn't receive it?</p>
                  {resendCount >= 3 ? (
                    <p className="text-xs text-destructive text-center">Max attempts reached</p>
                  ) : resendTimer > 0 ? (
                    <p className="text-xs text-muted-foreground text-center">Resend available in {resendTimer}s</p>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resendCode}
                        disabled={loading || voiceLoading}
                        className="flex-1 gap-1.5 text-xs"
                      >
                        {deliveryMethod === 'email' ? (
                          <><Mail className="w-3.5 h-3.5" /> Resend Email</>
                        ) : (
                          <><Phone className="w-3.5 h-3.5" /> Resend SMS</>
                        )}
                      </Button>
                      {deliveryMethod === 'sms' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={requestVoiceCall}
                          disabled={loading || voiceLoading}
                          className="flex-1 gap-1.5 text-xs"
                        >
                          {voiceLoading ? (
                            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Calling…</>
                          ) : (
                            <><PhoneCall className="w-3.5 h-3.5" /> Call Me Instead</>
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground text-center">{3 - resendCount} attempt(s) remaining</p>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setStep(0); setOtp(''); setError(''); }}
                  className="w-full"
                >
                  ← Back
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground mb-1">Listing Claimed!</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You have successfully claimed{' '}
                  <span className="font-medium text-foreground">{post.title}</span>. You can now edit, manage, and promote your listing.
                </p>
              </div>
              <div className="w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm text-primary">
                🔐 Your ownership is verified and recorded. Full management access is now active.
              </div>
              <Button onClick={onClose} className="w-full bg-primary hover:bg-primary/90">Manage My Listing</Button>
            </div>
          )}
        </div>
      </div>
    </>,
    document.body
  );
}