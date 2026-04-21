import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTabStack } from '@/context/TabStackContext';

const TAB_ROOTS = ['/', '/my-posts', '/submit'];

export function useTabStackRouter() {
  const location = useLocation();
  const navigate = useNavigate();
  const { stacks, pushToStack, popFromStack, getCurrentPath } = useTabStack();
  const [direction, setDirection] = useState('forward');

  const getTabRoot = (path) => {
    // Check for exact match or child route of a tab root
    for (const root of TAB_ROOTS) {
      if (root === '/') continue; // skip root, check others first
      if (path === root || path.startsWith(root + '/')) {
        return root;
      }
    }
    // All other paths belong to the '/' tab stack
    return '/';
  };

  const isChildScreen = (path) => {
    const tabRoot = getTabRoot(path);
    return path !== tabRoot;
  };

  const handleNavigate = (path, skipStack = false) => {
    const tabRoot = getTabRoot(path);
    const currentPath = getCurrentPath(tabRoot);

    if (path === currentPath && !skipStack) {
      return;
    }

    if (path.startsWith(tabRoot) && path !== tabRoot && !skipStack) {
      setDirection('forward');
      pushToStack(tabRoot, path);
    } else if (skipStack) {
      setDirection('back');
      popFromStack(tabRoot);
    }

    navigate(path);
  };

  const handleBack = () => {
    const tabRoot = getTabRoot(location.pathname);
    const stack = stacks[tabRoot] || [];

    if (stack.length > 1) {
      const previousPath = stack[stack.length - 2];
      handleNavigate(previousPath, true);
    } else {
      // If we're on a child screen not tracked in any tab stack, just go back
      navigate(-1);
    }
  };

  return {
    direction,
    setDirection,
    handleNavigate,
    handleBack,
    getTabRoot,
    isChildScreen,
  };
}