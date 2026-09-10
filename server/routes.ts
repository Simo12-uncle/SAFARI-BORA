import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { queryAll, queryOne, execute, saveDatabase } from './db.js';
import { requireAuth, generateToken, AuthenticatedRequest } from './auth.js';
import {
  initiatePayHeroPayment,
  checkPayHeroTransaction,
  arePayHeroCredentialsConfigured
} from './payhero.js';

const router = express.Router();

// Setup Multer for secure photo uploads
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${uuidv4().slice(0, 8)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WEBP, and GIF images are permitted'));
    }
  }
});

// Image Upload Endpoint
router.post('/upload', upload.single('photo'), (req: Request, res: Response): void => {
  if (!req.file) {
    res.status(400).json({ error: 'No image file uploaded' });
    return;
  }
  const publicUrl = `/uploads/${req.file.filename}`;
  res.json({ url: publicUrl, filename: req.file.filename });
});

// ==========================================
// AUTHENTICATION
// ==========================================

router.post('/auth/login', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: 'Username/email and password are required' });
    return;
  }

  const user = await queryOne<{
    id: string;
    username: string;
    email: string;
    password_hash: string;
    role: string;
  }>(
    'SELECT * FROM users WHERE username = ? OR email = ?',
    [username.trim(), username.trim().toLowerCase()]
  );

  if (!user) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const isValid = bcrypt.compareSync(password, user.password_hash);
  if (!isValid) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const token = generateToken({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role
  });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    }
  });
});

router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response): void => {
  res.json({ user: req.user });
});

router.put('/auth/profile', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { username, email, currentPassword, newPassword } = req.body;
  const userId = req.user!.id;

  const user = await queryOne<{ id: string; password_hash: string }>(
    'SELECT * FROM users WHERE id = ?',
    [userId]
  );

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  let updateQuery = 'UPDATE users SET username = ?, email = ?';
  const params: any[] = [username.trim(), email.trim().toLowerCase()];

  if (newPassword) {
    if (!currentPassword) {
      res.status(400).json({ error: 'Current password is required to change password' });
      return;
    }
    const isCurrentValid = bcrypt.compareSync(currentPassword, user.password_hash);
    if (!isCurrentValid) {
      res.status(400).json({ error: 'Current password is incorrect' });
      return;
    }
    const salt = bcrypt.genSaltSync(10);
    const newHash = bcrypt.hashSync(newPassword, salt);
    updateQuery += ', password_hash = ?';
    params.push(newHash);
  }

  updateQuery += ' WHERE id = ?';
  params.push(userId);

  await execute(updateQuery, params);

  res.json({ success: true, message: 'Profile updated successfully' });
});

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

router.get('/public/settings', async (_req: Request, res: Response): Promise<void> => {
  const rows = await queryAll<{ key: string; value: string }>('SELECT key, value FROM website_settings');
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  // Also pass whether PayHero credentials are live-configured
  const hasPayhero = arePayHeroCredentialsConfigured();
  res.json({ settings, payheroConfigured: hasPayhero });
});

router.get('/public/destinations', async (_req: Request, res: Response): Promise<void> => {
  const rows = await queryAll('SELECT * FROM destinations WHERE is_published = 1 ORDER BY created_at DESC');
  res.json(rows);
});

router.get('/public/packages', async (_req: Request, res: Response): Promise<void> => {
  const rows = await queryAll<any>('SELECT * FROM tour_packages WHERE is_published = 1 ORDER BY days ASC');
  const packages = rows.map(r => ({
    ...r,
    included_services: typeof r.included_services === 'string' ? JSON.parse(r.included_services || '[]') : r.included_services
  }));
  res.json(packages);
});

