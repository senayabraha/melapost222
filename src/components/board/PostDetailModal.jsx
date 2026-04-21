import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { X, Calendar, MapPin, Phone, Mail, User, Clock, Globe, Instagram, Facebook, Youtube, MessageSquare, Pencil, Loader2, ShieldCheck } from 'lucide-react';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/categories';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import ReviewModal from './ReviewModal';
import ClaimModal from './ClaimModal';
import ImageLightbox from './ImageLightbox';
import { base44 } from '@/api/base44Client';

export default function PostDetailModal({ post, open, onClose, onClaimed }) {
  const { user, isAuthenticated } = useAuth();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [businessPhoto, setBusinessPhoto] = useState(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);

  const isOwner = isAuthenticated && user && post && (
    post.owner_email === user.email || post.created_by === user.email
  );

  const showClaimButton = post && post.posted_by === 'admin' && !post.is_claimed && !isOwner;

  // Fetch business photo if place_id exists and no image_url
  useEffect(() => {
    if (!post || post.image_url || !post.place_id) return;
    setLoadingPhoto(true);
    base44.functions.invoke('getBusinessPhoto', { place_id: post.place_id, max_width: 800 })
      .then(res => {
        console.log('getBusinessPhoto response:', res);
        if (res?.photo_url) setBusinessPhoto(res.photo_url);
      })
      .catch(err => console.error('getBusinessPhoto error:', err))
      .finally(() => setLoadingPhoto(false));
  }, [post?.id, post?.image_url, post?.place_id]);

  if (!open || !post) return null;

  const hasSocial = post.website_url || post.instagram_url || post.facebook_url || post.tiktok_url || post.youtube_url;
  const fullAddress = [post.street_address, post.city, post.state, post.zip_code].filter(Boolean).join(', ') || post.location;

  return ReactDOM.createPortal(
    <>
      <style>{`@keyframes modalSlideUp { from { opacity:0; transform:translateY(16px) scale(0.98); } to { opacity:1; transform:none; } }`}</style>

      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        style={{ zIndex: 40 }}
        onClick={onClose}
      />

      {/* Modal content */}
      <div
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-card rounded-2xl shadow-2xl"
        style={{ zIndex: 50, animation: 'modalSlideUp 0.22s cubic-bezier(0.16,1,0.3,1)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 active:scale-95 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 space-y-4">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-2 pr-10">
              <Badge variant="outline" className={`text-xs ${CATEGORY_COLORS[post.category] || ''}`}>
                {CATEGORY_LABELS[post.category] || post.category}
              </Badge>
              {post.event_date && (
                <Badge variant="outline" className="text-xs gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(post.event_date), 'MMM d, yyyy')}
                </Badge>
              )}
            </div>
            <h2 className="text-xl font-bold text-foreground pr-10">{post.title}</h2>
          </div>

          {/* Image */}
          <div className="rounded-xl overflow-hidden border border-border bg-muted">
            {post.image_url ? (
              <img
                src={post.image_url}
                alt={post.title}
                className="w-full object-contain max-h-80 cursor-zoom-in"
                onClick={() => setLightboxOpen(true)}
              />
            ) : loadingPhoto ? (
              <div className="w-full h-80 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : businessPhoto ? (
              <img
                src={businessPhoto}
                alt={post.title}
                className="w-full object-cover max-h-80 cursor-zoom-in"
                onClick={() => setLightboxOpen(true)}
              />
            ) : (
              <div className="w-full h-80 bg-gray-100 flex items-center justify-center">
                <span className="text-gray-400 text-sm">No photo available</span>
              </div>
            )}
          </div>

          {/* Description */}
          {post.description && (
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{post.description}</p>
          )}

          {/* Contact Info */}
          <div className="space-y-2 pt-2 border-t border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact Info</p>
            {post.contact_name && (
              <div className="flex items-center gap-2 text-sm"><User className="w-4 h-4 text-muted-foreground flex-shrink-0" /><span>{post.contact_name}</span></div>
            )}
            {post.contact_phone && (
              <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" /><a href={`tel:${post.contact_phone}`} className="text-primary hover:underline">{post.contact_phone}</a></div>
            )}
            {post.contact_email && (
              <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" /><a href={`mailto:${post.contact_email}`} className="text-primary hover:underline">{post.contact_email}</a></div>
            )}
            {fullAddress && (
              <div className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" /><span>{fullAddress}</span></div>
            )}
          </div>

          {/* Social Media */}
          {hasSocial && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Social Media</p>
              <div className="flex flex-wrap gap-3">
                {post.website_url && (
                  <a href={post.website_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                    <Globe className="w-4 h-4" /> Website
                  </a>
                )}
                {post.instagram_url && (
                  <a href={post.instagram_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                    <Instagram className="w-4 h-4" /> Instagram
                  </a>
                )}
                {post.facebook_url && (
                  <a href={post.facebook_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                    <Facebook className="w-4 h-4" /> Facebook
                  </a>
                )}
                {post.tiktok_url && (
                  <a href={post.tiktok_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                    <span className="text-xs font-bold">TT</span> TikTok
                  </a>
                )}
                {post.youtube_url && (
                  <a href={post.youtube_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                    <Youtube className="w-4 h-4" /> YouTube
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between pt-2 flex-wrap gap-2 border-t border-border">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              Posted {format(new Date(post.created_date), 'MMM d, yyyy')}
            </div>
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors cursor-pointer"
                onClick={() => setReviewOpen(true)}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Reviews
              </button>
              {showClaimButton && (
                <button
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
                  onClick={() => setClaimOpen(true)}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Claim this Business
                </button>
              )}
              {isOwner && (
                <Link
                  to={`/edit-post/${post.id}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/30 text-xs font-medium text-primary hover:bg-primary/5 transition-colors cursor-pointer"
                  onClick={onClose}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Manage Listing
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <ReviewModal
        post={post}
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
      />

      <ClaimModal
        post={post}
        open={claimOpen}
        onClose={() => setClaimOpen(false)}
        onClaimed={() => {
          setClaimOpen(false);
          if (onClaimed) onClaimed();
          onClose();
        }}
      />

      <ImageLightbox
        images={[post.image_url || businessPhoto].filter(Boolean)}
        startIndex={0}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </>,
    document.body
  );
}