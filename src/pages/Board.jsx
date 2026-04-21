import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, PlusCircle, MapPin } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import BoardPin from '../components/board/BoardPin';
import ListingCard from '../components/listings/ListingCard';
import MapView from '../components/board/MapView';
import CategoryFilter from '../components/board/CategoryFilter';
import SearchBar from '../components/board/SearchBar';
import PostDetailModal from '../components/board/PostDetailModal';
import NewPostModal from '../components/board/NewPostModal';
import LocationSettingsModal from '../components/location/LocationSettingsModal';
import { loadUserLocation, saveUserLocation, isPostWithinRadius, geocodePostAddress, detectLocationByIP } from '@/lib/locationUtils';
import { Link } from 'react-router-dom';
import useScrollDirection from '@/hooks/useScrollDirection';
import usePullToRefresh from '@/hooks/usePullToRefresh';
import { useUserPreferences } from '@/context/UserPreferencesContext';

export default function Board() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [showNewPost, setShowNewPost] = useState(false);
  const [viewMode, setViewMode] = useState('board');
  const queryClient = useQueryClient();

  const [userLocation, setUserLocation] = useState(null);
  const [radius, setRadius] = useState(50);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const navVisible = useScrollDirection();
  const { prefs } = useUserPreferences();

  const GREEN_BG = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/d8bced01a_IMG_7537.jpg';
  const WHITE_BOARD_BG = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/e6e581452_IMG_7623.jpg';
  const BROWN_BOARD_BG = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/d620bac12_IMG_7619.jpeg';

  const BG_MAP = {
    green: { backgroundImage: `url(${GREEN_BG})`, backgroundSize: '400px', backgroundRepeat: 'repeat', backgroundAttachment: 'fixed' },
    whiteboard: { backgroundImage: `url(${WHITE_BOARD_BG})`, backgroundSize: '400px', backgroundRepeat: 'repeat', backgroundAttachment: 'fixed' },
    brownboard: { backgroundImage: `url(${BROWN_BOARD_BG})`, backgroundSize: '400px', backgroundRepeat: 'repeat', backgroundAttachment: 'fixed' },
    white: { background: '#f8f7f4' }
  };

  const boardBgStyle = !prefs ?
  BG_MAP.green :
  prefs.board_background === 'custom' && prefs.custom_background_url ?
  { backgroundImage: `url(${prefs.custom_background_url})`, backgroundSize: '400px', backgroundRepeat: 'repeat', backgroundAttachment: 'fixed' } :
  BG_MAP[prefs.board_background] || BG_MAP.green;

  const { pullDistance, refreshing, threshold } = usePullToRefresh(async () => {
    await queryClient.invalidateQueries({ queryKey: ['posts'] });
  });
  const navRef = useRef(null);
  const searchBarRef = useRef(null);
  const [navHeight, setNavHeight] = useState(64);
  const [searchBarHeight, setSearchBarHeight] = useState(88);

  useEffect(() => {
    const measure = () => {
      if (navRef.current) setNavHeight(navRef.current.offsetHeight);
      if (searchBarRef.current) setSearchBarHeight(searchBarRef.current.offsetHeight);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    const saved = loadUserLocation();
    if (saved) {
      setUserLocation(saved);
      setRadius(saved.radius || 50);
    } else {
      // Auto-detect via IP — no prompt, no modal
      detectLocationByIP().then((loc) => {
        if (loc) {
          saveUserLocation(loc);
          setUserLocation(loc);
          setRadius(loc.radius || 50);
        }
        // If IP detection fails, just show all posts (no radius filter)
      });
    }
  }, []);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: () => base44.entities.Post.list('-created_date', 200)
  });

  // Background-geocode posts that have an address but no lat/lng stored yet
  useEffect(() => {
    if (!posts.length) return;
    const ungeocoded = posts.filter((p) => !p.lat && !p.lng && (p.city || p.zip_code || p.street_address || p.location));
    if (ungeocoded.length === 0) return;
    const toProcess = ungeocoded.slice(0, 5);
    toProcess.forEach(async (post) => {
      try {
        const coords = await geocodePostAddress(post);
        if (coords) {
          await base44.entities.Post.update(post.id, { lat: coords.lat, lng: coords.lng });
          queryClient.invalidateQueries({ queryKey: ['posts'] });
        }
      } catch (_) {/* skip */}
    });
  }, [posts.length]);

  // Sort by repost_date if present, else created_date
  const sortedPosts = [...posts].sort((a, b) => {
    const dateA = a.repost_date ? new Date(a.repost_date) : new Date(a.created_date);
    const dateB = b.repost_date ? new Date(b.repost_date) : new Date(b.created_date);
    return dateB - dateA;
  });

  const filteredPosts = sortedPosts.
  filter((p) => !p.hidden).
  filter((p) => {
    if (category === 'all') return true;
    const cats = p.categories?.length ? p.categories : p.category ? [p.category] : [];
    return cats.includes(category);
  }).
  filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (p.title || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q) ||
      (p.contact_name || '').toLowerCase().includes(q));

  }).
  filter((p) => {
    if (!userLocation) return true;
    if (!p.lat || !p.lng) return true;
    return isPostWithinRadius(p, userLocation.lat, userLocation.lng, radius);
  });

  const handleLocationComplete = (loc) => {
    setUserLocation(loc);
    setRadius(loc.radius || 50);
    setShowOnboarding(false);
  };

  const handleRadiusChange = (r) => {
    setRadius(r);
    setUserLocation((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, radius: r };
      saveUserLocation(updated);
      return updated;
    });
  };

  return (
    <div className="min-h-screen" style={boardBgStyle}>

      {/* Pull-to-refresh indicator */}
      {(pullDistance > 0 || refreshing) &&
      <div
        className="fixed left-0 right-0 flex justify-center items-center z-[60] pointer-events-none transition-all"
        style={{ top: pullDistance > 0 ? pullDistance - 40 : 16 }}>
          <div className={`flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-md text-sm font-medium text-foreground transition-all ${refreshing ? 'opacity-100' : pullDistance >= threshold ? 'opacity-100' : 'opacity-60'}`}>
            <Loader2 className={`w-4 h-4 ${refreshing ? 'animate-spin text-primary' : 'text-muted-foreground'}`} />
            {refreshing ? 'Refreshing…' : pullDistance >= threshold ? 'Release to refresh' : 'Pull to refresh'}
          </div>
        </div>
      }

      {/* Peek-a-boo Navbar — fixed, slides out on scroll-down */}
      <div
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          transform: navVisible ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 0.3s ease',
          willChange: 'transform'
        }}>
        
        <Navbar viewMode={viewMode} onViewChange={setViewMode} navRef={navRef} noSticky />
      </div>

      {/* Sticky Search + Category bar */}
      <div
        ref={searchBarRef}
        className="fixed left-0 right-0 z-40 bg-background/90 border-b border-border"
        style={{
          top: navVisible ? navHeight : 0,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          transition: 'top 0.3s ease'
        }}>
        
        <div className="pr-4 pl-4 opacity-100 max-w-7xl sm:px-6 lg:px-8 space-y-2">

          {/* Row 1: Search (65%) + Location (35%) as a unified bar */}
          <div className="flex items-center rounded-xl border border-border overflow-hidden shadow-sm bg-card">
            <div style={{ flex: '0 0 65%' }} className="border-r border-border">
              <SearchBar value={search} onChange={setSearch} borderless />
            </div>
            <div style={{ flex: '0 0 35%' }}>
              {/* Location trigger button */}
              <button
                onClick={() => setShowOnboarding(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors w-full h-full px-4 py-2.5 hover:bg-primary/5 truncate">
                
                <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                <span className="truncate">{userLocation ? userLocation.label : 'Set location'}</span>
                {userLocation && <span className="text-primary/70 font-normal flex-shrink-0">· {radius} mi</span>}
              </button>
              
            </div>
          </div>

          {/* Row 2: Categories — full width */}
          <CategoryFilter active={category} onChange={setCategory} />
        </div>
      </div>

      {/* Spacer so content isn't hidden behind fixed bars */}
      <div style={{ height: navHeight + searchBarHeight }} />

      {/* Content */}
      <div className="mx-auto pb-24 px-4 py-8 opacity-100 max-w-7xl sm:px-6 lg:px-8">
        {isLoading ?
        <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div> :
        filteredPosts.length === 0 ?
        <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No posts found in this area.</p>
            <p className="text-sm text-muted-foreground mt-1">Try increasing your radius or changing location.</p>
          </div> :

        <div
          key={viewMode}
          style={{ animation: 'fadeIn 0.2s ease' }}>
          
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }`}</style>

            {viewMode === 'board' &&
          <div className="columns-2 sm:columns-3 lg:columns-4 gap-4">
                {filteredPosts.map((post, i) =>
            <div key={post.id} className="break-inside-avoid mb-4 pt-6">
                    <BoardPin post={post} index={i} onClick={setSelectedPost} />
                  </div>
            )}
              </div>
          }
            {viewMode === 'list' &&
          <div className="max-w-4xl space-y-3">
                <p className="text-sm text-muted-foreground mb-4">
                  {filteredPosts.length} listing{filteredPosts.length !== 1 ? 's' : ''}
                </p>
                {filteredPosts.map((post) =>
            <ListingCard key={post.id} post={post} onClick={setSelectedPost} />
            )}
              </div>
          }
            {viewMode === 'map' &&
          <MapView posts={filteredPosts} onSelectPost={setSelectedPost} />
          }
          </div>
        }
      </div>

      {/* Post count — shows when scrolling up */}
      {navVisible && filteredPosts.length > 0 &&
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-card/90 border border-border rounded-full px-4 py-1.5 shadow text-xs font-medium text-muted-foreground backdrop-blur-sm pointer-events-none">
          {filteredPosts.length} post{filteredPosts.length !== 1 ? 's' : ''}
        </div>
      }

      {/* Floating Submit Button */}
      <Link to="/submit">
        <button className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-3 rounded-full shadow-lg hover:shadow-xl transition-all text-sm font-semibold">
          <PlusCircle className="w-5 h-5" />
          <span className="font-extrabold">Post
</span>
        </button>
      </Link>

      <PostDetailModal post={selectedPost}
      open={!!selectedPost}
      onClose={() => setSelectedPost(null)}
      onClaimed={() => {setSelectedPost(null);queryClient.invalidateQueries({ queryKey: ['posts'] });}} />
      

      <NewPostModal
        open={showNewPost}
        onClose={() => setShowNewPost(false)}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ['posts'] })} />
      

      <LocationSettingsModal
        open={showOnboarding}
        isInitialSetup={!userLocation}
        userLocation={userLocation}
        radius={radius}
        onComplete={(loc) => {
          handleLocationComplete(loc);
          setShowOnboarding(false);
        }}
        onClose={() => setShowOnboarding(false)} />
      
      
    </div>);

}