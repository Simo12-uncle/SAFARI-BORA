import fs from 'fs';
import path from 'path';
import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import bcrypt from 'bcryptjs';

let SQL: SqlJsStatic | null = null;
let dbInstance: Database | null = null;

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'tourism.sqlite');

export function saveDatabase(): void {
  if (!dbInstance) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE, buffer);
  } catch (err) {
    console.error('Error saving database to file:', err);
  }
}

export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  if (!SQL) {
    SQL = await initSqlJs();
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  let fileBuffer: Buffer | null = null;
  if (fs.existsSync(DB_FILE)) {
    try {
      fileBuffer = fs.readFileSync(DB_FILE);
    } catch (e) {
      console.error('Failed reading existing db file, will create new', e);
    }
  }

  if (fileBuffer && fileBuffer.length > 0) {
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  // Ensure tables and seed initial data
  initTablesAndSeeds(dbInstance);
  saveDatabase();

  return dbInstance;
}

function initTablesAndSeeds(db: Database) {
  db.run('PRAGMA foreign_keys = ON;');

  // 1. Users
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at TEXT NOT NULL
    );
  `);

  // 2. Destinations
  db.run(`
    CREATE TABLE IF NOT EXISTS destinations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      photo TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      starting_price INTEGER DEFAULT 0,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // 3. Tour Packages
  db.run(`
    CREATE TABLE IF NOT EXISTS tour_packages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      photo TEXT NOT NULL,
      description TEXT NOT NULL,
      days INTEGER NOT NULL,
      price INTEGER NOT NULL,
      included_services TEXT NOT NULL,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // 4. Accommodations
  db.run(`
    CREATE TABLE IF NOT EXISTS accommodations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      photos TEXT NOT NULL,
      description TEXT NOT NULL,
      room_type TEXT NOT NULL,
      price_per_night INTEGER NOT NULL,
      facilities TEXT NOT NULL,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // 5. Gallery
  db.run(`
    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      photo TEXT NOT NULL,
      caption TEXT,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // 6. Customers
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // 7. Bookings
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      item_type TEXT NOT NULL,
      item_id TEXT NOT NULL,
      item_name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      num_people INTEGER NOT NULL,
      special_requests TEXT,
      total_amount INTEGER NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      booking_status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL,
      FOREIGN KEY(customer_id) REFERENCES customers(id)
    );
  `);

  // 8. Payments
  db.run(`
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      phone_number TEXT NOT NULL,
      payment_method TEXT DEFAULT 'M-Pesa (PayHero)',
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      payhero_reference TEXT,
      checkout_request_id TEXT,
      receipt_number TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(booking_id) REFERENCES bookings(id),
      FOREIGN KEY(customer_id) REFERENCES customers(id)
    );
  `);

  // 9. Reviews
  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      author_location TEXT NOT NULL,
      is_published INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // 10. Website Settings
  db.run(`
    CREATE TABLE IF NOT EXISTS website_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Check and seed initial admin if not present
  const userCheck = db.exec("SELECT COUNT(*) as count FROM users;");
  const userCount = userCheck[0]?.values[0]?.[0] || 0;
  if (userCount === 0) {
    const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123456';
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(defaultPassword, salt);
    const now = new Date().toISOString();

    db.run(
      "INSERT INTO users (id, username, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      ['admin-1', 'admin', 'admin@safaribora.co.ke', hash, 'admin', now]
    );
  }

  // Check and seed default website settings
  const settingsCheck = db.exec("SELECT COUNT(*) as count FROM website_settings;");
  const settingsCount = settingsCheck[0]?.values[0]?.[0] || 0;
  if (settingsCount === 0) {
    const defaultSettings: Record<string, string> = {
      company_name: 'Safari Bora Kenya Tours & Travel',
      logo: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=200&q=80',
      hero_image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=85',
      hero_title: 'Experience The Untamed Heart Of Kenya',
      hero_subtitle: 'Handcrafted safari expeditions, coastal retreats, and authentic Maasai cultural encounters guided by passionate Kenyan specialists.',
      about_us: 'Safari Bora Kenya is an accredited Kenyan tour and safari operator based in Nairobi. With over a decade of guiding experience across Maasai Mara, Amboseli, Samburu, and the Swahili Coast, our dedicated team crafts transformative, eco-conscious adventures. We provide customized 4x4 land cruisers with pop-up photographic roofs, certified professional naturalist guides, and seamless booking with instant M-Pesa payment.',
      phone: '+254 722 550 889',
      whatsapp: '+254 722 550 889',
      email: 'info@safaribora.co.ke',
      address: 'Kilimani Business Plaza, Argwings Kodhek Rd, Suite 4B, Nairobi, Kenya',
      google_maps_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15955.27558612743!2d36.782470549999995!3d-1.28828965!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f10905187e1a9%3A0x6b80362c3e414c!2sKilimani%2C%20Nairobi!5e0!3m2!1sen!2ske!4v1700000000000!5m2!1sen!2ske',
      facebook_url: 'https://facebook.com/safariborakenya',
      instagram_url: 'https://instagram.com/safariborakenya',
      twitter_url: 'https://twitter.com/safariborakenya',
      footer_text: '© 2026 Safari Bora Kenya Tours & Travel. Registered Tour Operator, Tourism Regulatory Authority of Kenya (TRA). All rights reserved.',
      website_title: 'Safari Bora Kenya | Kenya Safaris, Beach Vacations & Travel Agency'
    };

    for (const [key, val] of Object.entries(defaultSettings)) {
      db.run("INSERT INTO website_settings (key, value) VALUES (?, ?)", [key, val]);
    }
  }

  // Seed Destinations if empty
  const destCheck = db.exec("SELECT COUNT(*) as count FROM destinations;");
  if ((destCheck[0]?.values[0]?.[0] || 0) === 0) {
    const now = new Date().toISOString();
    const destinations = [
      {
        id: 'dest-1',
        name: 'Maasai Mara National Reserve',
        photo: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
        description: 'World-renowned savannah teeming with the Big Five, annual Great Migration of millions of wildebeests, and mesmerizing hot air balloon sunrises.',
        location: 'Narok County, Kenya',
        starting_price: 35000,
        is_published: 1
      },
      {
        id: 'dest-2',
        name: 'Amboseli National Park',
        photo: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
        description: 'Iconic panoramic vistas of snow-capped Mount Kilimanjaro towering over immense elephant herds walking gracefully across acacia plains.',
        location: 'Kajiado County, Kenya',
        starting_price: 28000,
        is_published: 1
      },
      {
        id: 'dest-3',
        name: 'Diani Beach & South Coast',
        photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        description: 'Voted Africa’s leading beach destination with powdery white sands, warm turquoise Indian Ocean water, coral reef snorkeling, and dolphin safaris.',
        location: 'Kwale County, Kenya',
        starting_price: 22000,
        is_published: 1
      },
      {
        id: 'dest-4',
        name: 'Lake Nakuru National Park',
        photo: 'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?auto=format&fit=crop&w=1200&q=80',
        description: 'Spectacular Great Rift Valley lake fringed by thousands of pink flamingos, endangered black and white rhinos, and towering yellow fever acacia forests.',
        location: 'Nakuru County, Kenya',
        starting_price: 24000,
        is_published: 1
      },
      {
        id: 'dest-5',
        name: 'Samburu National Reserve',
        photo: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1200&q=80',
        description: 'Dramatic semi-arid frontier along the Ewaso Nyiro River home to the Samburu Special 5: Grevy zebra, reticulated giraffe, gerenuk, beisa oryx, and Somali ostrich.',
        location: 'Samburu County, Kenya',
        starting_price: 32000,
        is_published: 1
      },
      {
        id: 'dest-6',
        name: 'Tsavo National Parks (East & West)',
        photo: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80',
        description: 'Kenya’s largest wilderness expanse known for dust-red elephants, Mzima Springs hippo observatory, and ancient volcanic lava flows.',
        location: 'Taita-Taveta, Kenya',
        starting_price: 26000,
        is_published: 1
      }
    ];

    for (const d of destinations) {
      db.run(
        "INSERT INTO destinations (id, name, photo, description, location, starting_price, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [d.id, d.name, d.photo, d.description, d.location, d.starting_price, d.is_published, now]
      );
    }
  }

  // Seed Tour Packages if empty
  const pkgCheck = db.exec("SELECT COUNT(*) as count FROM tour_packages;");
  if ((pkgCheck[0]?.values[0]?.[0] || 0) === 0) {
    const now = new Date().toISOString();
    const packages = [
      {
        id: 'pkg-1',
        name: '3-Day Maasai Mara Big Five Safari',
        photo: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
        description: 'An unforgettable weekend safari into the world-famous Maasai Mara. Experience thrilling dawn and dusk game drives, tracking lions, cheetahs, leopards, elephants, and rhinos.',
        days: 3,
        price: 48000,
        included_services: JSON.stringify([
          '4x4 Land Cruiser with pop-up roof',
          'Professional English-speaking guide',
          'Park entrance fees & taxes',
          'Full board safari lodge accommodation',
          'Daily game drives',
          'Mineral water during drives'
        ]),
        is_published: 1
      },
      {
        id: 'pkg-2',
        name: '5-Day Best of Kenya Classic: Mara, Nakuru & Naivasha',
        photo: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
        description: 'The definitive Kenyan wildlife journey. From the flamingo-ringed Lake Nakuru and a peaceful boat safari on Lake Naivasha to two full days exploring the Mara savannah.',
        days: 5,
        price: 88000,
        included_services: JSON.stringify([
          '4x4 Safari Land Cruiser transport',
          'All park entrance fees',
          'Lake Naivasha boat safari & Crescent Island walk',
          '4-star lodge & tented camp stays',
          'All meals (Breakfast, Lunch, Dinner)',
          'Nairobi hotel/airport pick up & drop off'
        ]),
        is_published: 1
      },
      {
        id: 'pkg-3',
        name: '7-Day Signature Bush to Beach Expedition',
        photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        description: 'The ultimate blend of untamed wilderness and tropical bliss. Track elephants under Kilimanjaro in Amboseli, explore the Mara, then take the scenic SGR Madaraka Express to relax on Diani Beach.',
        days: 7,
        price: 145000,
        included_services: JSON.stringify([
          'Amboseli & Maasai Mara safari game drives',
          'SGR Madaraka Express First Class train ticket to Mombasa',
          '3 nights in 5-star Diani Beach resort',
          'All park conservation fees',
          'All internal transfers & transport',
          'Guided coral reef dolphin tour'
        ]),
        is_published: 1
      },
      {
        id: 'pkg-4',
        name: '4-Day Amboseli & Tsavo Elephant Odyssey',
        photo: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80',
        description: 'Immerse yourself in southern Kenya. Marvel at the dust-red giants of Tsavo, discover Mzima underwater hippo springs, and witness Mount Kilimanjaro sunsets.',
        days: 4,
        price: 65000,
        included_services: JSON.stringify([
          'Custom 4WD safari jeep with UHF radio',
          'Amboseli & Tsavo West park entry fees',
          '3 nights luxury lodge accommodation',
          'Expert driver-guide certified by KPSGA',
          'Government taxes and levies',
          'Complimentary bush sundowner drink'
        ]),
        is_published: 1
      }
    ];

    for (const p of packages) {
      db.run(
        "INSERT INTO tour_packages (id, name, photo, description, days, price, included_services, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [p.id, p.name, p.photo, p.description, p.days, p.price, p.included_services, p.is_published, now]
      );
    }
  }

  // Seed Accommodations if empty
  const accCheck = db.exec("SELECT COUNT(*) as count FROM accommodations;");
  if ((accCheck[0]?.values[0]?.[0] || 0) === 0) {
    const now = new Date().toISOString();
    const accommodations = [
      {
        id: 'acc-1',
        name: 'Mara Serena Safari Lodge',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80'
        ]),
        description: 'Perched high on a bush-cloaked ridge with panoramic views over the Mara River and savannah plains. Features Maasai-inspired architecture and luxury amenities.',
        room_type: 'Luxury Safari Suite',
        price_per_night: 28000,
        facilities: JSON.stringify([
          'Swimming Pool overlooking savannah',
          'High-speed Wi-Fi',
          'Bush dining & Sundowners',
          'Full-service Spa & Wellness',
          'En-suite stone bathroom',
          'Private viewing balcony'
        ]),
        is_published: 1
      },
      {
        id: 'acc-2',
        name: 'Diani Reef Beach Resort & Spa',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80'
        ]),
        description: 'Set on 34 acres of lush tropical gardens along Kenya’s south coast. Offers beachfront bliss, crystal-clear swimming lagoons, and authentic Swahili coastal hospitality.',
        room_type: 'Deluxe Ocean View Room',
        price_per_night: 19500,
        facilities: JSON.stringify([
          'Private white sand beach access',
          '2 Outdoor swimming pools',
          'Maya Spa & Ayurvedic therapies',
          'Free high-speed Wi-Fi',
          'Seafood & international restaurants',
          'Kids club & water sports'
        ]),
        is_published: 1
      },
      {
        id: 'acc-3',
        name: 'Amboseli Ol Tukai Lodge',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80'
        ]),
        description: 'Renowned as one of the best spots in the world to watch elephants with Mount Kilimanjaro as the majestic backdrop. Natural wood and stone cottages.',
        room_type: 'Luxury Garden Chalet',
        price_per_night: 24000,
        facilities: JSON.stringify([
          'Mount Kilimanjaro view lounge',
          'Swimming pool surrounded by acacias',
          'Resident naturalist lectures',
          'Free Wi-Fi in public areas',
          'Traditional Maasai dance shows',
          '24/7 solar-powered electricity'
        ]),
        is_published: 1
      },
      {
        id: 'acc-4',
        name: 'The Cliff Lake Nakuru',
        photos: JSON.stringify([
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'
        ]),
        description: 'A boutique luxury tented camp perched 100 meters above Lake Nakuru atop a cliff face. Combines the heritage of a safari tent with chic modern styling.',
        room_type: 'Cliffside Panorama Tent',
        price_per_night: 32000,
        facilities: JSON.stringify([
          'Infinity pool cantilevered over cliff',
          'Panoramic 180° lake views',
          'Freestanding Victorian bathtub',
          'Gourmet dining & wine cellar',
          'Complimentary Wi-Fi',
          'Private safari butler service'
        ]),
        is_published: 1
      }
    ];

    for (const a of accommodations) {
      db.run(
        "INSERT INTO accommodations (id, name, photos, description, room_type, price_per_night, facilities, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [a.id, a.name, a.photos, a.description, a.room_type, a.price_per_night, a.facilities, a.is_published, now]
      );
    }
  }

  // Seed Gallery if empty
  const galCheck = db.exec("SELECT COUNT(*) as count FROM gallery;");
  if ((galCheck[0]?.values[0]?.[0] || 0) === 0) {
    const now = new Date().toISOString();
    const galleryItems = [
      {
        id: 'gal-1',
        title: 'Lions in Maasai Mara',
        photo: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1000&q=80',
        caption: 'A pride of lions resting in the golden grasses of Maasai Mara at sunrise.'
      },
      {
        id: 'gal-2',
        title: 'Amboseli Elephants & Kilimanjaro',
        photo: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1000&q=80',
        caption: 'Majestic bull elephant crossing the Amboseli swamps with Kilimanjaro behind.'
      },
      {
        id: 'gal-3',
        title: 'Diani Beach Sunrise',
        photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
        caption: 'Traditional dhow boat sailing on the calm crystal blue waters of Diani.'
      },
      {
        id: 'gal-4',
        title: 'Giraffes in Lake Nakuru',
        photo: 'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?auto=format&fit=crop&w=1000&q=80',
        caption: 'Rothschild giraffes feeding peacefully amongst the yellow acacia trees.'
      },
      {
        id: 'gal-5',
        title: 'Cheetah on the Lookout',
        photo: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1000&q=80',
        caption: 'A graceful cheetah surveying the savannah plains from a termite mound.'
      },
      {
        id: 'gal-6',
        title: 'Traditional Maasai Welcome',
        photo: 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1000&q=80',
        caption: 'Cultural dance and celebration welcoming travelers to a Maasai Manyatta.'
      }
    ];

    for (const g of galleryItems) {
      db.run(
        "INSERT INTO gallery (id, title, photo, caption, is_published, created_at) VALUES (?, ?, ?, ?, 1, ?)",
        [g.id, g.title, g.photo, g.caption, now]
      );
    }
  }

  // Seed Reviews if empty
  const revCheck = db.exec("SELECT COUNT(*) as count FROM reviews;");
  if ((revCheck[0]?.values[0]?.[0] || 0) === 0) {
    const now = new Date().toISOString();
    const reviews = [
      {
        id: 'rev-1',
        author_name: 'Wanjiku Mwangi',
        rating: 5,
        comment: 'Booking our family safari to Maasai Mara was seamless. The Land Cruiser was immaculate, our guide Juma spotted all Big Five on day one, and paying securely via M-Pesa gave us total confidence!',
        author_location: 'Nairobi, Kenya'
      },
      {
        id: 'rev-2',
        author_name: 'David & Sarah Jenkins',
        rating: 5,
        comment: 'We did the 7-day Bush to Beach tour from the UK. Amboseli was jaw-dropping with Kilimanjaro right outside our room, and Diani Beach was pure paradise. Impeccable service from Safari Bora team.',
        author_location: 'London, United Kingdom'
      },
      {
        id: 'rev-3',
        author_name: 'Brian Kiprop',
        rating: 5,
        comment: 'Fast response on WhatsApp, custom itinerary tailored to our budget, and instant M-Pesa payment confirmation. Highly recommended tour company for anyone exploring Kenya.',
        author_location: 'Eldoret, Kenya'
      }
    ];

    for (const r of reviews) {
      db.run(
        "INSERT INTO reviews (id, author_name, rating, comment, author_location, is_published, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
        [r.id, r.author_name, r.rating, r.comment, r.author_location, now]
      );
    }
  }
}

/**
 * Helper to run a SELECT query returning array of objects
 */
export async function queryAll<T = Record<string, any>>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);

  const results: T[] = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return results;
}

/**
 * Helper to run a SELECT query returning single row or null
 */
export async function queryOne<T = Record<string, any>>(sql: string, params: any[] = []): Promise<T | null> {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);

  let result: T | null = null;
  if (stmt.step()) {
    result = stmt.getAsObject() as T;
  }
  stmt.free();
  return result;
}

/**
 * Helper to run an INSERT, UPDATE, or DELETE query and save
 */
export async function execute(sql: string, params: any[] = []): Promise<void> {
  const db = await getDb();
  db.run(sql, params);
  saveDatabase();
}
