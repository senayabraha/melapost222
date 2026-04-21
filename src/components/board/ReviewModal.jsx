import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Star, Loader2, LogIn, X, MessageSquare } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { format } from 'date-fns';

function StarPicker({ value, onChange, readonly = false }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange(n)}
          onMouseEnter={() => !readonly && setHover(n)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={`transition-transform ${!readonly ? 'hover:scale-110 cursor-pointer' : 'cursor-default'}`}
        >
          <Star
            className={`w-6 h-6 transition-colors ${
              n <= (hover || value) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ReviewModal({ post, open, onClose }) {
  const { isAuthenticated, user, navigateToLogin } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  useEffect(() => {
    if (!open || !post) return;
    setLoadingReviews(true);
    setSubmitted(false);
    setRating(0);
    setBody('');
    base44.entities.Review.filter({ post_id: post.id }).then(data => {
      setReviews(data || []);
      if (isAuthenticated && user) {
        setAlreadyReviewed((data || []).some(r => r.reviewer_email === user.email));
      }
      setLoadingReviews(false);
    });
  }, [open, post?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return;
    setSubmitting(true);
    const review = await base44.entities.Review.create({
      post_id: post.id,
      post_title: post.title,
      reviewer_name: user.full_name || user.email,
      reviewer_email: user.email,
      rating,
      body,
    });
    setReviews(prev => [review, ...prev]);
    setAlreadyReviewed(true);
    setSubmitted(true);
    setSubmitting(false);
  };

  if (!open) return null;

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-card w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[90vh]"
        style={{ animation: 'slideUp 0.25s cubic-bezier(0.16,1,0.3,1)' }}
        onClick={e => e.stopPropagation()}
      >
        <style>{`@keyframes slideUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:none; } }`}</style>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div>
            <h2 className="font-bold text-foreground text-base">Reviews</h2>
            <p className="text-xs text-muted-foreground truncate max-w-[220px]">{post.title}</p>
          </div>
          <div className="flex items-center gap-3">
            {avgRating && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-bold text-foreground">{avgRating}</span>
                <span className="text-xs text-muted-foreground">({reviews.length})</span>
              </div>
            )}
            <button onClick={onClose} className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-95 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Write review section */}
        <div className="px-5 py-4 border-b border-border flex-shrink-0">
          {!isAuthenticated ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Sign in to leave a review</p>
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-primary-foreground"
                style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(145 55% 22%))' }}
                onClick={() => { onClose(); navigateToLogin(); }}
              >
                <LogIn className="w-3.5 h-3.5" /> Log In
              </button>
            </div>
          ) : alreadyReviewed && !submitted ? (
            <p className="text-sm text-muted-foreground text-center py-1">You've already reviewed this post.</p>
          ) : submitted ? (
            <div className="flex items-center gap-2 text-sm text-primary font-medium">
              <Star className="w-4 h-4 fill-primary text-primary" /> Thanks for your review!
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Your Rating</p>
                <StarPicker value={rating} onChange={setRating} />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Your Review</p>
                <textarea
                  className="w-full px-3 py-2.5 border border-border rounded-xl text-sm bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
                  rows={3}
                  placeholder="Share your experience with this business..."
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting || rating === 0}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-primary-foreground flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(145 55% 22%))' }}
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                {submitting ? 'Posting...' : 'Post Review'}
              </button>
            </form>
          )}
        </div>

        {/* Reviews list */}
        <div className="overflow-y-auto flex-1 px-5 py-3 space-y-4">
          {loadingReviews ? (
            <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No reviews yet. Be the first!</p>
            </div>
          ) : (
            reviews.map(review => (
              <div key={review.id} className="border-b border-border pb-4 last:border-0">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{review.reviewer_name || 'Anonymous'}</p>
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {[1,2,3,4,5].map(n => (
                        <Star key={n} className={`w-3 h-3 ${n <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {format(new Date(review.created_date), 'MMM d, yyyy')}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}