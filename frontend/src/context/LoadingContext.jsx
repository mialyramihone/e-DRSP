import { createContext, useContext, useState, useMemo } from "react";

const LoadingContext = createContext(null);

export function LoadingProvider({ children }) {
  const [tasks, setTasks] = useState({});

  const start = (key) => {
    setTasks((prev) => ({ ...prev, [key]: true }));
  };

  const stop = (key) => {
    setTasks((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const isLoading = Object.keys(tasks).length > 0;

  const value = useMemo(
    () => ({ isLoading, start, stop, tasks: Object.keys(tasks) }),
    [tasks]
  );

  return (
    <LoadingContext.Provider value={value}>{children}</LoadingContext.Provider>
  );
}

export function useLoading() {
  const ctx = useContext(LoadingContext);
  if (!ctx) {
    return { isLoading: false, start: () => {}, stop: () => {}, tasks: [] };
  }
  return ctx;
}