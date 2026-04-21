import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import Navbar from '../components/layout/Navbar';
import CategoryFilter from '../components/board/CategoryFilter';
import ListingCard from '../components/listings/ListingCard';
import PostDetailModal from '../components/board/PostDetailModal';
import NewPostModal from '../components/board/NewPostModal';

export default function Listings() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const queryClient = useQueryClient();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: () => base44.entities.Post.list('-created_date', 200),
  });

  const filteredPosts = posts.filter(p => {
    if (p.hidden) return false;
    const categoryMatch = category === 'all' || p.category === category;
    const searchMatch = !search || 
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.contact_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar onNewPost={() => setShowNewPost(true)} />

      {/* Header */}
      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            All Listings
          </h2>
          <p className="text-muted-foreground mt-1">
            Browse all community posts with full details
          </p>

          {/* Search */}
          <div className="relative mt-5 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search listings..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mt-4">
            <CategoryFilter active={category} onChange={setCategory} />
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No listings found.</p>
            {search && (
              <p className="text-sm text-muted-foreground mt-1">Try a different search term.</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground mb-4">{filteredPosts.length} listing{filteredPosts.length !== 1 ? 's' : ''}</p>
            {filteredPosts.map((post) => (
              <ListingCard key={post.id} post={post} onClick={setSelectedPost} />
            ))}
          </div>
        )}
      </div>

      <PostDetailModal
        post={selectedPost}
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
      />

      <NewPostModal
        open={showNewPost}
        onClose={() => setShowNewPost(false)}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ['posts'] })}
      />
    </div>
  );
}