router.get('/public/accommodations', async (_req: Request, res: Response): Promise<void> => {
  const rows = await queryAll<any>('SELECT * FROM accommodations WHERE is_published = 1 ORDER BY price_per_night ASC');
  const accommodations = rows.map(r => ({
    ...r,
    photos: typeof r.photos === 'string' ? JSON.parse(r.photos || '[]') : r.photos,
    facilities: typeof r.facilities === 'string' ? JSON.parse(r.facilities || '[]') : r.facilities
  }));
  res.json(accommodations);
});

router.get('/public/gallery', async (_req: Request, res: Response): Promise<void> => {
  const rows = await queryAll('SELECT * FROM gallery WHERE is_published = 1 ORDER BY created_at DESC');
  res.json(rows);
});

router.get('/public/reviews', async (_req: Request, res: Response): Promise<void> => {
  const rows = await queryAll('SELECT * FROM reviews WHERE is_published = 1 ORDER BY rating DESC, created_at DESC');
  res.json(rows);
});

// Contact Form submission
router.post('/public/contact', (req: Request, res: Response): void => {
  const { name, email, phone, message } = req.body;
  if (!name || !email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required' });
    return;
  }
  console.log(`[Contact Form Received] From: ${name} (${email}, ${phone || 'N/A'}): ${message}`);
  res.json({
    success: true,
    message: 'Asante sana! Your inquiry has been received. Our safari tour consultant will reach out via WhatsApp or email shortly.'
  });
});

// ==========================================
// BOOKING SYSTEM
// ==========================================

router.post('/public/bookings', async (req: Request, res: Response): Promise<void> => {
  const {
    fullName,
    phone,
    email,
    itemType,
    itemId,
    itemName,
    startDate,
    endDate,
    numPeople,
    specialRequests,
    totalAmount
  } = req.body;

  if (!fullName || !phone || !email || !itemName || !startDate || !totalAmount) {
    res.status(400).json({ error: 'Please provide all required booking fields' });
    return;
  }

  const now = new Date().toISOString();

  // Find or create customer
  let customer = await queryOne<{ id: string; name: string; phone: string; email: string }>(
    'SELECT * FROM customers WHERE email = ? OR phone = ?',
    [email.trim().toLowerCase(), phone.trim()]
  );

  let customerId = customer?.id;
  if (!customerId) {
    customerId = `cust-${uuidv4().slice(0, 8)}`;
    await execute(
      'INSERT INTO customers (id, name, phone, email, created_at) VALUES (?, ?, ?, ?, ?)',
      [customerId, fullName.trim(), phone.trim(), email.trim().toLowerCase(), now]
    );
  } else {
    // Update name/phone
    await execute(
      'UPDATE customers SET name = ?, phone = ? WHERE id = ?',
      [fullName.trim(), phone.trim(), customerId]
    );
  }

  // Create booking
  const bookingId = `SBK-${Date.now().toString().slice(-6)}`;
  await execute(
    `INSERT INTO bookings (
      id, customer_id, item_type, item_id, item_name,
      start_date, end_date, num_people, special_requests,
      total_amount, payment_status, booking_status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'New', ?)`,
    [
      bookingId,
      customerId,
      itemType || 'tour',
      itemId || 'item-1',
      itemName,
      startDate,
      endDate || '',
      parseInt(String(numPeople || 1), 10),
      specialRequests || '',
      Math.round(Number(totalAmount)),
      now
    ]
  );

  res.status(201).json({
    success: true,
    bookingId,
    customerId,
    totalAmount: Math.round(Number(totalAmount))
  });
});

// ==========================================
// PAYHERO LIVE M-PESA INTEGRATION
// ==========================================

