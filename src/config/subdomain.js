/**
 * Subdomain detection and simulation config for TeraViral Hub standalone site.
 */

export const isViralSubdomain = () => {
  const hostname = window.location.hostname;
  const searchParams = new URLSearchParams(window.location.search);
  
  // 1. Check query parameter first (e.g. ?subdomain=viral)
  if (searchParams.get('subdomain') === 'viral') {
    return true;
  }
  if (searchParams.get('subdomain') === 'main') {
    return false;
  }
  
  // 2. Check localStorage override (set by simulator widget in development)
  const override = localStorage.getItem('simulated_subdomain');
  if (override === 'viral') {
    return true;
  }
  if (override === 'main') {
    return false;
  }
  
  // 3. Real subdomain check (production hostname check)
  // e.g. viral.terastream.xyz or teraviral.terastream.xyz
  return hostname.startsWith('viral.') || hostname.startsWith('teraviral.');
};

/**
 * Returns the URL of the main domain.
 */
export const getMainDomainUrl = () => {
  const { protocol, host, hostname, port } = window.location;
  
  // If we are simulating in development, keep the current origin but toggle the param
  if (localStorage.getItem('simulated_subdomain') || new URLSearchParams(window.location.search).get('subdomain')) {
    return `${protocol}//${host}?subdomain=main`;
  }
  
  // In production, strip the subdomain
  if (hostname.startsWith('viral.') || hostname.startsWith('teraviral.')) {
    const mainHost = host.replace(/^(viral\.|teraviral\.)/, '');
    return `${protocol}//${mainHost}`;
  }
  
  return `${protocol}//${host}`;
};

/**
 * Returns the URL of the viral subdomain.
 */
export const getViralSubdomainUrl = () => {
  const { protocol, host, hostname } = window.location;
  
  // If simulating in development
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return `${protocol}//${host}?subdomain=viral`;
  }
  
  // In production
  if (!hostname.startsWith('viral.') && !hostname.startsWith('teraviral.')) {
    return `${protocol}//viral.${host}`;
  }
  
  return `${protocol}//${host}`;
};
