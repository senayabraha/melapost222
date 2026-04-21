import React, { useState } from 'react';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import { ChevronDown } from 'lucide-react';
import useIsMobileApp from '@/hooks/useIsMobileApp';

export function SelectMobile({ value, onValueChange, options, placeholder, children }) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobileApp();

  if (!isMobile) {
    return children;
  }

  const selectedLabel = options?.find((o) => o.value === value)?.label || placeholder;

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <button className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[44px]">
          <span>{selectedLabel}</span>
          <ChevronDown className="w-4 h-4 opacity-50" />
        </button>
      </DrawerTrigger>

      <DrawerContent className="bg-card border-border">
        <div className="w-full max-w-lg mx-auto px-4 py-6 max-h-[60vh] overflow-y-auto">
          <div className="space-y-1">
            {options?.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm min-h-[44px] flex items-center transition-colors ${
                  value === option.value
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}