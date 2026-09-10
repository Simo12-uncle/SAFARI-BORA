export interface Destination {
  id: string;
  name: string;
  photo: string;
  description: string;
  location: string;
  starting_price: number;
  is_published: number;
  created_at: string;
}

export interface TourPackage {
  id: string;
  name: string;
  photo: string;
  description: string;
  days: number;
  price: number;
  included_services: string[]; // parsed from JSON string in DB
  is_published: number;
  created_at: string;
}

export interface Accommodation {
  id: string;
  name: string;
  photos: string[]; // parsed from JSON string in DB
  description: string;
  room_type: string;
  price_per_night: number;
  facilities: string[]; // parsed from JSON string in DB
  is_published: number;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  photo: string;
  caption?: string;
  is_published: number;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  created_at: string;
}

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Cancelled';
export type BookingStatus = 'New' | 'Confirmed' | 'Pending' | 'Cancelled' | 'Completed';

export interface Booking {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  item_type: 'tour' | 'accommodation' | 'destination';
  item_id: string;
  item_name: string;
  start_date: string;
  end_date?: string;
  num_people: number;
  special_requests?: string;
  total_amount: number;
  payment_status: PaymentStatus;
  booking_status: BookingStatus;
  created_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  customer_id: string;
  customer_name?: string;
  amount: number;
  phone_number: string;
  payment_method: string;
  payment_status: PaymentStatus;
  payhero_reference?: string;
  checkout_request_id?: string;
  receipt_number?: string;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  author_location: string;
  is_published: number;
  created_at: string;
}

export interface WebsiteSettings {
  company_name: string;
  logo: string;
  hero_image: string;
  hero_title: string;
  hero_subtitle: string;
  about_us: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  google_maps_url: string;
  facebook_url?: string;
  instagram_url?: string;
  twitter_url?: string;
  footer_text: string;
  website_title: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
}

export interface DashboardStats {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  totalRevenue: number;
  totalCustomers: number;
  totalPackages: number;
  totalDestinations: number;
  totalAccommodations: number;
}
