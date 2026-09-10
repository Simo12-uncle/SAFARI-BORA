# Safari Bora Kenya Tours & Travel

A modern, fast, responsive tourism and safari booking website for a Kenyan tour and travel agency, featuring **live PayHero Kenya M-Pesa payments** and an **administrative dashboard** for non-technical agency staff.

---

## Key Highlights

1. **Public Tourism Website**
   - **Hero Section**: High-resolution Kenya wildlife imagery, headline, welcome intro, and quick "Explore Kenya" CTA.
   - **Destinations**: Showcase of top Kenyan destinations (Maasai Mara, Amboseli, Diani Beach, Samburu, Lake Nakuru) with starting rates and one-click booking.
   - **Tour Packages**: Curated safari packages with duration in days, prices in Kenyan Shillings (KES), and included amenities.
   - **Accommodations**: Safari lodges, luxury tented camps, and coastal resorts with amenity badges and pricing per night.
   - **Customer Testimonials & Reviews**: Verified traveler ratings and testimonials.
   - **Interactive Photo Gallery**: Wildlife and landscape gallery with image zoom.
   - **Contact & Location**: Contact form, phone, WhatsApp direct chat button, physical Nairobi office address, and Google Maps embed.

2. **Live PayHero Kenya M-Pesa Gateway**
   - Direct integration with PayHero's live API (`https://backend.payhero.co.ke/api/v2/payments`).
   - Initiates genuine M-Pesa STK Push prompts to customer Safaricom mobile numbers.
   - Secure server-side webhook endpoint (`/api/public/payments/payhero-callback`) verifies signature and status before marking bookings as "Paid".
   - Strictly no fake simulations or arbitrary payment overrides.

3. **Non-Technical Admin Panel**
   - **Login**: Secure JWT-based authentication.
   - **Default Admin Credentials**:
     - **Username**: `admin`
     - **Password**: `admin123456`
   - **Dashboard**: High-level business metrics (total bookings, confirmed revenue in KES, pending requests, active packages).
   - **Content Management**:
     - Destinations (Add, Edit, Delete, Toggle draft/published, Photo upload)
     - Tour Packages (Add, Edit, Delete, Duration, Price in KES, Services checklist)
     - Accommodations (Add, Edit, Delete, Room types, Amenities checklist)
     - Bookings & Reservations (Filter by New/Confirmed/Pending/Completed/Cancelled, Search, Detail drawer)
     - Guest Directory (Track total reservations and lifetime spend)
     - PayHero Audit Logs (View M-Pesa checkout IDs and receipt numbers)
     - Gallery & Reviews Moderation
     - Company & Website Settings (Branding, Logo, Hero headline, Office address, Phone numbers)
     - Admin Profile & Password Change

---

## Architecture & Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, Motion.
- **Backend**: Express.js REST API with Vite middleware in development mode and standalone bundling in production.
- **Database**: SQLite (managed via `sql.js` for containerized environments) with persistence to disk at `data/safari.db`.
- **Image Uploads**: Built-in multipart file upload endpoint (`/api/admin/upload`) saving to `public/uploads/`.

---

## Configuration & Environment Variables

Define the following environment variables in `.env`:

```env
# PayHero Kenya Credentials (https://payhero.co.ke)
PAYHERO_USERNAME=your_payhero_api_username
PAYHERO_PASSWORD=your_payhero_api_password
PAYHERO_CHANNEL_ID=your_channel_id
PAYHERO_CALLBACK_URL=https://your-domain.com/api/public/payments/payhero-callback

# JWT & Admin Security
JWT_SECRET=super-secret-jwt-key-change-in-production
ADMIN_DEFAULT_PASSWORD=admin123456
```

---

## Getting Started

### Development
```bash
npm run dev
```
Runs the Express server with Vite middleware on `http://localhost:3000`.

### Production Build
```bash
npm run build
npm start
```
- `npm run build` compiles Vite assets to `dist/` and bundles `server.ts` to `dist/server.cjs` with `esbuild`.
- `npm start` runs `node dist/server.cjs` on port 3000.