router.post('/public/payments/initiate', async (req: Request, res: Response): Promise<void> => {
  const { bookingId, phoneNumber } = req.body;
  if (!bookingId || !phoneNumber) {
    res.status(400).json({ error: 'Booking ID and M-Pesa phone number are required' });
    return;
  }

  // Fetch booking and customer
  const booking = await queryOne<any>(
    `SELECT b.*, c.name as customer_name, c.phone as customer_phone, c.email as customer_email
     FROM bookings b
     JOIN customers c ON b.customer_id = c.id
     WHERE b.id = ?`,
    [bookingId]
  );

  if (!booking) {
    res.status(404).json({ error: 'Booking not found' });
    return;
  }

  const now = new Date().toISOString();
  const paymentId = `PAY-${uuidv4().slice(0, 8).toUpperCase()}`;

  // Record payment in pending status
  await execute(
    `INSERT INTO payments (
      id, booking_id, customer_id, amount, phone_number,
      payment_method, payment_status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'M-Pesa (PayHero)', 'Pending', ?, ?)`,
    [paymentId, booking.id, booking.customer_id, booking.total_amount, phoneNumber.trim(), now, now]
  );

  // Send live PayHero request
  const payheroResult = await initiatePayHeroPayment({
    amount: booking.total_amount,
    phoneNumber: phoneNumber.trim(),
    externalReference: booking.id,
    customerName: booking.customer_name,
    callbackUrl: `${process.env.APP_URL || ''}/api/payments/payhero-callback`
  });

  // If checkout request id returned, store it
  if (payheroResult.checkoutRequestId || payheroResult.payheroReference) {
    await execute(
      'UPDATE payments SET checkout_request_id = ?, payhero_reference = ?, updated_at = ? WHERE id = ?',
      [payheroResult.checkoutRequestId || '', payheroResult.payheroReference || '', new Date().toISOString(), paymentId]
    );
  }

  res.json({
    paymentId,
    bookingId: booking.id,
    amount: booking.total_amount,
    phoneNumber: phoneNumber.trim(),
    payheroResponse: payheroResult
  });
});

// PayHero Webhook / Callback Endpoint (supports both routes)
router.post(['/payments/payhero-callback', '/public/payments/payhero-callback'], async (req: Request, res: Response): Promise<void> => {
  console.log('[PayHero Webhook Received]', JSON.stringify(req.body));
  const body = req.body || {};

  // PayHero sends callback payload with details
  // Possible keys: ExternalReference, external_reference, CheckoutRequestID, Status, ResultCode, ReceiptNumber, Amount, MpesaReceiptNumber
  const externalRef = body.ExternalReference || body.external_reference || body.account_reference || body.reference;
  const checkoutId = body.CheckoutRequestID || body.checkout_request_id;
  const status = body.Status || body.status || (body.response && body.response.Status);
  const resultCode = body.ResultCode ?? (body.response && body.response.ResultCode);
  const receiptNumber = body.ReceiptNumber || body.MpesaReceiptNumber || body.mpesa_receipt || body.receipt_number || body.transaction_id;

  const isSuccess = status === 'Success' || status === 'Successful' || resultCode === 0 || resultCode === '0';
  const now = new Date().toISOString();

  if (externalRef || checkoutId) {
    // Find payment record
    let payment: any = null;
    if (externalRef) {
      payment = await queryOne(
        'SELECT * FROM payments WHERE booking_id = ? ORDER BY created_at DESC LIMIT 1',
        [externalRef]
      );
    }
    if (!payment && checkoutId) {
      payment = await queryOne(
        'SELECT * FROM payments WHERE checkout_request_id = ? ORDER BY created_at DESC LIMIT 1',
        [checkoutId]
      );
    }

    if (payment) {
      const newStatus = isSuccess ? 'Paid' : 'Failed';
      await execute(
        `UPDATE payments
         SET payment_status = ?, receipt_number = ?, payhero_reference = ?, updated_at = ?
         WHERE id = ?`,
        [newStatus, receiptNumber || payment.receipt_number || '', externalRef || payment.payhero_reference || '', now, payment.id]
      );

      if (isSuccess) {
        await execute(
          `UPDATE bookings
           SET payment_status = 'Paid', booking_status = 'Confirmed'
           WHERE id = ?`,
          [payment.booking_id]
        );
        console.log(`[PayHero Webhook] Successfully marked payment ${payment.id} and booking ${payment.booking_id} as PAID!`);
      } else {
        await execute(
          `UPDATE bookings
           SET payment_status = 'Failed'
           WHERE id = ?`,
          [payment.booking_id]
        );
        console.log(`[PayHero Webhook] Payment ${payment.id} marked as FAILED`);
      }
    } else {
      console.warn(`[PayHero Webhook] Could not match payment for ref: ${externalRef} or checkout: ${checkoutId}`);
    }
  }

  res.status(200).json({ status: 'success', message: 'Callback received and processed' });
});

