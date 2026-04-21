import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Loader2, Navigation, AlertCircle, ChevronDown } from 'lucide-react';
import { COUNTRIES, STATES_BY_COUNTRY, ETHIOPIA_CITIES, COUNTRY_POSTAL_LABEL, ETHIOPIA_CODE } from '@/lib/locationData';
import { geocodeUserLocation, saveUserLocation } from '@/lib/locationUtils';

const MIN = 1;
const MAX = 250;

function RadiusSlider({ value, onChange }) {
  const trackRef = useRef(null);
  const pct = (value - MIN) / (MAX - MIN) * 100;

  function getVal(clientX) {
    const el = trackRef.current;
    if (!el) return value;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const raw = MIN + ratio * (MAX - MIN);
    const stepped = Math.round(raw / 5) * 5 || 1;
    return Math.min(Math.max(stepped, MIN), MAX);
  }

  function handleMouseDown(e) {
    e.preventDefault();
    const move = (ev) => onChange(getVal(ev.clientX));
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  function handleTouchStart(e) {
    const move = (ev) => onChange(getVal(ev.touches[0].clientX));
    const up = () => {
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };
    window.addEventListener('touchmove', move);
    window.addEventListener('touchend', up);
  }

  return (
    <div className="pt-1">
      <div
        ref={trackRef}
        onClick={(e) => onChange(getVal(e.clientX))}
        className="relative h-1.5 rounded-full bg-border cursor-pointer my-4">
        <div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(145 55% 38%))' }} />
        <div
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border-2 border-primary shadow-md cursor-grab active:cursor-grabbing z-10"
          style={{ left: `${pct}%`, transform: 'translate(-50%, -50%)', boxShadow: '0 0 0 4px hsl(var(--primary) / 0.15), 0 2px 8px rgba(0,0,0,0.15)' }} />
      </div>
      <div className="flex justify-between">
        <span className="text-xs text-muted-foreground">1 mi</span>
        <span className="text-xs text-muted-foreground">250 mi</span>
      </div>
    </div>
  );
}

/**
 * Unified location modal — handles both first-time onboarding and radius/location adjustments.
 *
 * Props:
 *   open          — boolean
 *   onComplete    — (locationObj) => void   called when location is confirmed
 *   onClose       — () => void              only used when isInitialSetup=false
 *   isInitialSetup — boolean               if true: welcome mode, no close button, no radius slider
 *   userLocation  — existing location obj  used to pre-fill fields
 *   radius        — current radius (mi)    used to pre-fill slider
 */
