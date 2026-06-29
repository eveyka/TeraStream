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

export const formatSize = (size) => {
  if (size === null || size === undefined || size === '') return '';
  const s = String(size).trim();
  
  // If already formatted with units (e.g. "11.57 MB", "450 KB", "1.2 GB")
  if (/[a-zA-Z]/i.test(s)) {
    const match = s.match(/^([\d\.]+)\s*([a-zA-Z]+)$/);
    if (match) {
      const val = parseFloat(match[1]);
      const unit = match[2].toUpperCase();
      if (!isNaN(val)) {
        return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)} ${unit}`;
      }
    }
    return s;
  }
  
  const bytes = parseFloat(s);
  if (isNaN(bytes) || bytes <= 0) return '';
  
  if (bytes >= 1024 * 1024 * 1024) {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb % 1 === 0 ? gb.toFixed(0) : gb.toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb % 1 === 0 ? mb.toFixed(0) : mb.toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    const kb = bytes / 1024;
    return `${kb % 1 === 0 ? kb.toFixed(0) : kb.toFixed(1)} KB`;
  }
  return `${bytes} B`;
};

export const getQualityBadge = (size) => {
  if (size === null || size === undefined || size === '') return '720P';
  const sizeStr = String(size).trim();
  if (sizeStr.toLowerCase().includes('gb')) return '1080P';
  let bytes = parseFloat(sizeStr);
  if (isNaN(bytes)) return '720P';
  if (sizeStr.toLowerCase().includes('mb')) {
    return bytes >= 500 ? '1080P' : '720P';
  }
  return bytes >= 500 * 1024 * 1024 ? '1080P' : '720P';
};
