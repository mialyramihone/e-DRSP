import { useEffect, useState } from "react";
import Skeleton from "./Skeleton";

export default function PageLoader({ variant = "page", delay = 0, children, ...props }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (delay > 0) {
      const t = setTimeout(() => setLoading(false), delay);
      return () => clearTimeout(t);
    }
    setLoading(false);
  }, [delay]);

  if (loading) return <Skeleton variant={variant} {...props} />;
  return children;
}