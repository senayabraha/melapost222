import React from 'react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Phone, Clock, User } from 'lucide-react';

import { CATEGORY_LABELS } from '@/lib/categories';

export default function ListingCard({ post, onClick }) {
  return (
    <button
      onClick={() => onClick(post)}
      className="group w-full text-left bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300 overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row">
        {/* Image */}
        {post.image_url && (
          <div className="sm:w-44 sm:min-h-[140px] flex-shrink-0 overflow-hidden">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-40 sm:h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="text-xs">
              {CATEGORY_LABELS[post.category] || post.category}
            </Badge>
            {post.event_date && (
              <Badge variant="outline" className="text-xs gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(post.event_date), 'MMM d, yyyy')}
              </Badge>
            )}
          </div>

          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
            {post.title}
          </h3>

          {post.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {post.description}
            </p>
          )}

          <div className="flex items-center gap-4 flex-wrap pt-1">
            {post.contact_name && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <User className="w-3 h-3" /> {post.contact_name}
              </span>
            )}
            {post.location && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {post.location}
              </span>
            )}
            {post.contact_phone && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Phone className="w-3 h-3" /> {post.contact_phone}
              </span>
            )}
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
              <Clock className="w-3 h-3" />
              {format(new Date(post.created_date), 'MMM d')}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}