// Check payment status endpoint
router.get('/public/payments/:id/status', async (req: Request, res: Response): Promise<void> => {
  const paymentId = req.params.id;

  const payment = await queryOne<any>(
    `SELECT p.*, b.booking_status, b.item_name, b.total_amount
     FROM payments p
     JOIN bookings b ON p.booking_id = b.id
     WHERE p.id = ? OR p.booking_id = ?`,
    [paymentId, paymentId]
  );

  if (!payment) {
    res.status(404).json({ error: 'Payment record not found' });
    return;
  }

  // If still Pending and credentials exist, check with PayHero
  if (payment.payment_status === 'Pending' && payment.payhero_reference) {
    const payheroData = await checkPayHeroTransaction(payment.payhero_reference);
    if (payheroData && (payheroData.status === 'Success' || payheroData.status === 'Successful')) {
      const now = new Date().toISOString();
      await execute(
        `UPDATE payments SET payment_status = 'Paid', receipt_number = ?, updated_at = ? WHERE id = ?`,
        [payheroData.receipt_number || payheroData.MpesaReceiptNumber || 'MPESA-VERIFIED', now, payment.id]
      );
      await execute(
        `UPDATE bookings SET payment_status = 'Paid', booking_status = 'Confirmed' WHERE id = ?`,
        [payment.booking_id]
      );
      payment.payment_status = 'Paid';
      payment.booking_status = 'Confirmed';
    }
  }

  res.json({
    paymentId: payment.id,
    bookingId: payment.booking_id,
    paymentStatus: payment.payment_status,
    bookingStatus: payment.booking_status,
    amount: payment.amount,
    receiptNumber: payment.receipt_number,
    payheroReference: payment.payhero_reference,
    updatedAt: payment.updated_at
  });
});

// ==========================================
// ADMIN MANAGEMENT (PROTECTED)
// ==========================================

// Dashboard Statistics
router.get('/admin/stats', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const totalBookingsResult = await queryOne<any>('SELECT COUNT(*) as cnt FROM bookings');
  const confirmedBookingsResult = await queryOne<any>("SELECT COUNT(*) as cnt FROM bookings WHERE booking_status = 'Confirmed' OR payment_status = 'Paid'");
  const pendingBookingsResult = await queryOne<any>("SELECT COUNT(*) as cnt FROM bookings WHERE payment_status = 'Pending'");
  const revenueResult = await queryOne<any>("SELECT SUM(amount) as total FROM payments WHERE payment_status = 'Paid'");
  const totalCustomersResult = await queryOne<any>('SELECT COUNT(*) as cnt FROM customers');
  const totalPackagesResult = await queryOne<any>('SELECT COUNT(*) as cnt FROM tour_packages');
  const totalDestinationsResult = await queryOne<any>('SELECT COUNT(*) as cnt FROM destinations');
  const totalAccommodationsResult = await queryOne<any>('SELECT COUNT(*) as cnt FROM accommodations');

  res.json({
    totalBookings: totalBookingsResult?.cnt || 0,
    confirmedBookings: confirmedBookingsResult?.cnt || 0,
    pendingBookings: pendingBookingsResult?.cnt || 0,
    totalRevenue: revenueResult?.total || 0,
    totalCustomers: totalCustomersResult?.cnt || 0,
    totalPackages: totalPackagesResult?.cnt || 0,
    totalDestinations: totalDestinationsResult?.cnt || 0,
    totalAccommodations: totalAccommodationsResult?.cnt || 0
  });
});

