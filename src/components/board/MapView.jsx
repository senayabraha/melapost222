import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Badge } from '@/components/ui/badge';
import { CATEGORY_LABELS } from '@/lib/categories';

// Fix default leaflet marker icons broken by bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function MapView({ posts, onSelectPost }) {
  const withCoords = posts.filter(p => p.lat && p.lng);

  // Default center: Washington DC area
  const center = withCoords.length > 0
    ? [withCoords[0].lat, withCoords[0].lng]
    : [38.9, -77.04];

  if (withCoords.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-muted-foreground text-lg font-medium">No posts with location data</p>
        <p className="text-sm text-muted-foreground mt-1">Posts need an address to appear on the map.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-border shadow-sm" style={{ height: '70vh' }}>
      <MapContainer center={center} zoom={10} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withCoords.map(post => (
          <Marker key={post.id} position={[post.lat, post.lng]}>
            <Popup maxWidth={220}>
              <div className="space-y-1.5 py-1">
                <Badge variant="secondary" className="text-[10px]">
                  {CATEGORY_LABELS[post.category] || post.category}
                </Badge>
                <p className="font-semibold text-sm text-foreground leading-tight">{post.title}</p>
                {post.city && (
                  <p className="text-xs text-muted-foreground">{[post.city, post.state].filter(Boolean).join(', ')}</p>
                )}
                <button
                  onClick={() => onSelectPost(post)}
                  className="mt-1 w-full text-xs font-semibold text-primary-foreground bg-primary rounded-md px-3 py-1.5 hover:bg-primary/90 transition-colors"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}