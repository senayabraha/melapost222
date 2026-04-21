import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { SelectMobile } from '@/components/ui/select-mobile';

import { Upload, Loader2, CheckCircle2, X, FileText, LogIn, Globe, Instagram, Facebook, Youtube } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import TemplateSelector from '../components/board/TemplateSelector';
import { CATEGORY_OPTIONS } from '@/lib/categories';
import CategoryMultiSelect from '@/components/board/CategoryMultiSelect';
import { geocodeQuery } from '@/lib/locationUtils';

const TEMPLATE_CATEGORY_MAP = {
  event_template: 'event',
  business_card_template: 'business',
  roommate_template: 'roommate',
  rental_template: 'rental',
  general_template: 'other',
};

const PIN_COLORS = ['red', 'yellow', 'blue', 'green', 'purple', 'orange'];
const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'];

export default function Submit() {
  const navigate = useNavigate();
  const { isAuthenticated, user, navigateToLogin } = useAuth();
  const [templateType, setTemplateType] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isAdminPost, setIsAdminPost] = useState(false);
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPhone, setClaimPhone] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', category: '', categories: [], image_url: '',
    contact_name: '', contact_phone: '', contact_email: '',
    website_url: '', instagram_url: '', facebook_url: '', tiktok_url: '', youtube_url: '',
    street_address: '', city: '', state: '', zip_code: '',
    event_date: '',
  });

  const isAdmin = user?.role === 'admin';

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleTemplateSelect = (tpl) => {
    setTemplateType(tpl);
    const mappedCategory = TEMPLATE_CATEGORY_MAP[tpl] || '';
    if (mappedCategory) set('category', mappedCategory);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set('image_url', file_url);
    if (!templateType) setTemplateType('custom_image');
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigateToLogin(); return; }
    setSaving(true);
    const pin_color = PIN_COLORS[Math.floor(Math.random() * PIN_COLORS.length)];
    const locationStr = [form.street_address, form.city, form.state, form.zip_code].filter(Boolean).join(', ');
    let lat, lng;
    if (locationStr) {
      try {
        const coords = await geocodeQuery(locationStr);
        if (coords) { lat = coords.lat; lng = coords.lng; }
      } catch (_) { /* geocoding failed, proceed without coords */ }
    }
    await base44.entities.Post.create({
      ...form,
      category: String(form.categories?.[0] || form.category || ''),
      location: locationStr,
      template_type: templateType || 'general_template',
      pin_color,
      star_count: 0,
      lat, lng,
      owner_email: user.email,
      posted_by: isAdmin && isAdminPost ? 'admin' : 'user',
      ...(isAdmin && isAdminPost && claimEmail ? { contact_email: claimEmail } : {}),
      ...(isAdmin && isAdminPost && claimPhone ? { contact_phone: claimPhone } : {}),
    });
    setSaving(false);
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setTemplateType('');
    setForm({ title: '', description: '', category: '', categories: [], image_url: '', contact_name: '', contact_phone: '', contact_email: '', website_url: '', instagram_url: '', facebook_url: '', tiktok_url: '', youtube_url: '', street_address: '', city: '', state: '', zip_code: '', event_date: '' });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <LogIn className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Sign In to Post</h2>
          <p className="text-muted-foreground mb-8">You need to log in to submit a post to HabeshaBoard.</p>
          <Button onClick={() => navigateToLogin()} className="bg-primary hover:bg-primary/90 gap-2">
            <LogIn className="w-4 h-4" /> Log In with Google
          </Button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-24 text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Posted Successfully!</h2>
          <p className="text-muted-foreground mb-8">Your post is now live on the community board.</p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={handleReset}>Post Another</Button>
            <Button onClick={() => navigate('/')} className="bg-primary hover:bg-primary/90">View Board</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">Submit a Post</h2>
          <p className="text-muted-foreground mt-2">Upload a photo or fill in the form below.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* Step 1: Post Type */}
        <section className="bg-card rounded-2xl border border-border p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-foreground mb-1">Step 1 — Choose a Post Type</h3>
            <p className="text-sm text-muted-foreground">Pick how you'd like to share your information.</p>
          </div>
          <TemplateSelector selected={templateType} onSelect={handleTemplateSelect} />
        </section>

        {/* Step 2: Upload Image */}
        <section className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-foreground mb-1">Step 2 — Upload Your Flyer / Photo</h3>
            <p className="text-sm text-muted-foreground">Upload from your gallery or take a photo of your flyer or business card.</p>
          </div>
          {form.image_url ? (
            <div className="relative rounded-xl overflow-hidden border border-border">
              <img src={form.image_url} alt="Uploaded flyer" className="w-full max-h-80 object-contain bg-muted/30" />
              <button type="button" onClick={() => set('image_url', '')} className="absolute top-3 right-3 w-8 h-8 bg-foreground/70 hover:bg-foreground rounded-full flex items-center justify-center text-background transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-colors bg-muted/20 group">
              {uploading ? (
                <><Loader2 className="w-8 h-8 animate-spin text-muted-foreground mb-2" /><span className="text-sm text-muted-foreground">Uploading...</span></>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                    <Upload className="w-6 h-6 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-foreground">Click to upload from gallery</span>
                  <span className="text-xs text-muted-foreground mt-1">PNG, JPG, HEIC up to 10MB</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          )}
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <FileText className="w-3 h-3" /> You can also skip the photo and fill out the form below.
          </p>
        </section>

        {/* Step 3: Post Details */}
        <section className="bg-card rounded-2xl border border-border p-6 space-y-5">
          <h3 className="text-base font-semibold text-foreground mb-1">Step 3 — Post Details</h3>
          <div>
            <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
            <Input id="title" className="mt-1.5" placeholder="e.g. Ethiopian Cultural Night, Room for Rent..." value={form.title} onChange={(e) => set('title', e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" className="mt-1.5" rows={5} placeholder="Describe your post in detail..." value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div>
            <Label>Category <span className="text-destructive">*</span> <span className="text-muted-foreground text-xs font-normal">(select up to 3)</span></Label>
            <div className="mt-2">
              <CategoryMultiSelect
                value={form.categories}
                onChange={(cats) => {
                  set('categories', cats);
                  if (cats.length > 0) set('category', cats[0]);
                  else set('category', '');
                }}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="event_date">Event Date <span className="text-muted-foreground text-xs">(if applicable)</span></Label>
            <Input id="event_date" type="date" className="mt-1.5" value={form.event_date} onChange={(e) => set('event_date', e.target.value)} />
          </div>
          <div>
            <Label htmlFor="street_address">Street Address</Label>
            <Input id="street_address" className="mt-1.5" placeholder="123 Main St" value={form.street_address} onChange={(e) => set('street_address', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <Label htmlFor="city">City</Label>
              <Input id="city" className="mt-1.5" placeholder="City" value={form.city} onChange={(e) => set('city', e.target.value)} />
            </div>
            <SelectMobile
              value={form.state}
              onValueChange={(v) => set('state', v)}
              options={US_STATES.map(s => ({ value: s, label: s }))}
              placeholder="State"
            >
              <div>
                <Label htmlFor="state">State</Label>
                <div className="relative mt-1.5">
                  <select
                    id="state"
                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none min-h-[44px]"
                    value={form.state}
                    onChange={(e) => set('state', e.target.value)}
                  >
                    <option value="" disabled>State</option>
                    {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-chevron-down opacity-50"><path d="m6 9 6 6 6-6"/></svg>
                  </div>
                </div>
              </div>
            </SelectMobile>
            <div>
              <Label htmlFor="zip_code">ZIP Code</Label>
              <Input id="zip_code" className="mt-1.5" placeholder="20910" value={form.zip_code} onChange={(e) => set('zip_code', e.target.value)} />
            </div>
          </div>
        </section>

        {/* Step 4: Contact Info */}
        <section className="bg-card rounded-2xl border border-border p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-foreground mb-1">Step 4 — Contact Information</h3>
            <p className="text-sm text-muted-foreground">So people can reach you about your post.</p>
          </div>
          <div>
            <Label htmlFor="contact_name">Your Name</Label>
            <Input id="contact_name" className="mt-1.5" placeholder="Full name" value={form.contact_name} onChange={(e) => set('contact_name', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contact_phone">Phone Number</Label>
              <Input id="contact_phone" className="mt-1.5" type="tel" placeholder="(555) 123-4567" value={form.contact_phone} onChange={(e) => set('contact_phone', e.target.value)} />
            </div>
            <div>
              <Label htmlFor="contact_email">Email Address</Label>
              <Input id="contact_email" className="mt-1.5" type="email" placeholder="you@email.com" value={form.contact_email} onChange={(e) => set('contact_email', e.target.value)} />
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Social Media Links <span className="text-xs text-muted-foreground font-normal">(optional)</span></h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="Website URL" value={form.website_url} onChange={(e) => set('website_url', e.target.value)} /></div>
              <div className="flex items-center gap-2"><Instagram className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="Instagram URL" value={form.instagram_url} onChange={(e) => set('instagram_url', e.target.value)} /></div>
              <div className="flex items-center gap-2"><Facebook className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="Facebook URL" value={form.facebook_url} onChange={(e) => set('facebook_url', e.target.value)} /></div>
              <div className="flex items-center gap-2"><span className="w-4 h-4 text-muted-foreground flex-shrink-0 text-xs font-bold">TT</span><Input placeholder="TikTok URL" value={form.tiktok_url} onChange={(e) => set('tiktok_url', e.target.value)} /></div>
              <div className="flex items-center gap-2"><Youtube className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="YouTube URL" value={form.youtube_url} onChange={(e) => set('youtube_url', e.target.value)} /></div>
            </div>
          </div>
        </section>

        {/* Admin: Google Place ID */}
        {isAdmin && (
          <section className="bg-card rounded-2xl border border-border p-6 space-y-3">
            <h3 className="text-base font-semibold">Google Place ID <span className="text-muted-foreground text-xs font-normal">(admin only)</span></h3>
            <p className="text-sm text-muted-foreground">Used to automatically fetch the business photo from Google Maps if no image is uploaded.</p>
            <div>
              <Label htmlFor="place_id">Place ID</Label>
              <Input
                id="place_id"
                className="mt-1.5"
                placeholder="e.g. ChIJN1t_tDeuEmsRUsoyG83frY4"
                value={form.place_id || ''}
                onChange={e => set('place_id', e.target.value)}
              />
            </div>
          </section>
        )}

        {/* Admin: Post on Behalf of Business */}
        {isAdmin && (
          <section className="bg-card rounded-2xl border border-border p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                  Post on Behalf of a Business
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">Enable so the business owner can claim this listing later via email/phone verification.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAdminPost(p => !p)}
                className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors ${isAdminPost ? 'bg-primary' : 'bg-muted'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${isAdminPost ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            {isAdminPost && (
              <div className="space-y-4 pt-1 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Enter the business owner's verified contact info below. They must match this exactly to claim the listing.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="claim_email">
                      Verified Business Email <span className="text-muted-foreground text-xs font-normal">(for claiming)</span>
                    </Label>
                    <Input
                      id="claim_email"
                      type="email"
                      className="mt-1.5"
                      placeholder="owner@business.com"
                      value={claimEmail}
                      onChange={e => setClaimEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="claim_phone">
                      Verified Business Phone <span className="text-muted-foreground text-xs font-normal">(for claiming)</span>
                    </Label>
                    <Input
                      id="claim_phone"
                      type="tel"
                      className="mt-1.5"
                      placeholder="(555) 123-4567"
                      value={claimPhone}
                      onChange={e => setClaimPhone(e.target.value)}
                    />
                  </div>
                </div>
                {(!claimEmail && !claimPhone) && (
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    ⚠ At least one verified contact (email or phone) is required so the business owner can claim this listing.
                  </p>
                )}
                {(claimEmail || claimPhone) && (
                  <p className="text-xs text-primary bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">
                    ✅ The business owner must enter this exact email or phone number to verify and claim ownership.
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* Submit */}
        <div className="flex justify-end pb-8">
          <Button type="submit" size="lg" disabled={saving || !form.title || form.categories.length === 0 || (isAdminPost && !claimEmail && !claimPhone)} className="bg-primary hover:bg-primary/90 px-10 gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Posting...' : 'Post to Community Board'}
          </Button>
        </div>
      </form>
    </div>
  );
}