// Destinations CRUD
router.get('/admin/destinations', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll('SELECT * FROM destinations ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/admin/destinations', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { name, photo, description, location, starting_price, is_published } = req.body;
  if (!name || !description || !location) {
    res.status(400).json({ error: 'Name, description, and location are required' });
    return;
  }
  const id = `dest-${uuidv4().slice(0, 8)}`;
  const now = new Date().toISOString();
  await execute(
    'INSERT INTO destinations (id, name, photo, description, location, starting_price, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, name.trim(), photo || '', description.trim(), location.trim(), Number(starting_price || 0), is_published ? 1 : 0, now]
  );
  res.status(201).json({ success: true, id });
});

router.put('/admin/destinations/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, photo, description, location, starting_price, is_published } = req.body;
  await execute(
    'UPDATE destinations SET name = ?, photo = ?, description = ?, location = ?, starting_price = ?, is_published = ? WHERE id = ?',
    [name.trim(), photo || '', description.trim(), location.trim(), Number(starting_price || 0), is_published ? 1 : 0, id]
  );
  res.json({ success: true });
});

router.delete('/admin/destinations/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  await execute('DELETE FROM destinations WHERE id = ?', [id]);
  res.json({ success: true });
});

router.patch('/admin/destinations/:id/toggle', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const current = await queryOne<any>('SELECT is_published FROM destinations WHERE id = ?', [id]);
  if (!current) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const nextVal = current.is_published ? 0 : 1;
  await execute('UPDATE destinations SET is_published = ? WHERE id = ?', [nextVal, id]);
  res.json({ success: true, is_published: nextVal });
});

// Tour Packages CRUD
router.get('/admin/packages', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll<any>('SELECT * FROM tour_packages ORDER BY created_at DESC');
  const packages = rows.map(r => ({
    ...r,
    included_services: typeof r.included_services === 'string' ? JSON.parse(r.included_services || '[]') : r.included_services
  }));
  res.json(packages);
});

router.post('/admin/packages', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { name, photo, description, days, price, included_services, is_published } = req.body;
  if (!name || !days || !price) {
    res.status(400).json({ error: 'Name, days, and price are required' });
    return;
  }
  const id = `pkg-${uuidv4().slice(0, 8)}`;
  const now = new Date().toISOString();
  const servicesJson = JSON.stringify(Array.isArray(included_services) ? included_services : []);

  await execute(
    'INSERT INTO tour_packages (id, name, photo, description, days, price, included_services, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, name.trim(), photo || '', description || '', Number(days), Number(price), servicesJson, is_published ? 1 : 0, now]
  );
  res.status(201).json({ success: true, id });
});

router.put('/admin/packages/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, photo, description, days, price, included_services, is_published } = req.body;
  const servicesJson = JSON.stringify(Array.isArray(included_services) ? included_services : []);

  await execute(
    'UPDATE tour_packages SET name = ?, photo = ?, description = ?, days = ?, price = ?, included_services = ?, is_published = ? WHERE id = ?',
    [name.trim(), photo || '', description || '', Number(days), Number(price), servicesJson, is_published ? 1 : 0, id]
  );
  res.json({ success: true });
});

router.delete('/admin/packages/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  await execute('DELETE FROM tour_packages WHERE id = ?', [id]);
  res.json({ success: true });
});

router.patch('/admin/packages/:id/toggle', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const current = await queryOne<any>('SELECT is_published FROM tour_packages WHERE id = ?', [id]);
  if (!current) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const nextVal = current.is_published ? 0 : 1;
  await execute('UPDATE tour_packages SET is_published = ? WHERE id = ?', [nextVal, id]);
  res.json({ success: true, is_published: nextVal });
});

