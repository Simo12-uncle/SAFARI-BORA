import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DestinationsSection } from './components/DestinationsSection';
import { PackagesSection } from './components/PackagesSection';
import { AccommodationsSection } from './components/AccommodationsSection';
import { AboutSection } from './components/AboutSection';
import { GallerySection } from './components/GallerySection';
import { ReviewsSection } from './components/ReviewsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { BookingModal, BookingItemType } from './components/BookingModal';
import { AdminLogin } from './components/AdminLogin';
import { AdminLayout, AdminTab } from './components/admin/AdminLayout';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminDestinations } from './components/admin/AdminDestinations';
import { AdminPackages } from './components/admin/AdminPackages';
import { AdminAccommodations } from './components/admin/AdminAccommodations';
import { AdminBookings } from './components/admin/AdminBookings';
import { AdminCustomers } from './components/admin/AdminCustomers';
import { AdminPayments } from './components/admin/AdminPayments';
import { AdminGallery } from './components/admin/AdminGallery';
import { AdminReviews } from './components/admin/AdminReviews';
import { AdminSettings } from './components/admin/AdminSettings';
import { AdminProfile } from './components/admin/AdminProfile';

import {
  Destination,
  TourPackage,
  Accommodation,
  GalleryItem,
  Review,
  WebsiteSettings,
  AdminUser
} from './types';
import {
  fetchWebsiteSettings,
  fetchDestinations,
  fetchPackages,
  fetchAccommodations,
  fetchGallery,
  fetchReviews,
  getAdminMe,
  removeAdminToken,
  getAdminToken
} from './lib/api';
import { Loader2 } from 'lucide-react';