export default function LocationSettingsModal({ open, onComplete, onClose, isInitialSetup = false, userLocation, radius = 50 }) {
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [city, setCity] = useState('');
  const [draftRadius, setDraftRadius] = useState(radius);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill from existing location when opening the adjust modal
  useEffect(() => {
    if (open) {
      setDraftRadius(radius);
      setError('');
      if (!isInitialSetup && userLocation) {
        setCountry(userLocation.country || '');
        setState(userLocation.state || '');
        setZip(userLocation.zip || userLocation.postal || '');
        setCity(userLocation.city || '');
      } else {
        setCountry('');
        setState('');
        setZip('');
        setCity('');
      }
    }
  }, [open]);

  const isEthiopia = country === ETHIOPIA_CODE;
  const states = STATES_BY_COUNTRY[country] || [];
  const postalLabel = COUNTRY_POSTAL_LABEL[country] || 'Postal Code';

  // ZIP is optional — country + any one of (state/city/zip) is enough
  const canSubmit = country && (isEthiopia ? city : (state || city || zip));

  const handleGPS = () => {
    if (!navigator.geolocation) { setError('GPS not available on your device.'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Current Location',
          radius: isInitialSetup ? 50 : draftRadius,
          gps: true,
        };
        saveUserLocation(loc);
        setGpsLoading(false);
        onComplete(loc);
      },
      () => {
        setGpsLoading(false);
        setError('Could not get GPS location. Please enter your location manually.');
      },
      { timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const coords = await geocodeUserLocation({ country, state, zip: isEthiopia ? '' : zip, city: isEthiopia ? city : city });
    if (!coords) {
      setError('Could not find that location. Please double-check your entry.');
      setLoading(false);
      return;
    }
    const countryName = COUNTRIES.find(c => c.code === country)?.name || country;
    const labelParts = isEthiopia
      ? [city, countryName]
      : [zip || city, state, countryName].filter(Boolean);
    const label = labelParts.join(', ');
    const loc = { lat: coords.lat, lng: coords.lng, label, country, state, zip, city, radius: draftRadius };
    saveUserLocation(loc);
    setLoading(false);
    onComplete(loc);
  };

  const handleReset = () => {
    setDraftRadius(50);
    setCountry('');
    setState('');
    setZip('');
    setCity('');
    setError('');
  };

  const title = isInitialSetup ? 'Welcome to HabeshaBoard' : 'Location & Radius';
  const submitLabel = isInitialSetup ? 'Show Me the Board' : 'Apply Filter';

  return (
    <Dialog open={open} onOpenChange={!isInitialSetup && onClose ? onClose : undefined}>
      <DialogContent
        className="w-[88vw] max-w-[20rem] mx-auto"
        onInteractOutside={isInitialSetup ? (e) => e.preventDefault() : undefined}
        hideClose={isInitialSetup}
      >
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <MapPin className="w-7 h-7 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center text-xl">{title}</DialogTitle>
        </DialogHeader>

        {isInitialSetup && (
          <p className="text-sm text-muted-foreground text-center -mt-1 mb-1">
            Select your location to see posts near you.
          </p>
        )}

        {/* GPS Button */}
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2"
          onClick={handleGPS}
          disabled={gpsLoading}
        >
          {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
          Use My Current Location (GPS)
        </Button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">or enter manually</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Country */}
          <div>
            <Label>Country</Label>
            <Select value={country} onValueChange={(v) => { setCountry(v); setState(''); setZip(''); setCity(''); }}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES.map(c => (
                  <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* State / Province */}
          {country && states.length > 0 && (
            <div>
              <Label>State / Province / Region</Label>
              <Select value={state} onValueChange={setState}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {states.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* City (Ethiopia) or ZIP */}
          {country && (
            isEthiopia ? (
              <div>
                <Label>City</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {ETHIOPIA_CITIES.map(c => (
                      <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div>
                <Label>{postalLabel} <span className="text-muted-foreground text-xs font-normal">(optional)</span></Label>
                <Input
                  className="mt-1.5"
                  placeholder={`Enter ${postalLabel}`}
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                />
              </div>
            )
          )}

          {/* Radius slider — shown in both modes */}
          {!isInitialSetup && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Radius</p>
                <p className="text-2xl font-extrabold text-primary leading-none">{draftRadius} mi</p>
              </div>
              <RadiusSlider value={draftRadius} onChange={setDraftRadius} />
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 text-destructive text-xs bg-destructive/10 rounded-lg p-2.5">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className={`flex gap-2.5 pt-1 pb-1 ${isInitialSetup ? '' : 'pb-2'}`}>
            {!isInitialSetup && (
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 rounded-full border border-border text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors"
              >
                Reset
              </button>
            )}
            <button
              type="submit"
              disabled={!canSubmit || loading}
              className="flex-1 py-3 rounded-full text-white text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-40"
              style={{ background: 'linear-gradient(135deg, hsl(145 55% 40%), hsl(145 45% 28%))', boxShadow: '0 4px 14px hsl(145 45% 28% / 0.35)' }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />{isInitialSetup ? 'Finding...' : 'Applying...'}</span>
                : <span className="flex items-center justify-center gap-2"><MapPin className="w-4 h-4" />{submitLabel}</span>
              }
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}