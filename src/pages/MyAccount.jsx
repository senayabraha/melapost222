import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '../components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { Loader2, LayoutGrid, Shield, Star, LogIn, EyeOff, Pencil, Check, X, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { CATEGORY_LABELS } from '@/lib/categories';
import PostDetailModal from '../components/board/PostDetailModal';
import AccountSettings from '../components/account/AccountSettings';

const TABS = [
  { id: 'listings', label: 'My Listings', icon: LayoutGrid },
  { id: 'claimed',  label: 'Claimed',     icon: Shield },
  { id: 'reviews',  label: 'Reviews',     icon: Star },
  { id: 'settings', label: 'Settings',    icon: Settings },
];

function StarDisplay({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(n => (
        <Star key={n} className={`w-3.5 h-3.5 ${n <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
      ))}
    </div>
  );
}

function PostCard({ post, onClick }) {
  return (
    <button
      onClick={() => onClick(post)}
      className="w-full text-left bg-card border border-border rounded-xl p-4 hover:shadow-md hover:border-primary/20 transition-all"
    >
      <div className="flex gap-3">
        {post.image_url && (
          <img src={post.image_url} alt={post.title} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-sm text-foreground truncate">{post.title}</h3>
            <div className="flex items-center gap-1 flex-shrink-0">
              {post.hidden && <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground"><EyeOff className="w-2.5 h-2.5 mr-0.5" />Hidden</Badge>}
              {post.claimed && <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-primary border-primary/30"><Shield className="w-2.5 h-2.5 mr-0.5" />Claimed</Badge>}
            </div>
          </div>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 mb-1.5">
            {CATEGORY_LABELS[post.category] || post.category}
          </Badge>
          {post.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">{post.description}</p>
          )}
          <p className="text-[11px] text-muted-foreground mt-1.5">
            {format(new Date(post.repost_date || post.created_date), 'MMM d, yyyy')}
          </p>
        </div>
      </div>
    </button>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <p className="text-sm font-semibold text-foreground line-clamp-1">{review.post_title || 'Listing'}</p>
          <StarDisplay rating={review.rating} />
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">
          {format(new Date(review.created_date), 'MMM d, yyyy')}
        </span>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
    </div>
  );
}

function ProfileHeader({ user, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState(user?.display_name || user?.full_name || '');
  const [bio, setBio] = useState(user?.bio || '');

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe({ display_name: displayName.trim(), bio: bio.trim() });
    setSaving(false);
    setEditing(false);
    if (onSaved) onSaved();
  };

  const handleCancel = () => {
    setDisplayName(user?.display_name || user?.full_name || '');
    setBio(user?.bio || '');
    setEditing(false);
  };

  const initial = (user?.display_name || user?.full_name || user?.email || '?').charAt(0).toUpperCase();

  return (
    <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl font-bold text-primary flex-shrink-0">
            {initial}
          </div>

          {/* Info or Edit form */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Display Name</label>
                  <input
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-border bg-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    maxLength={60}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bio</label>
                  <textarea
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-border bg-muted/30 text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Tell the community about yourself…"
                    rows={3}
                    maxLength={200}
                  />
                  <p className="text-[11px] text-muted-foreground text-right mt-0.5">{bio.length}/200</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-primary-foreground disabled:opacity-60 transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(145 55% 22%))' }}
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-border text-muted-foreground hover:bg-muted transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-foreground truncate">
                    {user?.display_name || user?.full_name || 'My Account'}
                  </h1>
                  <button
                    onClick={() => setEditing(true)}
                    className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors flex-shrink-0"
                    title="Edit profile"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                {user?.bio ? (
                  <p className="text-sm text-foreground/80 mt-2 leading-relaxed">{user.bio}</p>
                ) : (
                  <button
                    onClick={() => setEditing(true)}
                    className="text-xs text-primary hover:underline mt-1.5"
                  >
                    + Add a bio
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyAccount() {
  const { isAuthenticated, user, navigateToLogin } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('listings');
  const [selectedPost, setSelectedPost] = useState(null);

  const { data: ownedPosts = [], isLoading: loadingOwned, refetch: refetchOwned } = useQuery({
    queryKey: ['my-account-owned', user?.email],
    queryFn: () => base44.entities.Post.filter({ created_by: user.email }, '-created_date', 100),
    enabled: !!isAuthenticated && !!user,
  });

  const { data: claimedPosts = [], isLoading: loadingClaimed, refetch: refetchClaimed } = useQuery({
    queryKey: ['my-account-claimed', user?.email],
    queryFn: () => base44.entities.Post.filter({ owner_email: user.email }, '-created_date', 100),
    enabled: !!isAuthenticated && !!user,
  });

  const allPosts = React.useMemo(() => {
    const map = new Map();
    [...ownedPosts, ...claimedPosts].forEach(p => map.set(p.id, p));
    return Array.from(map.values());
  }, [ownedPosts, claimedPosts]);

  const { data: reviews = [], isLoading: loadingReviews } = useQuery({
    queryKey: ['my-account-reviews', user?.email],
    queryFn: () => base44.entities.Review.filter({ reviewer_email: user.email }, '-created_date', 100),
    enabled: !!isAuthenticated && !!user,
  });

  const refetchPosts = () => { refetchOwned(); refetchClaimed(); };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <LogIn className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Sign In to View Your Profile</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs">Access your listings, claimed businesses, and review history.</p>
          <button
            className="px-6 py-3 rounded-xl font-bold text-sm text-primary-foreground"
            style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(145 55% 22%))' }}
            onClick={() => navigateToLogin()}
          >
            Log In / Sign Up
          </button>
        </div>
      </div>
    );
  }

  const loadingPosts = loadingOwned || loadingClaimed;
  const myListings = allPosts.filter(p => !p.claimed);
  const claimedBusinesses = allPosts.filter(p => p.claimed);

  const tabData = { listings: myListings, claimed: claimedBusinesses, reviews };
  const isLoading = activeTab === 'reviews' ? loadingReviews : loadingPosts;
  const items = tabData[activeTab] || [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <ProfileHeader
        user={user}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ['me'] })}
      />

      {/* Stats */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Listings', value: myListings.length },
            { label: 'Claimed', value: claimedBusinesses.length },
            { label: 'Reviews', value: reviews.length },
          ].map(s => (
            <div key={s.label} className="bg-card border border-border rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-foreground">{loadingPosts || loadingReviews ? '–' : s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex border-b border-border">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const count = tabData[tab.id]?.length;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {!loadingPosts && !loadingReviews && count !== undefined && (
                  <span className={`ml-1 text-xs rounded-full px-1.5 py-0.5 ${activeTab === tab.id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="py-6 pb-20">
          {activeTab === 'settings' ? (
            <AccountSettings user={user} />
          ) : isLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-16">
              {activeTab === 'listings' && <LayoutGrid className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />}
              {activeTab === 'claimed' && <Shield className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />}
              {activeTab === 'reviews' && <Star className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" />}
              <p className="text-muted-foreground text-sm">
                {activeTab === 'listings' && "You haven't posted any listings yet."}
                {activeTab === 'claimed' && "You haven't claimed any businesses yet."}
                {activeTab === 'reviews' && "You haven't written any reviews yet."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTab === 'reviews'
                ? items.map(r => <ReviewCard key={r.id} review={r} />)
                : items.map(p => <PostCard key={p.id} post={p} onClick={setSelectedPost} />)
              }
            </div>
          )}
        </div>
      </div>

      <PostDetailModal
        post={selectedPost}
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        onClaimed={() => { setSelectedPost(null); refetchPosts(); }}
      />
    </div>
  );
}