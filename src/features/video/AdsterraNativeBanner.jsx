import React, { useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

const AdsterraNativeBanner = () => {
  const { user, settings } = useAuth();
  const containerRef = useRef(null);

  const isPremiumOrAdmin = user && (user.role === 'premium' || user.role === 'admin');
  
  // Ad percentage check
  const showAds = !isPremiumOrAdmin && settings?.adsPercentage !== 0 && (Math.random() * 100 < (settings?.adsPercentage ?? 100));

  useEffect(() => {
    // If ads are disabled by probability, do not render or load anything
    if (!showAds) return;

    const currentContainer = containerRef.current;
    if (!currentContainer) return;

    // Clear any existing children just in case
    currentContainer.innerHTML = '';

    // Create the div container that Adsterra's invoke.js will target
    const adDiv = document.createElement('div');
    adDiv.id = 'container-c134acd57478c293cb6f381c3d52352d';
    adDiv.className = 'w-full';
    currentContainer.appendChild(adDiv);

    // Create the script tag
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://pl29750234.effectivecpmnetwork.com/c134acd57478c293cb6f381c3d52352d/invoke.js';

    currentContainer.appendChild(script);

    return () => {
      // Clean up DOM on unmount
      if (currentContainer) {
        currentContainer.innerHTML = '';
      }
    };
  }, [showAds]);

  if (!showAds) return null;

  return (
    <div 
      ref={containerRef} 
      className="w-full flex justify-center items-center rounded-3xl overflow-hidden bg-[#16181d]/40 border border-white/5 p-4 my-2 select-none"
    />
  );
};

export default AdsterraNativeBanner;
