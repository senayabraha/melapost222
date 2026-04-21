import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, BookMarked, PlusCircle } from 'lucide-react';
import ProfileBottomSheet from './ProfileBottomSheet';
import useScrollDirection from '@/hooks/useScrollDirection';

const TABS = [
  { path: '/', label: 'Board', icon: LayoutGrid },
  { path: '/my-posts', label: 'My Posts', icon: BookMarked },
  { path: '/submit', label: 'Post', icon: PlusCircle, isCenter: true },
];

export default function BottomTabBar() {
  const location = useLocation();
  const navVisible = useScrollDirection();

  const handleTabClick = (e, path) => {
    if (location.pathname === path) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className={`fixed bottom-0 left-0 right-0 z-50 bg-background/95 border-t border-border backdrop-blur-md pb-[max(env(safe-area-inset-bottom),0px)] transition-transform duration-300 ease-in-out ${navVisible ? 'translate-y-0' : 'translate-y-full'}`}>
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;

          if (tab.isCenter) {
            return (
              <Link
                key={tab.path}
                to={tab.path}
                onClick={(e) => handleTabClick(e, tab.path)}
                className="flex flex-col items-center justify-center -mt-4 min-w-[44px] min-h-[44px]"
              >
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg">
                  <Icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-[10px] font-medium text-primary mt-0.5">{tab.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.path}
              to={tab.path}
              onClick={(e) => handleTabClick(e, tab.path)}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors min-w-[44px] min-h-[44px] ${
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
              <span className={`text-[10px] font-medium ${isActive ? 'text-primary' : ''}`}>{tab.label}</span>
            </Link>
          );
        })}
        <ProfileBottomSheet />
      </div>
    </nav>
  );
}