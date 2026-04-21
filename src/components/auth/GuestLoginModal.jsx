import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LogIn, User } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

const LOGO_URL = 'https://media.base44.com/images/public/69bce0360df73ad5ff753c96/82a43b7b4_IMG_7275.jpeg';

export default function GuestLoginModal({ open, onClose }) {
  const { navigateToLogin } = useAuth();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <img src={LOGO_URL} alt="HabeshaBoard" className="w-14 h-14 rounded-full object-cover border-2 border-primary/30 shadow" />
          </div>
          <DialogTitle className="text-center text-xl">Welcome to HabeshaBoard</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground text-center mt-1 mb-5">
          Sign in to post, rate, and fully engage with the community — or browse as a guest.
        </p>

        <div className="space-y-3">
          <Button
            className="w-full gap-2 bg-primary hover:bg-primary/90 h-11"
            onClick={() => { onClose(); navigateToLogin(); }}
          >
            <LogIn className="w-4 h-4" />
            Log In / Create Account
          </Button>
          <Button
            variant="outline"
            className="w-full gap-2 h-11"
            onClick={onClose}
          >
            <User className="w-4 h-4" />
            Continue as Guest
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}