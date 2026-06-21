export const getDeterministicMultiplier = (id) => {
  if (!id) return 100; // default multiplier if no ID
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return 100 + (Math.abs(hash) % 901); // Random between 100 and 1000
};

export const formatViews = (views, videoId) => {
  const multiplier = getDeterministicMultiplier(videoId);
  const count = (views || 0) * multiplier;
  
  if (count === 0 && views === 0) return '0'; // Handle actual 0 views
  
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
