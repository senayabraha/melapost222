import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Star, LogIn, Mail, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';

export default function StarLoginModal({ open, onClose, post, onStarred }) {
  const { navigateToLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleReset = () => {
    setEmail('');
    setLoading(false);
    setDone(false);
    setError('');
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes('@')) { setError('Please enter a valid email.'); return; }
    setLoading(true);
    setError('');

    // Check if already rated
    const existing = await base44.entities.PostStar.filter({ post_id: post.id, voter_email: trimmed });
    if (existing && existing.length > 0) {
      setError('This email has already rated this post.');
      setLoading(false);
      return;
    }

    const newCount = (post.star_count || 0) + 1;
    await Promise.all([
      base44.entities.Post.update(post.id, { star_count: newCount }),
      base44.entities.PostStar.create({ post_id: post.id, voter_email: trimmed }),
    ]);
    if (onStarred) onStarred(newCount);
    setLoading(false);
    setDone(true);
    setTimeout(handleClose, 1800);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 rounded-full bg-yellow-100 flex items-center justify-center">
              {done
                ? <CheckCircle2 className="w-7 h-7 text-green-500" />
                : <Star className="w-7 h-7 text-yellow-500 fill-yellow-400" />}
            </div>
          </div>
          <DialogTitle className="text-center">
            {done ? 'Thanks for your rating!' : 'Rate this Post'}
          </DialogTitle>
        </DialogHeader>

        {done ? (
          <p className="text-center text-sm text-muted-foreground mt-1">Your rating has been recorded.</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground text-center mt-1 mb-4">
              Enter your email to rate — one rating per post per email.
            </p>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    className="pl-9"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    required
                  />
                </div>
                <Button type="submit" disabled={loading} className="gap-1 bg-primary hover:bg-primary/90">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Star className="w-4 h-4 fill-current" />}
                  Rate
                </Button>
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
            </form>

            <div className="flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => { handleClose(); navigateToLogin(); }}
            >
              <LogIn className="w-4 h-4" />
              Log In / Create Account
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}