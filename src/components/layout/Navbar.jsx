import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import AppearanceModal from '@/components/settings/AppearanceModal';
import ViewToggle from '@/components/board/ViewToggle';
import { useTabStackRouter } from './TabStackRouter';


const LOGO_URL = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/82a43b7b4_IMG_7275.jpeg';

export default function Navbar({ viewMode, onViewChange, navRef, noSticky = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { handleBack, getTabRoot } = useTabStackRouter();
  const { isAuthenticated, user, logout, navigateToLogin } = useAuth();
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  const tabRoot = getTabRoot(location.pathname);
  const isRootPage = location.pathname === tabRoot || location.pathname === '/';

  return (
    <>
    <header
        ref={navRef}
        className={`w-full bg-background/90 border-b border-border pt-[max(env(safe-area-inset-top),0px)]${noSticky ? '' : ' sticky top-0 z-50'}`}
        style={{
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)'
        }}>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[64px]">

          {!isRootPage &&
            <button
              onClick={handleBack}
              className="mr-3 flex items-center justify-center rounded-full hover:bg-muted text-foreground transition-colors w-11 h-11"
              aria-label="Go back">
              
              <ChevronLeft className="w-6 h-6" />
            </button>
            }

          {/* Logo — clicking navigates home */}
          <button
              onClick={() => navigate('/')}
              className={`flex items-center gap-3 hover:opacity-80 transition-opacity outline-none ${isRootPage ? 'mr-auto' : ''}`}>
            
            <img src="https://media.base44.com/images/public/69bce0360df73ad5ff753c96/5aab7e2a6_Untitled_2.png"

              alt="HabeshaBoard" className="w-10 h-10 rounded-full object-cover border-2 border-primary/30 shadow" />
            
            
            <div className="hidden sm:block text-left">
              <h1 className="text-base font-bold tracking-tight text-foreground leading-none">Melapost 

              </h1>
              <p className="text-xs text-muted-foreground leading-none mt-0.5">Community Bulletin Board</p>
            </div>
          </button>

          {/* Right side: View toggle + Profile menu */}
          <nav className="flex items-center gap-2">
            {/* View toggle — only shown on the board page */}
            {location.pathname === '/' && viewMode && onViewChange &&
              <ViewToggle viewMode={viewMode} onChange={onViewChange} />
              }

            {/* Profile dropdown removed - functionality moved to BottomTabBar */}
          </nav>
        </div>
      </div>
    </header>


    </>);


}