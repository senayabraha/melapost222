import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Star, Calendar, MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/categories';
import { base44 } from '@/api/base44Client';
import ReportModal from './ReportModal';
import StarLoginModal from './StarLoginModal';
import { useAuth } from '@/lib/AuthContext';

// Maps each category to a distinct pin color
const CATEGORY_PIN_COLORS = {
  service: '#10b981', // emerald
  hiring: '#0ea5e9', // sky
  event: '#a855f7', // purple
  business: '#f59e0b', // amber
  restaurant: '#ef4444', // red
  cafe: '#b45309', // warm brown
  bar: '#f97316', // orange
  lounge: '#d946ef', // fuchsia
  roommate: '#ec4899', // pink
  rental: '#eab308', // yellow
  for_sale: '#06b6d4', // cyan
  real_estate: '#14b8a6', // teal
  community: '#6366f1', // indigo
  banking: '#84cc16', // lime
  travel: '#3b82f6', // blue
  tax_service: '#16a34a', // green
  document_prep: '#78716c', // stone
  market: '#8b5cf6', // violet
  venue: '#7c3aed', // violet
  decor_catering: '#0284c7', // sky-600
  charitable: '#0d9488', // teal-600
  other: '#94a3b8' // light slate
};

export default function BoardPin({ post, onClick, index, onStarred }) {
  const { isAuthenticated, user } = useAuth();
  const [reportOpen, setReportOpen] = useState(false);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [starring, setStarring] = useState(false);
  const [localStars, setLocalStars] = useState(post.star_count || 0);
  const [hasStarred, setHasStarred] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(post.image_url || null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);

  useEffect(() => {
    if (!post || post.image_url || !post.place_id) return;
    // Stagger requests based on index to avoid flooding the backend
    const delay = index % 10 * 300;
    const timer = setTimeout(() => {
      setLoadingPhoto(true);
      base44.functions.invoke('getBusinessPhoto', { place_id: post.place_id, max_width: 400 }).
      then((res) => {
        if (res?.photo_url) setPhotoUrl(res.photo_url);
      }).
      catch((err) => console.error('getBusinessPhoto error:', err)).
      finally(() => setLoadingPhoto(false));
    }, delay);
    return () => clearTimeout(timer);
  }, [post.place_id, post.image_url, index]);

  const primaryCategory = post.categories?.length ? post.categories[0] : post.category;
  const pinColor = CATEGORY_PIN_COLORS[primaryCategory] || '#94a3b8';
  const rotation = (index % 5 - 2) * 1.5;
  const gradId = `pinGrad-${post.id}`;

  const handleStar = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {setLoginPrompt(true);return;}
    if (starring || hasStarred) return;

    // Check if user already starred this post
    const existing = await base44.entities.PostStar.filter({ post_id: post.id, voter_email: user.email });
    if (existing && existing.length > 0) {setHasStarred(true);return;}

    // Optimistic update: increment immediately
    const newCount = localStars + 1;
    setLocalStars(newCount);
    setHasStarred(true);

    setStarring(true);
    // Persist optimistic update in background
    await Promise.all([
    base44.entities.Post.update(post.id, { star_count: newCount }),
    base44.entities.PostStar.create({ post_id: post.id, voter_email: user.email })]
    ).catch(() => {
      // Rollback on error
      setLocalStars(localStars);
      setHasStarred(false);
    });
    if (onStarred) onStarred(newCount);
    setStarring(false);
  };

  const handleReport = (e) => {
    e.stopPropagation();
    setReportOpen(true);
  };

  return (
    <>
      <div
        onClick={() => onClick(post)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group relative w-full text-left cursor-pointer"
        style={{
          transform: `rotate(${rotation}deg) translateY(${hovered ? '-4px' : '0'})`,
          transition: 'transform 0.3s ease'
        }}>
        
        {/* Realistic Pin */}
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-10 group-hover:scale-110 transition-transform" style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.4))' }}>
          <svg width="24" height="32" viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id={gradId} x1="12" y1="1" x2="12" y2="32" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="white" stopOpacity="0.15" />
                <stop offset="100%" stopColor="black" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <ellipse cx="12" cy="31" rx="4" ry="1.5" fill="black" fillOpacity="0.15" />
            <path d="M12 1C6.477 1 2 5.477 2 11c0 8.5 10 21 10 21S22 19.5 22 11C22 5.477 17.523 1 12 1z" fill={pinColor} />
            <path d="M12 1C6.477 1 2 5.477 2 11c0 8.5 10 21 10 21S22 19.5 22 11C22 5.477 17.523 1 12 1z" fill={`url(#${gradId})`} />
            <ellipse cx="9" cy="7.5" rx="2.8" ry="3.5" fill="white" fillOpacity="0.35" transform="rotate(-15 9 7.5)" />
            <circle cx="12" cy="11" r="4" fill="white" fillOpacity="0.92" />
          </svg>
        </div>

        {/* Card */}
        {photoUrl ? (
        /* ── Image-only "gallery" card ── */
        <div className="relative bg-card rounded-lg border border-border shadow-sm group-hover:shadow-lg transition-all overflow-hidden mt-2">
            <img
            src={photoUrl}
            alt={post.title}
            className="w-full object-cover group-hover:scale-105 transition-transform duration-500" />
          
            {/* Floating top row: category badges + 3-dot menu */}
            <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
              <div className="flex flex-wrap gap-1 pointer-events-auto">
                {(post.categories?.length ? post.categories : [post.category]).map((cat) =>
              <Badge key={cat} variant="outline" className={`text-[10px] px-1.5 py-0 backdrop-blur-sm ${CATEGORY_COLORS[cat] || 'bg-slate-100 text-slate-700 border-slate-300'}`}>
                    {CATEGORY_LABELS[cat] || cat}
                  </Badge>
              )}
              </div>
              <button
              onClick={handleReport}
              className="w-6 h-6 flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors text-muted-foreground pointer-events-auto">
              
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
            </div>
            {/* Floating bottom row: star rating */}
            <div className="absolute bottom-2 left-2 pointer-events-none">
              <button
              onClick={handleStar}
              title={hasStarred ? 'Already rated' : 'Rate this post'}
              className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-background/80 backdrop-blur-sm transition-colors pointer-events-auto ${hasStarred ? 'text-yellow-400 cursor-default' : 'text-yellow-500 hover:text-yellow-600'}`}>
              
                <Star className={`w-3.5 h-3.5 ${hasStarred ? 'fill-yellow-400 text-yellow-400' : 'fill-yellow-400 text-yellow-400'}`} />
                <span>{localStars}</span>
              </button>
            </div>
          </div>) : loadingPhoto ? (

        /* ── Loading card ── */
        <div className="relative bg-card rounded-lg border border-border shadow-sm group-hover:shadow-lg transition-all overflow-hidden mt-2 h-40 flex items-center justify-center">
          <div className="animate-spin">
            <div className="w-5 h-5 border-2 border-muted-foreground border-t-primary rounded-full" />
          </div>
        </div>) : (

        /* ── Text card (no image) ── */
        <div className="bg-card rounded-lg border border-border shadow-sm group-hover:shadow-lg transition-all overflow-hidden mt-2">
            <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
              <span className="text-gray-400 text-sm">No photo available</span>
            </div>
            <div className="p-4 pb-2">
              <h3 className="font-semibold text-sm line-clamp-2 text-foreground mb-2">{post.title}</h3>
              {post.description &&
            <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{post.description}</p>
            }
            </div>
            <div className="p-3 pt-2 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {(post.categories?.length ? post.categories : [post.category]).map((cat) =>
                <Badge key={cat} variant="outline" className={`text-[10px] px-1.5 py-0 ${CATEGORY_COLORS[cat] || ''}`}>
                      {CATEGORY_LABELS[cat] || cat}
                    </Badge>
                )}
                </div>
                {post.event_date &&
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(post.event_date), 'MMM d')}
                  </span>
              }
              </div>
              <div className="flex items-center justify-between pt-1">
                <button
                onClick={handleStar}
                title={hasStarred ? 'Already rated' : 'Rate this post'}
                className={`flex items-center gap-1 text-[11px] transition-colors font-medium ${hasStarred ? 'text-yellow-400 cursor-default' : 'text-yellow-500 hover:text-yellow-600'}`}>
                
                  <Star className={`w-3.5 h-3.5 ${hasStarred ? 'fill-yellow-400 text-yellow-400' : 'fill-yellow-400 text-yellow-400'}`} />
                  <span>{localStars}</span>
                </button>
                <button
                onClick={handleReport}
                className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground">
                
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>)
        }
      </div>

      <ReportModal post={post} open={reportOpen} onClose={() => setReportOpen(false)} />
      <StarLoginModal
        open={loginPrompt}
        onClose={() => setLoginPrompt(false)}
        post={post}
        onStarred={(newCount) => {setLocalStars(newCount);setHasStarred(true);setLoginPrompt(false);if (onStarred) onStarred(newCount);}} />
      
    </>);

}