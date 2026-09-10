import {
  Destination,
  TourPackage,
  Accommodation,
  GalleryItem,
  Review,
  WebsiteSettings,
  Booking,
  Payment,
  Customer,
  DashboardStats,
  AdminUser
} from '../types';

const TOKEN_KEY = 'safari_bora_admin_token';

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeAdminToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(): Record<string, string> {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// =====================================
// PUBLIC API
// =====================================

export async function fetchWebsiteSettings(): Promise<{ settings: WebsiteSettings; payheroConfigured: boolean }> {
  const res = await fetch('/api/public/settings');
  if (!res.ok) throw new Error('Failed to load settings');
  return res.json();
}

export async function fetchDestinations(): Promise<Destination[]> {
  const res = await fetch('/api/public/destinations');
  if (!res.ok) throw new Error('Failed to load destinations');
  return res.json();
}

export async function fetchPackages(): Promise<TourPackage[]> {
  const res = await fetch('/api/public/packages');
  if (!res.ok) throw new Error('Failed to load packages');
  return res.json();
}

export async function fetchAccommodations(): Promise<Accommodation[]> {
  const res = await fetch('/api/public/accommodations');
  if (!res.ok) throw new Error('Failed to load accommodations');
  return res.json();
}

export async function fetchGallery(): Promise<GalleryItem[]> {
  const res = await fetch('/api/public/gallery');
  if (!res.ok) throw new Error('Failed to load gallery');
  return res.json();
}

export async function fetchReviews(): Promise<Review[]> {
  const res = await fetch('/api/public/reviews');
  if (!res.ok) throw new Error('Failed to load reviews');
  return res.json();
}

export async function submitContact(data: { name: string; email: string; phone?: string; message: string }): Promise<any> {
  const res = await fetch('/api/public/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to send message');
  }
  return res.json();
}

// =====================================
// BOOKING & PAYHERO API
// =====================================

export interface CreateBookingPayload {
  fullName: string;
  phone: string;
  email: string;
  itemType: 'tour' | 'accommodation' | 'destination';
  itemId: string;
  itemName: string;
  startDate: string;
  endDate?: string;
  numPeople: number;
  specialRequests?: string;
  totalAmount: number;
}

export async function createBooking(payload: CreateBookingPayload): Promise<{ success: boolean; bookingId: string; totalAmount: number }> {
  const res = await fetch('/api/public/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create booking');
  }
  return res.json();
}

export async function initiatePayment(bookingId: string, phoneNumber: string): Promise<any> {
  const res = await fetch('/api/public/payments/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId, phoneNumber })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to initiate PayHero payment');
  }
  return res.json();
}

export async function checkPaymentStatus(paymentIdOrBookingId: string): Promise<any> {
  const res = await fetch(`/api/public/payments/${paymentIdOrBookingId}/status`);
  if (!res.ok) {
    throw new Error('Failed to check payment status');
  }
  return res.json();
}

// =====================================
// AUTH API
// =====================================

export async function loginAdmin(username: string, password: string): Promise<{ token: string; user: AdminUser }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Invalid credentials');
  }
  const data = await res.json();
  setAdminToken(data.token);
  return data;
}

export async function getAdminMe(): Promise<{ user: AdminUser }> {
  const res = await fetch('/api/auth/me', {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Unauthorized');
  return res.json();
}

export async function updateAdminProfile(data: any): Promise<any> {
  const res = await fetch('/api/auth/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update profile');
  }
  return res.json();
}

// =====================================
// FILE UPLOAD API
// =====================================

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('photo', file);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to upload photo');
  }
  const data = await res.json();
  return data.url;
}

// =====================================
// ADMIN CRUD API
// =====================================