// Accommodations CRUD
router.get('/admin/accommodations', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll<any>('SELECT * FROM accommodations ORDER BY created_at DESC');
  const accommodations = rows.map(r => ({
    ...r,
    photos: typeof r.photos === 'string' ? JSON.parse(r.photos || '[]') : r.photos,
    facilities: typeof r.facilities === 'string' ? JSON.parse(r.facilities || '[]') : r.facilities
  }));
  res.json(accommodations);
});

router.post('/admin/accommodations', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { name, photos, description, room_type, price_per_night, facilities, is_published } = req.body;
  if (!name || !room_type || !price_per_night) {
    res.status(400).json({ error: 'Name, room type, and price per night are required' });
    return;
  }
  const id = `acc-${uuidv4().slice(0, 8)}`;
  const now = new Date().toISOString();
  const photosJson = JSON.stringify(Array.isArray(photos) ? photos : (photos ? [photos] : []));
  const facilitiesJson = JSON.stringify(Array.isArray(facilities) ? facilities : []);

  await execute(
    'INSERT INTO accommodations (id, name, photos, description, room_type, price_per_night, facilities, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, name.trim(), photosJson, description || '', room_type.trim(), Number(price_per_night), facilitiesJson, is_published ? 1 : 0, now]
  );
  res.status(201).json({ success: true, id });
});

router.put('/admin/accommodations/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, photos, description, room_type, price_per_night, facilities, is_published } = req.body;
  const photosJson = JSON.stringify(Array.isArray(photos) ? photos : (photos ? [photos] : []));
  const facilitiesJson = JSON.stringify(Array.isArray(facilities) ? facilities : []);

  await execute(
    'UPDATE accommodations SET name = ?, photos = ?, description = ?, room_type = ?, price_per_night = ?, facilities = ?, is_published = ? WHERE id = ?',
    [name.trim(), photosJson, description || '', room_type.trim(), Number(price_per_night), facilitiesJson, is_published ? 1 : 0, id]
  );
  res.json({ success: true });
});

router.delete('/admin/accommodations/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  await execute('DELETE FROM accommodations WHERE id = ?', [id]);
  res.json({ success: true });
});

router.patch('/admin/accommodations/:id/toggle', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const current = await queryOne<any>('SELECT is_published FROM accommodations WHERE id = ?', [id]);
  if (!current) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const nextVal = current.is_published ? 0 : 1;
  await execute('UPDATE accommodations SET is_published = ? WHERE id = ?', [nextVal, id]);
  res.json({ success: true, is_published: nextVal });
});

// Gallery CRUD
router.get('/admin/gallery', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll('SELECT * FROM gallery ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/admin/gallery', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { title, photo, caption, is_published } = req.body;
  if (!title || !photo) {
    res.status(400).json({ error: 'Title and photo are required' });
    return;
  }
  const id = `gal-${uuidv4().slice(0, 8)}`;
  const now = new Date().toISOString();
  await execute(
    'INSERT INTO gallery (id, title, photo, caption, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, title.trim(), photo.trim(), caption || '', is_published ? 1 : 0, now]
  );
  res.status(201).json({ success: true, id });
});

router.put('/admin/gallery/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { title, photo, caption, is_published } = req.body;
  await execute(
    'UPDATE gallery SET title = ?, photo = ?, caption = ?, is_published = ? WHERE id = ?',
    [title.trim(), photo.trim(), caption || '', is_published ? 1 : 0, id]
  );
  res.json({ success: true });
});

router.delete('/admin/gallery/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  await execute('DELETE FROM gallery WHERE id = ?', [id]);
  res.json({ success: true });
});

// Reviews CRUD
router.get('/admin/reviews', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll('SELECT * FROM reviews ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/admin/reviews', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { author_name, rating, comment, author_location, is_published } = req.body;
  if (!author_name || !comment) {
    res.status(400).json({ error: 'Author name and comment are required' });
    return;
  }
  const id = `rev-${uuidv4().slice(0, 8)}`;
  const now = new Date().toISOString();
  await execute(
    'INSERT INTO reviews (id, author_name, rating, comment, author_location, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, author_name.trim(), Number(rating || 5), comment.trim(), author_location || 'Kenya', is_published ? 1 : 0, now]
  );
  res.status(201).json({ success: true, id });
});

