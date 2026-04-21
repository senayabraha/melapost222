const STORAGE_KEY = 'habeshaboard_location';

// Detect user's approximate location via IP (no prompt required)
// Uses ipapi.co as primary (city-level, no key needed), falls back to ip-api.com
export async function detectLocationByIP() {
  // Primary: ipinfo.io — highly accurate city-level detection, includes postal
  try {
    const res = await fetch('https://ipinfo.io/json', {
      headers: { 'Accept': 'application/json' },
    });
    const data = await res.json();
    if (data && data.loc && data.city) {
      const [lat, lng] = data.loc.split(',').map(Number);
      const label = [data.city, data.region, data.country].filter(Boolean).join(', ');
      return {
        lat,
        lng,
        label,
        city: data.city,
        state: data.region,
        country: data.country,
        countryCode: data.country,
        postal: data.postal,
        radius: 25,
        source: 'ip',
      };
    }
  } catch (_) { /* try fallback */ }

  // Fallback: ipapi.co — reliable city-level detection
  try {
    const res = await fetch('https://ipapi.co/json/', {
      headers: { 'Accept': 'application/json' },
    });
    const data = await res.json();
    if (data && data.latitude && data.city) {
      const label = [data.city, data.region, data.country_name].filter(Boolean).join(', ');
      return {
        lat: parseFloat(data.latitude),
        lng: parseFloat(data.longitude),
        label,
        city: data.city,
        state: data.region,
        country: data.country_name,
        countryCode: data.country_code,
        postal: data.postal,
        radius: 25,
        source: 'ip',
      };
    }
  } catch (_) { /* try next */ }

  // Fallback: ip-api.com — includes district/zip for extra precision
  try {
    const res = await fetch('https://ip-api.com/json/?fields=status,city,district,regionName,country,countryCode,lat,lon,zip');
    const data = await res.json();
    if (data.status === 'success' && data.city) {
      const label = [data.district || data.city, data.regionName, data.country].filter(Boolean).join(', ');
      return {
        lat: data.lat,
        lng: data.lon,
        label,
        city: data.district || data.city,
        state: data.regionName,
        country: data.country,
        countryCode: data.countryCode,
        postal: data.zip,
        radius: 25,
        source: 'ip',
      };
    }
  } catch (_) { /* ignore */ }

  return null;
}

export function saveUserLocation(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadUserLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearUserLocation() {
  localStorage.removeItem(STORAGE_KEY);
}

// Haversine distance in miles
export function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Geocode a free-form query string using Nominatim
export async function geocodeQuery(query) {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'HabeshaBoard Community App' },
  });
  const data = await res.json();
  if (data && data[0]) {
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  }
  return null;
}

// Geocode user onboarding location
export async function geocodeUserLocation({ country, state, zip, city }) {
  const parts = [];
  if (zip) parts.push(zip);
  if (city) parts.push(city);
  if (state) parts.push(state);
  parts.push(country);
  return geocodeQuery(parts.join(', '));
}

// Geocode a post's address
export async function geocodePostAddress(post) {
  const parts = [
    post.street_address, post.city, post.state, post.zip_code,
  ].filter(Boolean);
  if (parts.length === 0 && post.location) parts.push(post.location);
  if (parts.length === 0) return null;
  return geocodeQuery(parts.join(', '));
}

// Check if a post is within radius miles of userLat/userLng
// Posts without coordinates are shown only when radius is large (>=50 miles) or no user location set
export function isPostWithinRadius(post, userLat, userLng, radiusMiles) {
  if (!userLat || !userLng) return true;
  if (!post.lat || !post.lng) return radiusMiles >= 50; // only show unlocated posts in wide searches
  return haversineDistance(userLat, userLng, post.lat, post.lng) <= radiusMiles;
}