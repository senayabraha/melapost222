import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Loader2, Navigation, AlertCircle } from 'lucide-react';
import { COUNTRIES, STATES_BY_COUNTRY, ETHIOPIA_CITIES, COUNTRY_POSTAL_LABEL, ETHIOPIA_CODE } from '@/lib/locationData';
import { geocodeUserLocation, saveUserLocation } from '@/lib/locationUtils';

export default function LocationOnboarding({ open, onComplete }) {
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState('');

  const isEthiopia = country === ETHIOPIA_CODE;
  const states = STATES_BY_COUNTRY[country] || [];
  const postalLabel = COUNTRY_POSTAL_LABEL[country] || 'Postal Code';

  const canSubmit = country && (isEthiopia ? city : zip) && (states.length === 0 || state);

  const handleGPS = () => {
    if (!navigator.geolocation) { setError('GPS not available on your device.'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Current Location',
          radius: 50,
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
    const coords = await geocodeUserLocation({ country, state, zip: isEthiopia ? '' : zip, city: isEthiopia ? city : '' });
    if (!coords) {
      setError('Could not find that location. Please double-check your entry.');
      setLoading(false);
      return;
    }
    const countryName = COUNTRIES.find(c => c.code === country)?.name || country;
    const label = isEthiopia ? `${city}, ${countryName}` : `${zip}, ${state}, ${countryName}`;
    const loc = { lat: coords.lat, lng: coords.lng, label, country, state, zip, city, radius: 50 };
    saveUserLocation(loc);
    setLoading(false);
    onComplete(loc);
  };

  return (
    <Dialog open={open}>
      <DialogContent className="w-[80vw] max-w-[19rem] mx-auto" onInteractOutside={(e) => e.preventDefault()} hideClose>
        <DialogHeader>
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <MapPin className="w-7 h-7 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center text-xl">Welcome to HabeshaBoard</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground text-center mt-1 mb-4">
          Select your location to see posts near you.
        </p>

        {/* GPS Option */}
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 mb-3"
          onClick={handleGPS}
          disabled={gpsLoading}
        >
          {gpsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
          Use My Current Location (GPS)
        </Button>

        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">or enter manually</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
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

          {country && isEthiopia ? (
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
          ) : country ? (
            <div>
              <Label>{postalLabel}</Label>
              <Input
                className="mt-1.5"
                placeholder={`Enter ${postalLabel}`}
                value={zip}
                onChange={(e) => setZip(e.target.value)}
              />
            </div>
          ) : null}

          {error && (
            <div className="flex items-start gap-2 text-destructive text-xs bg-destructive/10 rounded-lg p-2.5">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={!canSubmit || loading}
            className="w-full bg-primary hover:bg-primary/90 gap-2 mt-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
            {loading ? 'Finding your location...' : 'Show Me the Board'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}