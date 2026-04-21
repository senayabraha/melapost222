import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, CheckCircle2, Upload, X, Globe, Instagram, Facebook, Youtube } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import { CATEGORY_OPTIONS, CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/categories';
import { Badge } from '@/components/ui/badge';
import CategoryMultiSelect from '@/components/board/CategoryMultiSelect';

const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'];

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (!id) return;
    base44.entities.Post.filter({ id }).then((results) => {
      const post = results?.[0];
      if (post) setForm(post);
      setLoading(false);
    });
  }, [id]);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    set('image_url', file_url);
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const location = [form.street_address, form.city, form.state, form.zip_code].filter(Boolean).join(', ');
    const categories = form.categories?.length ? form.categories : (form.category ? [form.category] : []);
    await base44.entities.Post.update(id, {
      ...form,
      categories,
      category: String(categories[0] || ''),
      location,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => navigate('/my-posts'), 1500);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background"><Navbar />
        <div className="max-w-lg mx-auto px-4 py-24 text-center">
          <Button onClick={() => navigateToLogin()} className="bg-primary hover:bg-primary/90">Log In to Edit</Button>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="flex justify-center py-32"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /></div>
    </div>
  );

  if (!form) return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p className="text-muted-foreground">Post not found.</p>
        <Button className="mt-4" onClick={() => navigate('/my-posts')}>Back to My Posts</Button>
      </div>
    </div>
  );

  if (saved) return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-4" />
        <h2 className="text-xl font-bold">Post Updated!</h2>
        <p className="text-muted-foreground mt-1">Redirecting to My Posts...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <h2 className="text-2xl font-bold text-foreground">Edit Post</h2>
          <p className="text-muted-foreground mt-1 text-sm">Update your listing details.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Image */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h3 className="text-base font-semibold">Flyer / Photo</h3>
          {form.image_url ? (
            <div className="relative rounded-xl overflow-hidden border border-border">
              <img src={form.image_url} alt="Post" className="w-full max-h-72 object-contain bg-muted/30" />
              <button type="button" onClick={() => set('image_url', '')} className="absolute top-3 right-3 w-8 h-8 bg-foreground/70 hover:bg-foreground rounded-full flex items-center justify-center text-background">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-36 rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer bg-muted/20">
              {uploading ? <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /> : <><Upload className="w-6 h-6 text-muted-foreground mb-2" /><span className="text-sm text-muted-foreground">Click to upload</span></>}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          )}
        </div>

        {/* Post Details */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h3 className="text-base font-semibold">Post Details</h3>
          <div>
            <Label>Title *</Label>
            <Input className="mt-1.5" value={form.title || ''} onChange={(e) => set('title', e.target.value)} required />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea className="mt-1.5" rows={4} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div>
            <Label>Category * <span className="text-muted-foreground text-xs font-normal">(select up to 3)</span></Label>
            <div className="mt-2">
              <CategoryMultiSelect
                value={form.categories || (form.category ? [form.category] : [])}
                onChange={(cats) => {
                  set('categories', cats);
                  if (cats.length > 0) set('category', cats[0]);
                  else set('category', '');
                }}
              />
            </div>
          </div>
          <div>
            <Label>Event Date</Label>
            <Input type="date" className="mt-1.5" value={form.event_date || ''} onChange={(e) => set('event_date', e.target.value)} />
          </div>
          <div>
            <Label>Street Address</Label>
            <Input className="mt-1.5" value={form.street_address || ''} onChange={(e) => set('street_address', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <Label>City</Label>
              <Input className="mt-1.5" value={form.city || ''} onChange={(e) => set('city', e.target.value)} />
            </div>
            <div>
              <Label>State</Label>
              <Select value={form.state || ''} onValueChange={(v) => set('state', v)}>
                <SelectTrigger className="mt-1.5"><SelectValue placeholder="State" /></SelectTrigger>
                <SelectContent>{US_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>ZIP Code</Label>
              <Input className="mt-1.5" value={form.zip_code || ''} onChange={(e) => set('zip_code', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h3 className="text-base font-semibold">Contact Information</h3>
          <div>
            <Label>Name</Label>
            <Input className="mt-1.5" value={form.contact_name || ''} onChange={(e) => set('contact_name', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Phone</Label>
              <Input className="mt-1.5" type="tel" value={form.contact_phone || ''} onChange={(e) => set('contact_phone', e.target.value)} />
            </div>
            <div>
              <Label>Email</Label>
              <Input className="mt-1.5" type="email" value={form.contact_email || ''} onChange={(e) => set('contact_email', e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Social Media Links</h4>
            <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="Website URL" value={form.website_url || ''} onChange={(e) => set('website_url', e.target.value)} /></div>
            <div className="flex items-center gap-2"><Instagram className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="Instagram URL" value={form.instagram_url || ''} onChange={(e) => set('instagram_url', e.target.value)} /></div>
            <div className="flex items-center gap-2"><Facebook className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="Facebook URL" value={form.facebook_url || ''} onChange={(e) => set('facebook_url', e.target.value)} /></div>
            <div className="flex items-center gap-2"><span className="w-4 h-4 text-muted-foreground text-xs font-bold flex-shrink-0">TT</span><Input placeholder="TikTok URL" value={form.tiktok_url || ''} onChange={(e) => set('tiktok_url', e.target.value)} /></div>
            <div className="flex items-center gap-2"><Youtube className="w-4 h-4 text-muted-foreground flex-shrink-0" /><Input placeholder="YouTube URL" value={form.youtube_url || ''} onChange={(e) => set('youtube_url', e.target.value)} /></div>
          </div>
        </div>

        {/* Admin: Google Place ID */}
        {isAdmin && (
          <div className="bg-card rounded-2xl border border-border p-6 space-y-3">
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
          </div>
        )}

        {/* Admin: Post on Behalf of Business */}
        {isAdmin && (
          <div className="bg-card rounded-2xl border border-border p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">Post on Behalf of a Business</h3>
                <p className="text-sm text-muted-foreground mt-0.5">Enable so the business owner can claim this listing via email/phone verification.</p>
              </div>
              <button
                type="button"
                onClick={() => set('posted_by', form.posted_by === 'admin' ? 'user' : 'admin')}
                className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors ${form.posted_by === 'admin' ? 'bg-primary' : 'bg-muted'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.posted_by === 'admin' ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            {form.posted_by === 'admin' && (
              <div className="space-y-4 pt-1 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Enter the business owner's verified contact info. They must match this exactly to claim the listing.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit_claim_email">
                      Verified Business Email <span className="text-muted-foreground text-xs font-normal">(for claiming)</span>
                    </Label>
                    <Input
                      id="edit_claim_email"
                      type="email"
                      className="mt-1.5"
                      placeholder="owner@business.com"
                      value={form.contact_email || ''}
                      onChange={e => set('contact_email', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit_claim_phone">
                      Verified Business Phone <span className="text-muted-foreground text-xs font-normal">(for claiming)</span>
                    </Label>
                    <Input
                      id="edit_claim_phone"
                      type="tel"
                      className="mt-1.5"
                      placeholder="(555) 123-4567"
                      value={form.contact_phone || ''}
                      onChange={e => set('contact_phone', e.target.value)}
                    />
                  </div>
                </div>
                {!form.contact_email && !form.contact_phone ? (
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    ⚠ At least one verified contact (email or phone) is required so the business owner can claim this listing.
                  </p>
                ) : (
                  <p className="text-xs text-primary bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">
                    ✅ The business owner must enter this exact email or phone number to verify and claim ownership.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between pb-8">
          <Button type="button" variant="outline" onClick={() => navigate('/my-posts')}>Cancel</Button>
          <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90 px-8 gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}