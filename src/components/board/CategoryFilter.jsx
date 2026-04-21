import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORIES } from '@/lib/categories';
import { ChevronDown } from 'lucide-react';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import useIsMobileApp from '@/hooks/useIsMobileApp';

const ALL = [{ value: 'all', label: 'All' }, ...CATEGORIES];
const VISIBLE_COUNT = 9; // "All" + 8 categories

export default function CategoryFilter({ active, onChange }) {
  const visible = ALL.slice(0, VISIBLE_COUNT);
  const overflow = ALL.slice(VISIBLE_COUNT);
  const [open, setOpen] = useState(false);
  const [dropPos, setDropPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const isMobile = useIsMobileApp();

  const activeInOverflow = overflow.some(c => c.value === active);

  const handleMoreClick = () => {
    if (!open && btnRef.current && !isMobile) {
      const rect = btnRef.current.getBoundingClientRect();
      setDropPos({ top: rect.bottom + window.scrollY + 4, left: rect.left + window.scrollX });
    }
    setOpen(o => !o);
  };

  useEffect(() => {
    if (!open || isMobile) return;
    const handler = (e) => {
      if (btnRef.current && !btnRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, isMobile]);

  if (isMobile && overflow.length > 0) {
    return (
      <div className="w-full overflow-x-auto overscroll-none">
        <div className="flex gap-2 pb-1 min-w-max items-center">
          {visible.map((cat) => (
            <button
              key={cat.value}
              onClick={() => onChange(cat.value)}
              className={`whitespace-nowrap text-sm rounded-full px-3 py-2 min-h-[44px] font-medium transition-colors ${
                active === cat.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {cat.label}
            </button>
          ))}

          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
              <button className={`whitespace-nowrap text-sm rounded-full px-3 py-2 min-h-[44px] flex items-center gap-1 font-medium transition-colors ${
                activeInOverflow
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground hover:bg-muted/80'
              }`}>
                {activeInOverflow ? ALL.find(c => c.value === active)?.label : 'More'}
                <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
            </DrawerTrigger>

            <DrawerContent className="bg-card border-border">
              <div className="w-full max-w-lg mx-auto px-4 py-6 max-h-[60vh] overflow-y-auto">
                <div className="space-y-1">
                  {overflow.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => {
                        onChange(cat.value);
                        setOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm min-h-[44px] flex items-center transition-colors ${
                        active === cat.value
                          ? 'bg-primary/10 text-primary font-semibold'
                          : 'hover:bg-muted text-foreground'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto overscroll-none">
      <div className="flex gap-2 pb-1 min-w-max items-center">
        {visible.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onChange(cat.value)}
            className={`whitespace-nowrap text-sm rounded-full px-3 py-2 min-h-[44px] font-medium transition-colors ${
              active === cat.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            {cat.label}
          </button>
        ))}

        {overflow.length > 0 && (
          <button
            ref={btnRef}
            onClick={handleMoreClick}
            className={`whitespace-nowrap text-sm rounded-full px-3 py-2 min-h-[44px] flex items-center gap-1 font-medium transition-colors ${
              activeInOverflow
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            {activeInOverflow ? ALL.find(c => c.value === active)?.label : 'More'}
            <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {open && overflow.length > 0 && !isMobile && createPortal(
        <div
          style={{ position: 'absolute', top: dropPos.top, left: dropPos.left, zIndex: 9999 }}
          className="bg-popover border border-border rounded-xl shadow-lg py-1 min-w-[160px]"
        >
          {overflow.map((cat) => (
            <button
              key={cat.value}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={() => { onChange(cat.value); setOpen(false); }}
              className={`w-full text-left px-4 py-3 text-sm min-h-[44px] flex items-center hover:bg-muted transition-colors ${active === cat.value ? 'font-semibold text-primary bg-primary/5' : 'text-foreground'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}