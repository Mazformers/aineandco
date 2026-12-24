// Cloudflare Web Analytics: page views and where visitors come from, with no cookies.
// To switch it on, paste the site token from Cloudflare (Analytics & Logs, Web Analytics) below.
export const CF_TOKEN = '';

export function addAnalytics(doc = document, token = CF_TOKEN) {
  if (!token || doc.querySelector('script[data-cf-beacon]')) return false;
  const s = doc.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token }));
  doc.head.appendChild(s);
  return true;
}
