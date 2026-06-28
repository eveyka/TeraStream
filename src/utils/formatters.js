export const getDeterministicMultiplier = (id) => {
  return 1; // Multiplier removed - returns 1 to prevent breaking any exports
};

export const formatViews = (views) => {
  const count = views || 0;
  
  if (count === 0) return '0';
  
  if (count >= 1000000) {
    const val = count / 1000000;
    return val % 1 === 0 ? `${val.toFixed(0)}M` : `${val.toFixed(1)}M`;
  }
  if (count >= 1000) {
    const val = count / 1000;
    return val % 1 === 0 ? `${val.toFixed(0)}k` : `${val.toFixed(1)}k`;
  }
  return String(count);
};

