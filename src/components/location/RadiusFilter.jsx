import React, { useState, useRef, useEffect } from 'react';
import { MapPin, ChevronDown, Navigation } from 'lucide-react';
import { saveUserLocation } from '@/lib/locationUtils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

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
    </div>);

}

export default function RadiusFilter({ userLocation, radius, onRadiusChange, onChangeLocation, borderless }) {
  const [open, setOpen] = useState(false);
  const [draftRadius, setDraftRadius] = useState(radius);
  const [draftLocation, setDraftLocation] = useState('');

  useEffect(() => {
    if (open) {
      setDraftRadius(radius);
      setDraftLocation('');
    }
  }, [open]);

  if (!userLocation) return (
    <button
      onClick={onChangeLocation}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors w-full ${
      borderless ?
      'h-full px-4 py-2.5 hover:bg-primary/5' :
      'h-8 px-3 rounded-full border border-border hover:bg-muted'}`
      }>
      
      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
      <span className="truncate">Set location</span>
    </button>);


  const displayLabel = draftLocation.trim() || userLocation.label;

  const handleApply = () => {
    if (draftLocation.trim()) {
      // Update just the label — geocoding happens via onChangeLocation flow
      // For now just persist new label with new radius
      const updated = { ...userLocation, label: draftLocation.trim(), radius: draftRadius };
      saveUserLocation(updated);
    } else {
      const updated = { ...userLocation, radius: draftRadius };
      saveUserLocation(updated);
    }
    onRadiusChange(draftRadius);
    setOpen(false);
  };

  const handleReset = () => {
    setDraftRadius(50);
    setDraftLocation('');
  };

  return (
    <>
      {/* Trigger */}
      <button
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors w-full ${
        borderless ?
        'h-full px-4 py-2.5 hover:bg-primary/5' :
        'h-8 px-3 rounded-full border border-primary/30 bg-primary/5 hover:bg-primary/10'}`
        }>
        
        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="truncate">{userLocation.label}</span>
        <span className="text-primary/70 font-normal flex-shrink-0">· {radius} mi</span>
        <ChevronDown className="w-3 h-3 text-primary/60 flex-shrink-0" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[88vw] max-w-[20rem] mx-auto">
          <DialogHeader>
            <div className="flex justify-center mb-3">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <MapPin className="w-7 h-7 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-center text-xl">Location & Radius</DialogTitle>
          </DialogHeader>

          {/* Summary bar */}
          




          

          {/* GPS Button */}
          <button
            className="w-full flex items-center justify-center gap-2 border border-border rounded-xl py-3 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
            onClick={() => {setOpen(false);onChangeLocation();}}>
            <Navigation className="w-4 h-4" />
            Use My Current Location (GPS)
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or enter manually</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Location input */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Location</p>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" width="15" height="15" viewBox="0 0 20 20" fill="none">
                <circle cx="9" cy="9" r="6" stroke="#374151" strokeWidth="2" />
                <path d="M14 14L18 18" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                value={draftLocation}
                onChange={(e) => setDraftLocation(e.target.value)}
                placeholder={userLocation.label}
                className="w-full pl-9 pr-3 py-2.5 border border-border rounded-xl text-sm bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary focus:bg-white transition-colors" />
            </div>
          </div>

          {/* Radius slider */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Radius</p>
              <p className="text-2xl font-extrabold text-primary leading-none">{draftRadius} mi</p>
            </div>
            <RadiusSlider value={draftRadius} onChange={setDraftRadius} />
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-1 pb-2">
            <button
              onClick={handleReset}
              className="px-5 py-3 rounded-full border border-border text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors">
              Reset
            </button>
            <button
              onClick={handleApply}
              className="flex-1 py-3 rounded-full text-white text-sm font-bold transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, hsl(145 55% 40%), hsl(145 45% 28%))', boxShadow: '0 4px 14px hsl(145 45% 28% / 0.35)' }}>
              Apply Filter
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>);

}