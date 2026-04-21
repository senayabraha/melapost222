import React, { createContext, useContext, useState, useCallback } from 'react';

const TabStackContext = createContext();

export function TabStackProvider({ children }) {
  const [stacks, setStacks] = useState({
    '/': ['/'],
    '/my-posts': ['/my-posts'],
    '/submit': ['/submit'],
  });

  const [scrollPositions, setScrollPositions] = useState({
    '/': 0,
    '/my-posts': 0,
    '/submit': 0,
  });

  const pushToStack = useCallback((tabRoot, path) => {
    setStacks((prev) => {
      const newStacks = { ...prev };
      if (!newStacks[tabRoot].includes(path)) {
        newStacks[tabRoot] = [...newStacks[tabRoot], path];
      }
      return newStacks;
    });
  }, []);

  const popFromStack = useCallback((tabRoot) => {
    setStacks((prev) => {
      const newStacks = { ...prev };
      if (newStacks[tabRoot].length > 1) {
        newStacks[tabRoot] = newStacks[tabRoot].slice(0, -1);
      }
      return newStacks;
    });
  }, []);

  const resetStack = useCallback((tabRoot) => {
    setStacks((prev) => ({
      ...prev,
      [tabRoot]: [tabRoot],
    }));
  }, []);

  const saveScrollPosition = useCallback((path, position) => {
    setScrollPositions((prev) => ({
      ...prev,
      [path]: position,
    }));
  }, []);

  const getScrollPosition = useCallback((path) => {
    return scrollPositions[path] || 0;
  }, [scrollPositions]);

  const getCurrentPath = useCallback((tabRoot) => {
    return stacks[tabRoot]?.[stacks[tabRoot].length - 1] || tabRoot;
  }, [stacks]);

  return (
    <TabStackContext.Provider
      value={{
        stacks,
        scrollPositions,
        pushToStack,
        popFromStack,
        resetStack,
        saveScrollPosition,
        getScrollPosition,
        getCurrentPath,
      }}
    >
      {children}
    </TabStackContext.Provider>
  );
}

export function useTabStack() {
  const context = useContext(TabStackContext);
  if (!context) {
    throw new Error('useTabStack must be used within TabStackProvider');
  }
  return context;
}