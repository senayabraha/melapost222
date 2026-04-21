import React from 'react';
import Navbar from '../components/layout/Navbar';
import { Mail, Phone, MessageCircle } from 'lucide-react';

export default function Contact() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">Contact Us</h2>
          <p className="text-muted-foreground mt-2">We'd love to hear from you. Reach out to the HabeshaBoard team.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-card rounded-2xl border border-border p-8 space-y-8">

          <div className="flex items-start gap-5">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Mail className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-lg">Email</h3>
              <p className="text-muted-foreground text-sm mt-1">Send us an email anytime. We try to respond within 24 hours.</p>
              <a
                href="mailto:Senayabraha.w@gmail.com"
                className="mt-2 inline-block text-primary font-medium hover:underline text-base"
              >
                Senayabraha.w@gmail.com
              </a>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-start gap-5">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-lg">Phone</h3>
              <p className="text-muted-foreground text-sm mt-1">Call or text us during business hours.</p>
              <a
                href="tel:7027898889"
                className="mt-2 inline-block text-primary font-medium hover:underline text-base"
              >
                (702) 789-8889
              </a>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="flex items-start gap-5">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-lg">Community</h3>
              <p className="text-muted-foreground text-sm mt-1">
                HabeshaBoard is a community-driven platform for Ethiopian communities. 
                Whether you have a question, want to report an issue, or just want to say hello — we're here for you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}