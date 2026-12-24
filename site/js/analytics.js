// Cloudflare Web Analytics: page views and where visitors come from, with no cookies.
// The site token for aineandco.com, from Cloudflare (Web Analytics, Manage site). It is public by design.
export const CF_TOKEN = '6f230a63a9f84bcdb370cec71163fe96';

export function addAnalytics(doc = document, token = CF_TOKEN) {
  if (!token || doc.querySelector('script[data-cf-beacon]')) return false;
  const s = doc.createElement('script');
  s.type = 'module';
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token }));
  doc.head.appendChild(s);
  return true;
}
