import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Eye, EyeOff, Trash2, RotateCcw, PlusCircle, Pencil, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import Navbar from '../components/layout/Navbar';
import { CATEGORY_LABELS } from '@/lib/categories';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog';

export default function MyPosts() {
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const queryClient = useQueryClient();
  const [loadingId, setLoadingId] = useState(null);
  const [sortBy, setSortBy] = useState('date_desc');

  const { data: ownedPosts = [], isLoading: loadingOwned } = useQuery({
    queryKey: ['my-posts-owned'],
    queryFn: () => base44.entities.Post.filter({ created_by: user?.email }, '-created_date', 100),
    enabled: !!user?.email,
  });

  const { data: claimedPosts = [], isLoading: loadingClaimed } = useQuery({
    queryKey: ['my-posts-claimed'],
    queryFn: () => base44.entities.Post.filter({ owner_email: user?.email }, '-created_date', 100),
    enabled: !!user?.email,
  });

  // Merge and deduplicate by id
  const rawPosts = React.useMemo(() => {
    const map = new Map();
    [...ownedPosts, ...claimedPosts].forEach(p => map.set(p.id, p));
    return Array.from(map.values());
  }, [ownedPosts, claimedPosts]);

  const isLoading = loadingOwned || loadingClaimed;

  const posts = [...rawPosts].sort((a, b) => {
    if (sortBy === 'date_desc') return new Date(b.created_date) - new Date(a.created_date);
    if (sortBy === 'date_asc') return new Date(a.created_date) - new Date(b.created_date);
    if (sortBy === 'alpha_asc') return (a.title || '').localeCompare(b.title || '');
    if (sortBy === 'alpha_desc') return (b.title || '').localeCompare(a.title || '');
    return 0;
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-24 text-center">
          <h2 className="text-2xl font-bold mb-3">Sign In Required</h2>
          <p className="text-muted-foreground mb-6">Log in to manage your posts.</p>
          <Button onClick={() => navigateToLogin()} className="bg-primary hover:bg-primary/90">Log In</Button>
        </div>
      </div>
    );
  }

  const handleToggleHide = async (post) => {
    setLoadingId(post.id);
    await base44.entities.Post.update(post.id, { hidden: !post.hidden });
    queryClient.invalidateQueries({ queryKey: ['my-posts-owned'] });
    queryClient.invalidateQueries({ queryKey: ['my-posts-claimed'] });
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    setLoadingId(null);
  };

  const handleDelete = async (post) => {
    setLoadingId(post.id);
    await base44.entities.Post.delete(post.id);
    queryClient.invalidateQueries({ queryKey: ['my-posts-owned'] });
    queryClient.invalidateQueries({ queryKey: ['my-posts-claimed'] });
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    setLoadingId(null);
  };

  const handleRepost = async (post) => {
    setLoadingId(post.id);
    await base44.entities.Post.update(post.id, {
      hidden: false,
      repost_date: new Date().toISOString(),
    });
    queryClient.invalidateQueries({ queryKey: ['my-posts-owned'] });
    queryClient.invalidateQueries({ queryKey: ['my-posts-claimed'] });
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    setLoadingId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-2xl font-bold text-foreground">My Posts</h2>
              <p className="text-muted-foreground mt-1 text-sm">Manage your community board listings.</p>
            </div>
            <Link to="/submit">
              <Button className="gap-2 bg-primary hover:bg-primary/90">
                <PlusCircle className="w-4 h-4" /> New Post
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Sort Controls */}
        {rawPosts.length > 1 && (
          <div className="flex items-center gap-2 mb-5">
            <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date_desc">Newest First</SelectItem>
                <SelectItem value="date_asc">Oldest First</SelectItem>
                <SelectItem value="alpha_asc">A → Z</SelectItem>
                <SelectItem value="alpha_desc">Z → A</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">You haven't posted anything yet.</p>
            <Link to="/submit" className="mt-4 inline-block">
              <Button className="bg-primary hover:bg-primary/90 mt-3">Create Your First Post</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className={`bg-card rounded-xl border border-border p-4 flex gap-4 items-start ${post.hidden ? 'opacity-60' : ''}`}>
                {post.image_url && (
                  <img src={post.image_url} alt={post.title} className="w-16 h-16 object-cover rounded-lg flex-shrink-0 border border-border" />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-foreground line-clamp-1">{post.title}</h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge variant="outline" className="text-[10px]">
                      {CATEGORY_LABELS[post.category] || post.category}
                    </Badge>
                    {post.hidden && <Badge variant="secondary" className="text-[10px]">Hidden</Badge>}
                    <span className="text-[11px] text-muted-foreground">⭐ {post.star_count || 0}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                    <span className="text-[11px] text-muted-foreground">
                      📅 <span className="font-medium">Post Date:</span> {format(new Date(post.created_date), 'MMM d, yyyy')}
                    </span>
                    <span className={`text-[11px] ${post.repost_date ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                      🔁 <span className="font-medium">Renewal Date:</span> {post.repost_date ? format(new Date(post.repost_date), 'MMM d, yyyy h:mm a') : '—'}
                    </span>
                  </div>

                  {post.description && (
                    <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{post.description}</p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs gap-1"
                      disabled={loadingId === post.id}
                      onClick={() => handleToggleHide(post)}
                    >
                      {post.hidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {post.hidden ? 'Unhide' : 'Hide'}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs gap-1"
                      disabled={loadingId === post.id}
                      onClick={() => handleRepost(post)}
                    >
                      {loadingId === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
                      Repost
                    </Button>

                    <Link to={`/edit-post/${post.id}`}>
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                        <Pencil className="w-3 h-3" /> Edit
                      </Button>
                    </Link>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1 text-destructive hover:text-destructive border-destructive/30">
                          <Trash2 className="w-3 h-3" /> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this post?</AlertDialogTitle>
                          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={() => handleDelete(post)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}