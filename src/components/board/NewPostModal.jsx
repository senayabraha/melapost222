import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Loader2, ArrowLeft, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import TemplateSelector from './TemplateSelector';

import { CATEGORY_OPTIONS } from '@/lib/categories';

const TEMPLATE_CATEGORY_MAP = {
  event_template: 'event',
  business_card_template: 'business',
  roommate_template: 'roommate',
  rental_template: 'rental',
  general_template: 'other',
};

export default function NewPostModal({ open, onClose, onCreated }) {
  const [step, setStep] = useState(1);
  const [templateType, setTemplateType] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', category: '', image_url: '',
    contact_name: '', contact_phone: '', contact_email: '',
    location: '', event_date: ''
  });

  const resetForm = () => {
    setStep(1);
    setTemplateType('');
    setForm({ title: '', description: '', category: '', image_url: '', contact_name: '', contact_phone: '', contact_email: '', location: '', event_date: '' });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleTemplateSelect = (tpl) => {
    setTemplateType(tpl);
    const mappedCategory = TEMPLATE_CATEGORY_MAP[tpl] || '';
    setForm(prev => ({ ...prev, category: mappedCategory }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm(prev => ({ ...prev, image_url: file_url }));
    setUploading(false);
  };

  const handleSubmit = async () => {
    setSaving(true);
    const pinColors = ['red', 'yellow', 'blue', 'green', 'purple', 'orange'];
    const pin_color = pinColors[Math.floor(Math.random() * pinColors.length)];
    await base44.entities.Post.create({
      ...form,
      template_type: templateType,
      pin_color
    });
    setSaving(false);
    onCreated();
    handleClose();
  };

  const isImageMode = templateType === 'custom_image';

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? 'Choose How to Post' : step === 2 ? 'Add Your Info' : 'Contact Details'}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Template Selection */}
        {step === 1 && (
          <div className="space-y-4">
            <TemplateSelector selected={templateType} onSelect={handleTemplateSelect} />
            <div className="flex justify-end">
              <Button disabled={!templateType} onClick={() => setStep(2)} className="gap-2">
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Main Info */}
        {step === 2 && (
          <div className="space-y-4">
            {isImageMode && (
              <div>
                <Label>Upload Your Flyer / Photo</Label>
                <div className="mt-2">
                  {form.image_url ? (
                    <div className="relative rounded-lg overflow-hidden border border-border">
                      <img src={form.image_url} alt="Uploaded" className="w-full max-h-48 object-contain" />
                      <Button
                        variant="secondary"
                        size="sm"
                        className="absolute bottom-2 right-2"
                        onClick={() => setForm(prev => ({ ...prev, image_url: '' }))}
                      >
                        Change
                      </Button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center h-36 rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-colors bg-muted/30">
                      {uploading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                      ) : (
                        <>
                          <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">Tap to upload photo</span>
                        </>
                      )}
                      <input type="file" accept="image/*,application/pdf" className="hidden" onChange={handleImageUpload} />
                    </label>
                  )}
                </div>
              </div>
            )}

            <div>
              <Label>Title *</Label>
              <Input
                className="mt-1"
                placeholder="What's this about?"
                value={form.title}
                onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                className="mt-1"
                rows={3}
                placeholder="Add details..."
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category *</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm(prev => ({ ...prev, category: val }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Event Date</Label>
                <Input
                  type="date"
                  className="mt-1"
                  value={form.event_date}
                  onChange={(e) => setForm(prev => ({ ...prev, event_date: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label>Location</Label>
              <Input
                className="mt-1"
                placeholder="Address or area"
                value={form.location}
                onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)} className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button
                disabled={!form.title || !form.category}
                onClick={() => setStep(3)}
                className="gap-2"
              >
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Contact Details */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <Label>Your Name</Label>
              <Input
                className="mt-1"
                placeholder="Name"
                value={form.contact_name}
                onChange={(e) => setForm(prev => ({ ...prev, contact_name: e.target.value }))}
              />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input
                className="mt-1"
                placeholder="(555) 123-4567"
                value={form.contact_phone}
                onChange={(e) => setForm(prev => ({ ...prev, contact_phone: e.target.value }))}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                className="mt-1"
                type="email"
                placeholder="email@example.com"
                value={form.contact_email}
                onChange={(e) => setForm(prev => ({ ...prev, contact_email: e.target.value }))}
              />
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="ghost" onClick={() => setStep(2)} className="gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Post to Board
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}