import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Board from './pages/Board';
import { UserPreferencesProvider } from '@/context/UserPreferencesContext';
import useIsMobileApp from '@/hooks/useIsMobileApp';
import BottomTabBar from '@/components/layout/BottomTabBar';
import { TabStackProvider } from '@/context/TabStackContext';

import React, { Suspense, useState } from 'react';
import { ScreenTransition } from '@/components/layout/ScreenTransition';

const Submit = React.lazy(() => import('./pages/Submit'));
const MyPosts = React.lazy(() => import('./pages/MyPosts'));
const EditPost = React.lazy(() => import('./pages/EditPost'));
const Contact = React.lazy(() => import('./pages/Contact'));
const ForDrivers = React.lazy(() => import('./pages/ForDrivers'));
const MyAccount = React.lazy(() => import('./pages/MyAccount'));

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const isMobile = useIsMobileApp();
  const [direction, setDirection] = useState('forward');

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
    // auth_required: allow public browsing, don't auto-redirect
  }

  // Render the main app
  return (
    <>
      <div className="scrollable-content overscroll-none" style={{ paddingBottom: isMobile ? '4rem' : '0' }}>
        <Suspense fallback={<div className="flex h-screen items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div></div>}>
          <ScreenTransition direction={direction}>
            <Routes>
              <Route path="/" element={<Board />} />
              <Route path="/submit" element={<Submit />} />
              <Route path="/my-posts" element={<MyPosts />} />
              <Route path="/edit-post/:id" element={<EditPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/for-drivers" element={<ForDrivers />} />
              <Route path="/my-account" element={<MyAccount />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </ScreenTransition>
        </Suspense>
      </div>
      {isMobile && <BottomTabBar />}
    </>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <TabStackProvider>
            <UserPreferencesProvider>
              <AuthenticatedApp />
            </UserPreferencesProvider>
          </TabStackProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App