export default function App() {
  // Public data state
  const [settings, setSettings] = useState<WebsiteSettings>({
    company_name: 'Safari Bora Kenya',
    logo_url: '',
    hero_image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=85',
    hero_title: 'Experience The Untamed Heart Of Kenya',
    hero_subtitle: 'From the iconic Maasai Mara to Amboseli under Kilimanjaro and Diani Beach. Handcrafted tours with instant M-Pesa booking.',
    about_us: 'Safari Bora Kenya is a registered tour and travel agency based in Nairobi, Kenya. Our mission is to immerse travelers from across the globe in the untamed grandeur of East Africa while actively supporting local wildlife conservancies and indigenous communities.',
    phone: '+254 722 550 889',
    whatsapp: '+254722550889',
    email: 'info@safaribora.co.ke',
    address: 'Kilimani Business Plaza, Argwings Kodhek Rd, Suite 4B, Nairobi, Kenya',
    google_maps_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15955.19777553597!2d36.7844!3d-1.2982!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f109675276e83%3A0x6283b0f55562725!2sKilimani%2C%20Nairobi!5e0!3m2!1sen!2ske!4v1700000000000',
    footer_text: '© 2026 Safari Bora Kenya Tours & Travel. All rights reserved. M-Pesa enabled via PayHero Kenya.'
  });

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // View state: 'public' | 'admin'
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedBookingItem, setSelectedBookingItem] = useState<{
    type: BookingItemType;
    item: TourPackage | Accommodation | Destination;
  } | null>(null);

  // Load all public data
  const loadPublicData = async () => {
    try {
      const [setsData, dests, pkgs, accs, gal, revs] = await Promise.all([
        fetchWebsiteSettings().catch(() => null),
        fetchDestinations().catch(() => []),
        fetchPackages().catch(() => []),
        fetchAccommodations().catch(() => []),
        fetchGallery().catch(() => []),
        fetchReviews().catch(() => [])
      ]);

      if (setsData?.settings) {
        setSettings(setsData.settings);
      }
      setDestinations(dests);
      setPackages(pkgs);
      setAccommodations(accs);
      setGallery(gal);
      setReviews(revs);
    } catch (e) {
      console.error('Error loading initial data', e);
    } finally {
      setLoading(false);
    }
  };

  // Check admin session
  useEffect(() => {
    loadPublicData();

    // Check if token exists
    const token = getAdminToken();
    if (token) {
      getAdminMe()
        .then(res => {
          setAdminUser(res.user);
          // If URL has #admin, switch to admin view
          if (window.location.hash === '#admin') {
            setViewMode('admin');
          }
        })
        .catch(() => {
          removeAdminToken();
        });
    } else if (window.location.hash === '#admin') {
      setLoginModalOpen(true);
    }
  }, []);

  // Listen for hash changes
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === '#admin') {
        if (adminUser) {
          setViewMode('admin');
        } else {
          setLoginModalOpen(true);
        }
      } else if (window.location.hash === '#home' || window.location.hash === '') {
        setViewMode('public');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [adminUser]);

  const handleOpenBooking = (type?: BookingItemType, item?: TourPackage | Accommodation | Destination) => {
    if (type && item) {
      setSelectedBookingItem({ type, item });
    } else {
      setSelectedBookingItem(null);
    }
    setBookingModalOpen(true);
  };

  const handleOpenAdmin = () => {
    if (adminUser) {
      setViewMode('admin');
      window.location.hash = 'admin';
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleLoginSuccess = (user: AdminUser) => {
    setAdminUser(user);
    setViewMode('admin');
    window.location.hash = 'admin';
  };

  const handleLogout = () => {
    removeAdminToken();
    setAdminUser(null);
    setViewMode('public');
    window.location.hash = '';
  };

  const handleExitToWebsite = () => {
    setViewMode('public');
    window.location.hash = '';
  };

  const handleExploreClick = () => {
    const el = document.getElementById('packages');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-stone-300">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin mb-4" />
        <span className="font-serif text-lg text-white">Safari Bora Kenya</span>
        <span className="text-xs text-stone-500 mt-1">Loading safari experiences...</span>
      </div>
    );
  }

  // If Admin view is active and user is logged in
  if (viewMode === 'admin' && adminUser) {
    return (
      <AdminLayout
        user={adminUser}
        settings={settings}
        activeTab={adminTab}
        onSelectTab={setAdminTab}
        onLogout={handleLogout}
        onExitToWebsite={handleExitToWebsite}
      >
        {adminTab === 'dashboard' && <AdminDashboard onNavigate={setAdminTab} />}
        {adminTab === 'destinations' && <AdminDestinations />}
        {adminTab === 'packages' && <AdminPackages />}
        {adminTab === 'accommodations' && <AdminAccommodations />}
        {adminTab === 'bookings' && <AdminBookings />}
        {adminTab === 'customers' && <AdminCustomers />}
        {adminTab === 'payments' && <AdminPayments />}
        {adminTab === 'gallery' && <AdminGallery />}
        {adminTab === 'reviews' && <AdminReviews />}
        {adminTab === 'settings' && <AdminSettings onSettingsSaved={setSettings} />}
        {adminTab === 'profile' && <AdminProfile user={adminUser} onUserUpdated={setAdminUser} />}
      </AdminLayout>
    );
  }

  // Default: Public Website
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 selection:bg-amber-600 selection:text-white font-sans antialiased">
      {/* Navigation Header */}
      <Navbar
        settings={settings}
        onOpenBooking={() => handleOpenBooking()}
        onOpenAdmin={handleOpenAdmin}
      />

      <main>
        {/* Hero Section */}
        <Hero
          settings={settings}
          onExploreClick={handleExploreClick}
          onOpenBooking={() => handleOpenBooking()}
        />

        {/* Featured Destinations */}
        <DestinationsSection
          destinations={destinations}
          onBookItem={(type, item) => handleOpenBooking(type, item)}
        />

        {/* Tour Packages */}
        <PackagesSection
          packages={packages}
          onBookItem={(type, item) => handleOpenBooking(type, item)}
        />

        {/* Accommodations */}
        <AccommodationsSection
          accommodations={accommodations}
          onBookItem={(type, item) => handleOpenBooking(type, item)}
        />

        {/* About Us */}
        <AboutSection
          settings={settings}
          onExploreClick={handleExploreClick}
        />

        {/* Gallery */}
        <GallerySection items={gallery} />

        {/* Reviews */}
        <ReviewsSection reviews={reviews} />

        {/* Contact & Map */}
        <ContactSection settings={settings} />
      </main>

      {/* Footer */}
      <Footer
        settings={settings}
        onOpenAdmin={handleOpenAdmin}
        onOpenBooking={() => handleOpenBooking()}
      />

      {/* Floating WhatsApp Action Button */}
      <WhatsAppButton
        whatsappNumber={settings.whatsapp}
        companyName={settings.company_name}
      />

      {/* Booking System Modal */}
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialItem={selectedBookingItem}
        packages={packages}
        accommodations={accommodations}
        destinations={destinations}
      />

      {/* Admin Login Modal */}
      <AdminLogin
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