router.put('/admin/reviews/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { author_name, rating, comment, author_location, is_published } = req.body;
  await execute(
    'UPDATE reviews SET author_name = ?, rating = ?, comment = ?, author_location = ?, is_published = ? WHERE id = ?',
    [author_name.trim(), Number(rating || 5), comment.trim(), author_location || '', is_published ? 1 : 0, id]
  );
  res.json({ success: true });
});

router.delete('/admin/reviews/:id', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  await execute('DELETE FROM reviews WHERE id = ?', [id]);
  res.json({ success: true });
});

router.patch('/admin/reviews/:id/toggle', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const current = await queryOne<any>('SELECT is_published FROM reviews WHERE id = ?', [id]);
  if (!current) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const nextVal = current.is_published ? 0 : 1;
  await execute('UPDATE reviews SET is_published = ? WHERE id = ?', [nextVal, id]);
  res.json({ success: true, is_published: nextVal });
});

// Website Settings Management
router.get('/admin/settings', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll<{ key: string; value: string }>('SELECT key, value FROM website_settings');
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  res.json(settings);
});

router.put('/admin/settings', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const settingsObj = req.body;
  for (const [key, value] of Object.entries(settingsObj)) {
    const existing = await queryOne('SELECT key FROM website_settings WHERE key = ?', [key]);
    if (existing) {
      await execute('UPDATE website_settings SET value = ? WHERE key = ?', [String(value), key]);
    } else {
      await execute('INSERT INTO website_settings (key, value) VALUES (?, ?)', [key, String(value)]);
    }
  }
  res.json({ success: true, message: 'Website settings saved' });
});

// Bookings Admin
router.get('/admin/bookings', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { status, search } = req.query;
  let sql = `
    SELECT b.*, c.name as customer_name, c.phone as customer_phone, c.email as customer_email
    FROM bookings b
    JOIN customers c ON b.customer_id = c.id
  `;
  const params: any[] = [];
  const conditions: string[] = [];

  if (status && status !== 'all') {
    conditions.push('b.booking_status = ?');
    params.push(status);
  }

  if (search && String(search).trim() !== '') {
    const searchVal = `%${String(search).trim()}%`;
    conditions.push('(b.id LIKE ? OR c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ? OR b.item_name LIKE ?)');
    params.push(searchVal, searchVal, searchVal, searchVal, searchVal);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY b.created_at DESC';

  const rows = await queryAll(sql, params);
  res.json(rows);
});

router.patch('/admin/bookings/:id/status', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const { bookingStatus } = req.body;
  const validStatuses = ['New', 'Confirmed', 'Pending', 'Cancelled', 'Completed'];

  if (!validStatuses.includes(bookingStatus)) {
    res.status(400).json({ error: 'Invalid booking status' });
    return;
  }

  await execute('UPDATE bookings SET booking_status = ? WHERE id = ?', [bookingStatus, id]);
  res.json({ success: true, bookingStatus });
});

// Customers Admin
router.get('/admin/customers', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll(`
    SELECT c.*,
      COUNT(b.id) as total_bookings,
      COALESCE(SUM(b.total_amount), 0) as total_spent
    FROM customers c
    LEFT JOIN bookings b ON c.id = b.customer_id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);
  res.json(rows);
});

// Payments Admin (Read-only for status: Cannot manually mark Paid to bypass PayHero)
router.get('/admin/payments', requireAuth, async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const rows = await queryAll(`
    SELECT p.*, c.name as customer_name, c.email as customer_email
    FROM payments p
    LEFT JOIN customers c ON p.customer_id = c.id
    ORDER BY p.created_at DESC
  `);
  res.json(rows);
});

export default router;