export async function fetchAdminStats(): Promise<DashboardStats> {
  const res = await fetch('/api/admin/stats', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch admin stats');
  return res.json();
}

// Destinations
export async function fetchAdminDestinations(): Promise<Destination[]> {
  const res = await fetch('/api/admin/destinations', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load destinations');
  return res.json();
}

export async function createDestination(data: Partial<Destination>): Promise<any> {
  const res = await fetch('/api/admin/destinations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create destination');
  return res.json();
}

export async function updateDestination(id: string, data: Partial<Destination>): Promise<any> {
  const res = await fetch(`/api/admin/destinations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update destination');
  return res.json();
}

export async function deleteDestination(id: string): Promise<any> {
  const res = await fetch(`/api/admin/destinations/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete destination');
  return res.json();
}

export async function toggleDestination(id: string): Promise<any> {
  const res = await fetch(`/api/admin/destinations/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to toggle destination');
  return res.json();
}

// Packages
export async function fetchAdminPackages(): Promise<TourPackage[]> {
  const res = await fetch('/api/admin/packages', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load packages');
  return res.json();
}

export async function createPackage(data: Partial<TourPackage>): Promise<any> {
  const res = await fetch('/api/admin/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create package');
  return res.json();
}

export async function updatePackage(id: string, data: Partial<TourPackage>): Promise<any> {
  const res = await fetch(`/api/admin/packages/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update package');
  return res.json();
}

export async function deletePackage(id: string): Promise<any> {
  const res = await fetch(`/api/admin/packages/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete package');
  return res.json();
}

export async function togglePackage(id: string): Promise<any> {
  const res = await fetch(`/api/admin/packages/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to toggle package');
  return res.json();
}

// Accommodations
export async function fetchAdminAccommodations(): Promise<Accommodation[]> {
  const res = await fetch('/api/admin/accommodations', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load accommodations');
  return res.json();
}

export async function createAccommodation(data: Partial<Accommodation>): Promise<any> {
  const res = await fetch('/api/admin/accommodations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create accommodation');
  return res.json();
}

export async function updateAccommodation(id: string, data: Partial<Accommodation>): Promise<any> {
  const res = await fetch(`/api/admin/accommodations/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update accommodation');
  return res.json();
}

export async function deleteAccommodation(id: string): Promise<any> {
  const res = await fetch(`/api/admin/accommodations/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete accommodation');
  return res.json();
}

export async function toggleAccommodation(id: string): Promise<any> {
  const res = await fetch(`/api/admin/accommodations/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to toggle accommodation');
  return res.json();
}

// Gallery
export async function fetchAdminGallery(): Promise<GalleryItem[]> {
  const res = await fetch('/api/admin/gallery', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load gallery');
  return res.json();
}

export async function createGalleryItem(data: { title: string; photo: string; caption?: string; is_published?: number }): Promise<any> {
  const res = await fetch('/api/admin/gallery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to add photo to gallery');
  return res.json();
}

export async function updateGalleryItem(id: string, data: Partial<GalleryItem>): Promise<any> {
  const res = await fetch(`/api/admin/gallery/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update gallery photo');
  return res.json();
}

export async function deleteGalleryItem(id: string): Promise<any> {
  const res = await fetch(`/api/admin/gallery/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete photo');
  return res.json();
}

// Reviews
export async function fetchAdminReviews(): Promise<Review[]> {
  const res = await fetch('/api/admin/reviews', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load reviews');
  return res.json();
}

export async function createReview(data: Partial<Review>): Promise<any> {
  const res = await fetch('/api/admin/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create review');
  return res.json();
}

export async function updateReview(id: string, data: Partial<Review>): Promise<any> {
  const res = await fetch(`/api/admin/reviews/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to update review');
  return res.json();
}

export async function deleteReview(id: string): Promise<any> {
  const res = await fetch(`/api/admin/reviews/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete review');
  return res.json();
}

export async function toggleReview(id: string): Promise<any> {
  const res = await fetch(`/api/admin/reviews/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to toggle review');
  return res.json();
}

// Bookings
export async function fetchAdminBookings(status?: string, search?: string): Promise<Booking[]> {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.append('status', status);
  if (search) params.append('search', search);

  const res = await fetch(`/api/admin/bookings?${params.toString()}`, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load bookings');
  return res.json();
}

export async function updateBookingStatus(id: string, bookingStatus: string): Promise<any> {
  const res = await fetch(`/api/admin/bookings/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ bookingStatus })
  });
  if (!res.ok) throw new Error('Failed to update booking status');
  return res.json();
}

// Customers
export async function fetchAdminCustomers(): Promise<Customer[]> {
  const res = await fetch('/api/admin/customers', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load customers');
  return res.json();
}

// Payments
export async function fetchAdminPayments(): Promise<Payment[]> {
  const res = await fetch('/api/admin/payments', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load payments');
  return res.json();
}

// Settings
export async function fetchAdminSettings(): Promise<WebsiteSettings> {
  const res = await fetch('/api/admin/settings', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load settings');
  return res.json();
}

export async function updateAdminSettings(settings: Partial<WebsiteSettings>): Promise<any> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(settings)
  });
  if (!res.ok) throw new Error('Failed to save settings');
  return res.json();
}
