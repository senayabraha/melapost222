import React from 'react';
import Navbar from '../components/layout/Navbar';
import { Truck, MapPin, Clock, Star, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const BENEFITS = [
  { icon: MapPin, title: 'Local Routes', desc: 'Find driving jobs and deliveries within your community.' },
  { icon: Clock, title: 'Flexible Hours', desc: 'Set your own schedule and work when it suits you best.' },
  { icon: Star, title: 'Trusted Network', desc: 'Connect with verified Ethiopian community businesses.' },
  { icon: Phone, title: 'Direct Contact', desc: 'Reach employers directly — no middlemen.' },
];

export default function ForDrivers() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-b from-primary/5 to-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Truck className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-foreground">For Drivers</h2>
              <p className="text-muted-foreground mt-1">Opportunities for Ethiopian community drivers</p>
            </div>
          </div>
          <p className="text-muted-foreground max-w-2xl mt-4 leading-relaxed">
            HabeshaBoard connects drivers with local businesses, events, and community members who need 
            reliable transportation services. Whether you drive professionally or part-time, find opportunities 
            that fit your schedule.
          </p>
          <div className="flex gap-3 mt-6 flex-wrap">
            <Link to="/?category=service">
              <Button className="bg-primary hover:bg-primary/90 gap-2">
                <Truck className="w-4 h-4" /> Browse Driver Jobs
              </Button>
            </Link>
            <Link to="/submit">
              <Button variant="outline" className="gap-2">Post a Driving Opportunity</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <h3 className="text-xl font-bold mb-8 text-foreground">Why Drive with HabeshaBoard?</h3>
        <div className="grid sm:grid-cols-2 gap-5">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-card rounded-2xl border border-border p-6 flex gap-4 items-start">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">{title}</h4>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-card rounded-2xl border border-border p-8 text-center">
          <h3 className="text-xl font-bold text-foreground mb-2">Ready to get started?</h3>
          <p className="text-muted-foreground mb-6">Browse available postings or reach out to our team for more information.</p>
          <div className="flex justify-center gap-3 flex-wrap">
            <Link to="/contact">
              <Button variant="outline">Contact Us</Button>
            </Link>
            <Link to="/">
              <Button className="bg-primary hover:bg-primary/90">Visit the Board</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}