import React, { useState } from 'react';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function AccountSettings({ user }) {
  const [step, setStep] = useState('idle'); // idle | confirm | deleting | done
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setStep('deleting');
    setError('');
    const res = await base44.functions.invoke('deleteUserAccount', {});
    if (res?.data?.success) {
      setStep('done');
      setTimeout(() => base44.auth.logout('/'), 2000);
    } else {
      setError('Something went wrong. Please try again.');
      setStep('confirm');
    }
  };

  if (step === 'done') {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        Account deleted. Redirecting…
      </div>
    );
  }

  return (
    <div className="border border-destructive/30 rounded-xl p-5 bg-destructive/5 space-y-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-destructive text-sm">Delete Account</p>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            This permanently deletes your account, all your posts, reviews, and associated data. This action cannot be undone.
          </p>
        </div>
      </div>

      {step === 'idle' && (
        <button
          onClick={() => setStep('confirm')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-destructive text-destructive text-sm font-medium hover:bg-destructive hover:text-white transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Delete My Account
        </button>
      )}

      {step === 'confirm' && (
        <div className="space-y-3">
          <p className="text-xs text-foreground">
            Type <strong>DELETE</strong> to confirm:
          </p>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="DELETE"
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-destructive/40"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => { setStep('idle'); setConfirmText(''); }}
              className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={confirmText !== 'DELETE'}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive text-white text-sm font-medium hover:bg-destructive/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              Permanently Delete
            </button>
          </div>
        </div>
      )}

      {step === 'deleting' && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          Deleting your account…
        </div>
      )}
    </div>
  );
}