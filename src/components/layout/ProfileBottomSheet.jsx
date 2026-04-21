import React, { useState } from 'react';
import { LogOut, BookMarked, Mail, Truck, User, PlusCircle, UserCircle2, Palette } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import AppearanceModal from '@/components/settings/AppearanceModal';

export default function ProfileBottomSheet() {
  const { isAuthenticated, user, logout, navigateToLogin } = useAuth();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleClose = () => setSheetOpen(false);

  return (
    <>
      <Drawer open={sheetOpen} onOpenChange={setSheetOpen}>
        <DrawerTrigger asChild>
          <button className="flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors text-muted-foreground hover:text-foreground min-w-[44px] min-h-[44px]">
            <User className="w-5 h-5" />
            <span className="text-[10px] font-medium">Profile</span>
          </button>
        </DrawerTrigger>

        <DrawerContent className="bg-card border-border">
          <div className="w-full max-w-lg mx-auto px-4 py-6">
            {isAuthenticated ? (
              <>
                {/* User Header */}
                <div className="mb-6 pb-4 border-b border-border">
                  <p className="text-sm font-semibold text-foreground truncate">{user?.full_name || 'My Account'}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>

                {/* Menu Items */}
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      handleClose();
                      navigateToLogin('/submit');
                    }}
                    asChild
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground text-left text-sm font-medium"
                  >
                    <Link to="/submit" onClick={handleClose} className="flex items-center gap-3 w-full">
                      <PlusCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      <span>Submit Post</span>
                    </Link>
                  </button>

                  <Link
                    to="/my-posts"
                    onClick={handleClose}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground text-left text-sm font-medium"
                  >
                    <BookMarked className="w-4 h-4 flex-shrink-0" />
                    <span>My Posts</span>
                  </Link>

                  <Link
                    to="/my-account"
                    onClick={handleClose}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground text-left text-sm font-medium"
                  >
                    <User className="w-4 h-4 flex-shrink-0" />
                    <span>My Account</span>
                  </Link>

                  <button
                    onClick={() => {
                      setAppearanceOpen(true);
                      handleClose();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground text-left text-sm font-medium"
                  >
                    <Palette className="w-4 h-4 flex-shrink-0" />
                    <span>Appearance</span>
                  </button>

                  <div className="h-px bg-border my-2" />

                  <Link
                    to="/for-drivers"
                    onClick={handleClose}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-muted-foreground text-left text-sm font-medium"
                  >
                    <Truck className="w-4 h-4 flex-shrink-0" />
                    <span>For Drivers</span>
                  </Link>

                  <Link
                    to="/contact"
                    onClick={handleClose}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-muted-foreground text-left text-sm font-medium"
                  >
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span>Contact Us</span>
                  </Link>

                  <div className="h-px bg-border my-2" />

                  <button
                    onClick={() => {
                      handleClose();
                      logout('/');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-muted-foreground text-left text-sm font-medium"
                  >
                    <LogOut className="w-4 h-4 flex-shrink-0" />
                    <span>Log Out</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-center mb-4">
                  <p className="text-sm text-muted-foreground mb-4">Sign in to access your account</p>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => { setAppearanceOpen(true); handleClose(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground text-left text-sm font-medium"
                  >
                    <Palette className="w-4 h-4 flex-shrink-0" />
                    <span>Appearance</span>
                  </button>

                  <Link
                    to="/for-drivers"
                    onClick={handleClose}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-muted-foreground text-left text-sm font-medium"
                  >
                    <Truck className="w-4 h-4 flex-shrink-0" />
                    <span>For Drivers</span>
                  </Link>

                  <Link
                    to="/contact"
                    onClick={handleClose}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-muted-foreground text-left text-sm font-medium"
                  >
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span>Contact Us</span>
                  </Link>

                  <div className="h-px bg-border my-2" />

                  <button
                    onClick={() => { handleClose(); navigateToLogin(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-left text-sm font-semibold"
                  >
                    <UserCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Log In / Sign Up</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </DrawerContent>
      </Drawer>

      <AppearanceModal open={appearanceOpen} onClose={() => setAppearanceOpen(false)} />
    </>
  );
}