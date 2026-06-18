import { useState, useEffect } from 'react';

const useIntersectionObserver = (elementRef, options = { threshold: 0.1 }) => {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = elementRef?.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [elementRef, options.threshold]);

  return isIntersecting;
};

export default useIntersectionObserver;
