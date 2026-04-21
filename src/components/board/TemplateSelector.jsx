import React from 'react';
import { Calendar, Briefcase, Users, Home, FileText, Camera } from 'lucide-react';

const TEMPLATES = [
  { id: 'custom_image', label: 'Upload Photo', icon: Camera, desc: 'Take a picture of your flyer' },
  { id: 'event_template', label: 'Event', icon: Calendar, desc: 'Promote an event' },
  { id: 'business_card_template', label: 'Business Card', icon: Briefcase, desc: 'Share your business' },
  { id: 'roommate_template', label: 'Roommate', icon: Users, desc: 'Find a roommate' },
  { id: 'rental_template', label: 'Rental', icon: Home, desc: 'List a rental property' },
  { id: 'general_template', label: 'General', icon: FileText, desc: 'Share any information' },
];

export default function TemplateSelector({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {TEMPLATES.map((tpl) => {
        const Icon = tpl.icon;
        const isActive = selected === tpl.id;
        return (
          <button
            key={tpl.id}
            type="button"
            onClick={() => onSelect(tpl.id)}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              isActive
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-border hover:border-primary/40 hover:bg-muted/50'
            }`}
          >
            <Icon className={`w-5 h-5 mb-2 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
            <p className="text-sm font-medium">{tpl.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{tpl.desc}</p>
          </button>
        );
      })}
    </div>
  );
}