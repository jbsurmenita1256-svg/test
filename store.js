import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const BOOTSTRAP_ADMIN_EMAIL = 'v3nedict@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: (auth.currentUser?.providerData || []).map((provider) => ({
        providerId: provider.providerId || null,
        email: provider.email || null
      }))
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// 1-to-1 mapping between UI/database .txt files and separate Firestore collections
const CATEGORY_COLLECTIONS = {
  'Laptop': 'laptop',
  'Components': 'components',
  'Accessories': 'accessories',
  'Gaming Consoles': 'gaming_consoles'
};

const TABLE_FILES = {
  'Laptop': 'laptop.txt',
  'Components': 'components.txt',
  'Accessories': 'accessories.txt',
  'Gaming Consoles': 'gaming_consoles.txt',
  'Users': 'users.txt',
  'Orders': 'orders.txt',
  'Reviews': 'reviews.txt',
  'FAQs': 'faqs.txt',
  'Messages': 'messages.txt'
};

const CATEGORIES = ['Laptop', 'Components', 'Accessories', 'Gaming Consoles'];
const VALID_FAQ_TOPICS = ['Warranties', 'Shipping', 'Store Policies'];
const VALID_ORDER_METHODS = ['GCash QR', 'Maya QR', 'Bank QRPh'];
const VALID_ORDER_STATUSES = ['Paid', 'Shipped', 'Delivered', 'Cancelled'];

const DEFAULT_TABLES = {
  'Laptop': [
    'categories: Laptop',
    '',
    'Pink Slim 14 | 32990',
    'Image: images/laptops/pink-slim-14.jpg',
    'Alt: Pink Slim 14 laptop photo',
    'Description: 14-inch display, 8 GB RAM, 512 GB SSD.',
    'Pros:',
    '- Light and easy to carry',
    '- Good for school and office work',
    '- SSD makes it start quickly',
    'Cons:',
    '- 8 GB RAM limits heavy multitasking',
    '- No dedicated graphics card',
    '',
    'Studio Pro 16 | 64500',
    'Image: images/laptops/studio-pro-16.jpg',
    'Alt: Studio Pro 16 laptop photo',
    'Description: 16-inch display, 16 GB RAM, 1 TB SSD.',
    'Pros:',
    '- Large 16-inch display',
    '- 16 GB RAM handles editing and coding',
    '- 1 TB of storage',
    'Cons:',
    '- Heavier to carry around',
    '- The most expensive item in the store',
    '',
    'ACER Aspire Lite 15 AL15-72P-59YM Intel\u00ae Core\u2122 i5 Laptop (Light Silver) | 70000',
    'Image: images/laptops/acer-aspire-lite-15.jpg',
    'Alt: ACER Aspire Lite 15 Intel Core i5 Light Silver laptop',
    'Description: 15.6-inch Full HD laptop powered by Intel Core i5 in sleek Light Silver.',
    'Pros:',
    '- Crisp 15.6-inch display for work and entertainment',
    '- Reliable Intel Core i5 everyday performance',
    'Cons:',
    '- Larger footprint in compact backpacks',
    '- Integrated graphics only',
    '',
    'MacBook Air 13" M2 | 56990',
    'Image: images/laptops/macbook-air-m2.jpg',
    'Alt: MacBook Air 13 M2 aluminum laptop',
    'Description: 13.6-inch Liquid Retina display, Apple M2 8-core CPU, 8 GB unified memory, 256 GB SSD.',
    'Pros:',
    '- Silent fanless design with up to 18 hours battery',
    '- Bright color-accurate Liquid Retina screen',
    '- Lightweight aluminum unibody at 1.24 kg',
    'Cons:',
    '- Only two Thunderbolt USB-C ports',
    '- Not upgradeable after purchase',
    '',
    'ASUS TUF Gaming A15 | 49990',
    'Image: images/laptops/asus-tuf-a15.jpg',
    'Alt: ASUS TUF Gaming A15 laptop with cyan backlit keyboard',
    'Description: 15.6-inch FHD 144Hz display, Ryzen 7 7435HS, RTX 4050 6 GB, 16 GB DDR5, 512 GB NVMe SSD.',
    'Pros:',
    '- Smooth 144Hz screen with dedicated RTX 4050 GPU',
    '- Dual-fan cooling and military-grade chassis',
    '- Upgradable RAM and extra M.2 SSD slot',
    'Cons:',
    '- Heavier chassis and 200W power brick',
    '- Shorter battery life while gaming',
    '',
    'Lenovo IdeaPad Slim 3 15 | 26990',
    'Image: images/laptops/lenovo-ideapad-slim-3.jpg',
    'Alt: Lenovo IdeaPad Slim 3 15.6-inch laptop',
    'Description: 15.6-inch FHD anti-glare display, Intel Core i3-N305, 8 GB RAM, 512 GB SSD, Windows 11.',
    'Pros:',
    '- Great budget value for students and remote work',
    '- Full-size keyboard with numeric keypad',
    '- Physical webcam privacy shutter',
    'Cons:',
    '- TN display viewing angles are modest',
    '- Not built for 3D gaming',
    '',
    'ASUS Vivobook 16 OLED | 44990',
    'Image: images/laptops/asus-vivobook-16-oled.jpg',
    'Alt: ASUS Vivobook 16 OLED creator laptop',
    'Description: 16-inch WUXGA OLED display, Intel Core i5-13500H, 16 GB RAM, 512 GB NVMe SSD.',
    'Pros:',
    '- Vivid 100% DCI-P3 OLED panel for photo editing',
    '- 180-degree lay-flat hinge and comfortable keyboard',
    '- Fast H-series processor',
    'Cons:',
    '- Glossy OLED screen reflects bright lights',
    '- Plastic lid picks up fingerprints',
    '',
    'HP Pavilion Aero 13 | 41990',
    'Image: images/laptops/hp-pavilion-aero-13.jpg',
    'Alt: HP Pavilion Aero 13 ultralight laptop',
    'Description: 13.3-inch WUXGA IPS anti-glare display, AMD Ryzen 5 7535U, 16 GB RAM, 512 GB SSD.',
    'Pros:',
    '- Ultra-lightweight under 1 kg magnesium-aluminum body',
    '- Bright 400-nit screen easy to read outdoors',
    '- All-day battery with USB-C charging',
    'Cons:',
    '- Compact speakers lack deep bass',
    '- Limited port selection without a dongle'
  ].join('\n'),

  'Components': [
    'categories: Components',
    '',
    '16 GB DDR4 RAM | 2150',
    'Image: images/components/ddr4-ram-16gb.png',
    'Alt: 16 GB DDR4 RAM memory stick',
    'Description: 3200 MHz memory module.',
    'Pros:',
    '- Affordable way to speed up multitasking',
    '- Simple to install',
    'Cons:',
    '- Must match your motherboard',
    '- Does not improve storage speed',
    '',
    '1 TB NVMe SSD | 3780',
    'Image: images/components/nvme-ssd-1tb.jpg',
    'Alt: 1 TB NVMe SSD drive',
    'Description: Fast storage for boot and games.',
    'Pros:',
    '- Fast boot and loading times',
    '- Plenty of space',
    'Cons:',
    '- Costs more than a hard drive of the same size',
    '- Needs a free M.2 slot',
    '',
    'USB Flash Drive 64 GB | 350',
    'Image: images/components/usb-flash-64gb.jpg',
    'Alt: 64 GB USB flash drive',
    'Description: Pocket storage for files and backups.',
    'Pros:',
    '- Small and easy to carry',
    '- Cheap way to move files',
    'Cons:',
    '- Easy to lose',
    '- Slower than an SSD',
    '',
    'Jumper Wire Kit | 180',
    'Image: images/components/jumper-wire-kit.jpg',
    'Alt: 40-piece jumper wire kit',
    'Description: 40 pieces for breadboards and projects.',
    'Pros:',
    '- Great for electronics projects',
    '- Many pieces in one kit',
    'Cons:',
    '- Not for power or data cabling',
    '- Thin wires can loosen',
    '',
    'HDMI Cable 2 m | 320',
    'Image: images/components/hdmi-cable-2m.jpg',
    'Alt: 2 meter HDMI cable',
    'Description: Connects a laptop to a TV or monitor.',
    'Pros:',
    '- Carries video and audio in one cable',
    '- Long enough for a desk setup',
    'Cons:',
    '- Needs matching ports',
    '- Does not carry power',
    '',
    '65W USB-C Charger | 1290',
    'Image: images/components/usbc-charger-65w.jpg',
    'Alt: 65W USB-C fast charger',
    'Description: Charges laptops, phones and tablets.',
    'Pros:',
    '- One charger for laptop and phone',
    '- Fast charging',
    'Cons:',
    '- Bulkier than a phone charger',
    '- Needs a USB-C cable',
    '',
    'GeForce RTX 4060 8 GB GPU | 18990',
    'Image: images/components/rtx-4060-8gb.jpg',
    'Alt: Dual-fan GeForce RTX 4060 8 GB graphics card',
    'Description: 8 GB GDDR6 dual-fan graphics card with DLSS 3 frame generation and ray tracing.',
    'Pros:',
    '- Excellent 1080p and 1440p high-FPS gaming',
    '- Low 115W power draw runs cool and quiet',
    '- DLSS 3 and AV1 hardware encoding for streaming',
    'Cons:',
    '- 8 GB VRAM can fill up in 4K ultra textures',
    '- Uses PCIe 4.0 x8 interface',
    '',
    'AMD Ryzen 5 5600X CPU | 7490',
    'Image: images/components/ryzen-5-5600x.jpg',
    'Alt: AMD Ryzen 5 5600X 6-core processor',
    'Description: 6-core, 12-thread AM4 desktop processor up to 4.6 GHz boost clock with Wraith Stealth cooler.',
    'Pros:',
    '- Proven value king for gaming and productivity builds',
    '- Included stock cooler works out of the box',
    '- Supports affordable B550 motherboards and DDR4 RAM',
    'Cons:',
    '- No integrated graphics (requires dedicated GPU)',
    '- Uses last-gen AM4 socket',
    '',
    '650W 80+ Bronze Power Supply | 2890',
    'Image: images/components/psu-650w-bronze.jpg',
    'Alt: 650W 80+ Bronze certified PC power supply',
    'Description: Reliable 650W ATX power supply with quiet 120mm fan and flat black cables.',
    'Pros:',
    '- 80+ Bronze efficiency with full electrical protections',
    '- Enough wattage for mid-range RTX 4060/4070 builds',
    '- Clean flat cables improve airflow',
    'Cons:',
    '- Non-modular design leaves unused cables in the case',
    '- Not rated for flagship 450W GPUs',
    '',
    'B550M Pro WiFi Motherboard | 6290',
    'Image: images/components/b550m-pro-wifi.png',
    'Alt: B550M Pro WiFi Micro-ATX AM4 motherboard',
    'Description: Micro-ATX AM4 motherboard with built-in Wi-Fi 6, PCIe 4.0 M.2 slot, and 4 DDR4 DIMMs.',
    'Pros:',
    '- Built-in Wi-Fi 6 and Bluetooth 5.2',
    '- Two M.2 NVMe slots including PCIe 4.0 shield',
    '- BIOS Flashback button for easy CPU updates',
    'Cons:',
    '- Micro-ATX layout leaves tighter GPU clearance',
    '- No DDR5 support (DDR4 only)',
    '',
    '240mm ARGB Liquid Cooler | 3490',
    'Image: images/components/liquid-cooler-240mm.jpg',
    'Alt: 240mm ARGB all-in-one CPU liquid cooler',
    'Description: Dual-fan 240mm all-in-one water cooler with copper cold plate and addressable RGB lighting.',
    'Pros:',
    '- Keeps high-load CPUs quiet and cool',
    '- Fits Intel LGA1700/1200 and AMD AM4/AM5 sockets',
    '- Syncs ARGB lighting with major motherboard software',
    'Cons:',
    '- Needs 240mm radiator space at top or front of case',
    '- More moving parts than an air tower cooler'
  ].join('\n'),

  'Accessories': [
    'categories: Accessories',
    '',
    'Wireless Earbuds | 2490',
    'Image: images/accessories/wireless-earbuds.jpg',
    'Alt: Wireless earbuds with charging case',
    'Description: 24-hour battery with a charging case.',
    'Pros:',
    '- 24-hour battery with the case',
    '- Small and cable-free',
    'Cons:',
    '- Easy to misplace',
    '- Battery wears down over the years',
    '',
    'Smart Watch S2 | 3990',
    'Image: images/accessories/smart-watch-s2.jpg',
    'Alt: Smart Watch S2 fitness watch',
    'Description: Heart-rate and sleep tracking.',
    'Pros:',
    '- Tracks heart rate and sleep',
    '- Health data on your wrist',
    'Cons:',
    '- Needs regular charging',
    '- Small screen',
    '',
    'Wireless Mouse | 590',
    'Image: images/accessories/wireless-mouse.jpg',
    'Alt: Wireless mouse',
    'Description: Quiet clicks, 12-month battery.',
    'Pros:',
    '- Low price',
    '- Quiet clicks',
    '- Long battery life',
    'Cons:',
    '- Stops working when the battery runs out',
    '- Not ideal for fast gaming',
    '',
    'Laptop Sleeve 14" | 750',
    'Image: images/accessories/laptop-sleeve-14.jpg',
    'Alt: 14-inch padded laptop sleeve',
    'Description: Padded, water-resistant sleeve.',
    'Pros:',
    '- Affordable protection',
    '- Water-resistant',
    '- Slim and light',
    'Cons:',
    '- Little protection from hard drops',
    '- Fits 14-inch laptops only',
    '',
    'Over-ear Headphones | 2890',
    'Image: images/accessories/over-ear-headphones.jpg',
    'Alt: Over-ear cushioned headphones',
    'Description: Cushioned ear cups for long listening.',
    'Pros:',
    '- Comfortable for long listening',
    '- Fuller sound than small earbuds',
    'Cons:',
    '- Bulky to carry',
    '- Ears can get warm',
    '',
    'Bluetooth Speaker | 1890',
    'Image: images/accessories/bluetooth-speaker.jpg',
    'Alt: Portable Bluetooth speaker',
    'Description: Portable sound for rooms and trips.',
    'Pros:',
    '- Fills a room with sound',
    '- Portable and wireless',
    'Cons:',
    '- Less private than headphones',
    '- Needs regular charging',
    '',
    '75% Wireless Mechanical Keyboard | 2990',
    'Image: images/accessories/mech-keyboard-75.jpg',
    'Alt: 75% wireless mechanical keyboard with sky-blue keycaps and knob',
    'Description: Tri-mode wireless gasket-mounted mechanical keyboard with hot-swappable switches and aluminum knob.',
    'Pros:',
    '- Creamy gasket typing feel with PBT keycaps',
    '- Connects via 2.4GHz dongle, Bluetooth, or USB-C',
    '- Hot-swappable sockets let you swap switches easily',
    'Cons:',
    '- Compact 75% layout removes the dedicated numpad',
    '- Needs charging every few weeks with RGB on',
    '',
    '27" IPS 165Hz Gaming Monitor | 9490',
    'Image: images/accessories/gaming-monitor-27.jpg',
    'Alt: 27-inch slim-bezel IPS 165Hz gaming monitor',
    'Description: 27-inch Full HD Fast IPS panel, 165Hz refresh rate, 1ms MPRT, height-adjustable stand.',
    'Pros:',
    '- Ultra-smooth 165Hz motion with vivid IPS colors',
    '- Ergonomic tilt, swivel, and height stand',
    '- Dual HDMI 2.0 and DisplayPort 1.4 inputs',
    'Cons:',
    '- Built-in speakers are basic',
    '- 1080p pixel density is sharpest from arm\'s length',
    '',
    '1080p Full HD Streaming Webcam | 1490',
    'Image: images/accessories/hd-webcam-1080p.jpg',
    'Alt: 1080p Full HD clip-on streaming webcam',
    'Description: Auto-focus 1080p 30fps USB webcam with dual noise-reducing mics and privacy cover.',
    'Pros:',
    '- Crisp video for Zoom classes, meetings, and streams',
    '- Built-in flip privacy cover and tripod thread',
    '- Plug-and-play USB with no drivers needed',
    'Cons:',
    '- Needs good room lighting for low-noise video',
    '- Fixed 30fps cap at full 1080p',
    '',
    '20000mAh 65W PD Power Bank | 1890',
    'Image: images/accessories/powerbank-20000mah.jpg',
    'Alt: 20000mAh 65W USB-C PD digital power bank',
    'Description: High-capacity 20,000mAh airline-safe battery pack with 65W USB-C PD laptop fast charging.',
    'Pros:',
    '- Charges ultrabooks, Steam Deck, Switch, and phones',
    '- Smart LED readout shows exact battery percentage',
    '- Two USB-C ports plus USB-A quick charge',
    'Cons:',
    '- Weighs around 420 g in a small sling bag',
    '- Requires a 65W wall brick to recharge quickly',
    '',
    'Aluminum Foldable Laptop Stand | 690',
    'Image: images/accessories/aluminum-laptop-stand.jpg',
    'Alt: Foldable anodized aluminum ergonomic laptop stand',
    'Description: 6-level adjustable anodized aluminum stand with anti-slip silicone pads and carry pouch.',
    'Pros:',
    '- Improves posture and keeps laptops cooler',
    '- Folds flat to slip into any backpack sleeve',
    '- Supports 10-inch tablets up to 17-inch laptops',
    'Cons:',
    '- Best paired with an external keyboard and mouse',
    '- Bare metal edges feel cool in cold rooms'
  ].join('\n'),

  'Gaming Consoles': [
    'categories: Gaming Consoles',
    '',
    'PlayStation 5 Slim | 35990',
    'Image: images/gaming-consoles/ps5-slim.png',
    'Alt: PlayStation 5 Slim console',
    'Description: Disc drive, 1 TB SSD, 4K gaming.',
    'Pros:',
    '- Strong exclusive games',
    '- Fast loading with the built-in SSD',
    '- Disc drive included',
    'Cons:',
    '- Expensive for the console alone',
    '- New games cost more than on PC',
    '',
    'PlayStation 5 Digital | 30990',
    'Image: images/gaming-consoles/ps5-digital.png',
    'Alt: PlayStation 5 Digital Edition console',
    'Description: Digital-only version, 1 TB SSD.',
    'Pros:',
    '- Lower price than the disc model',
    '- Same fast performance',
    'Cons:',
    '- No disc drive, digital games only',
    '- Cannot resell or lend games',
    '',
    'Xbox Series X | 34990',
    'Image: images/gaming-consoles/xbox-series-x.png',
    'Alt: Xbox Series X console',
    'Description: 1 TB SSD, 4K at up to 120 fps.',
    'Pros:',
    '- Very powerful hardware',
    '- Game Pass offers many games for a monthly fee',
    'Cons:',
    '- Fewer exclusive games',
    '- Large and heavy',
    '',
    'Xbox Series S | 19990',
    'Image: images/gaming-consoles/xbox-series-s.jpg',
    'Alt: Xbox Series S compact console',
    'Description: 512 GB SSD, compact and digital-only.',
    'Pros:',
    '- Cheaper way into Xbox',
    '- Small and quiet',
    'Cons:',
    '- No disc drive',
    '- Lower resolution than the Series X',
    '',
    'Nintendo Switch OLED | 18990',
    'Image: images/gaming-consoles/switch-oled.jpg',
    'Alt: Nintendo Switch OLED console',
    'Description: 7-inch OLED screen, TV and handheld modes.',
    'Pros:',
    '- Play on a TV or on the go',
    '- Bright OLED screen',
    '- Great for family and party games',
    'Cons:',
    '- Less powerful than PS5 or Xbox',
    '- Joy-Con drift can happen',
    '',
    'Nintendo Switch Lite | 11990',
    'Image: images/gaming-consoles/switch-lite.jpg',
    'Alt: Nintendo Switch Lite handheld console',
    'Description: Compact handheld-only Switch.',
    'Pros:',
    '- Lowest-priced Nintendo option',
    '- Light and portable',
    'Cons:',
    '- Handheld only, no TV mode',
    '- Controls cannot be detached',
    '',
    'Steam Deck OLED | 32990',
    'Image: images/gaming-consoles/steam-deck-oled.png',
    'Alt: Steam Deck OLED handheld PC',
    'Description: PC games on a handheld, OLED screen.',
    'Pros:',
    '- Plays a PC game library on the go',
    '- Large OLED screen',
    'Cons:',
    '- Battery drains fast on big games',
    '- Some games do not run well',
    '',
    'Retro Handheld Console | 3490',
    'Image: images/gaming-consoles/retro-handheld.jpg',
    'Alt: Retro handheld gaming console',
    'Description: Pocket console for classic retro games.',
    'Pros:',
    '- Very low price',
    '- Plays classic retro games',
    'Cons:',
    '- Build quality varies',
    '- Lower-quality screen and sound',
    '',
    'ASUS ROG Ally Z1 Extreme | 37990',
    'Image: images/gaming-consoles/rog-ally-z1.jpg',
    'Alt: ASUS ROG Ally Z1 Extreme white handheld gaming PC',
    'Description: 7-inch 120Hz FHD VRR touch screen, Ryzen Z1 Extreme, 16 GB LPDDR5, 512 GB SSD, Windows 11.',
    'Pros:',
    '- Plays AAA PC, Steam, and Xbox Game Pass titles anywhere',
    '- Bright 120Hz VRR screen eliminates screen tearing',
    '- Quiet Zero-Gravity dual-fan cooling',
    'Cons:',
    '- Battery lasts 1.5\u20132 hours in heavy AAA games',
    '- Windows interface takes small tweaks on a handheld',
    '',
    'DualSense Wireless Controller | 3890',
    'Image: images/gaming-consoles/dualsense-controller.jpg',
    'Alt: PlayStation 5 DualSense white wireless controller',
    'Description: Official PS5 wireless controller with haptic feedback, adaptive triggers, and built-in mic.',
    'Pros:',
    '- Immersive adaptive triggers and precise haptics',
    '- Works seamlessly on PS5, PC, iOS, and Android',
    '- Built-in 3.5mm headset jack and USB-C charging',
    'Cons:',
    '- Battery lasts 6\u201310 hours in haptic-heavy games',
    '- White finish needs occasional wiping',
    '',
    'Meta Quest 3S 128GB VR | 18990',
    'Image: images/gaming-consoles/meta-quest-3s.jpg',
    'Alt: Meta Quest 3S 128GB mixed-reality VR headset',
    'Description: Standalone mixed-reality headset powered by Snapdragon XR2 Gen 2 with Touch Plus controllers.',
    'Pros:',
    '- Wireless all-in-one VR with full-color passthrough',
    '- Sharp performance in Beat Saber, Batman, and PCVR',
    '- Includes two ergonomic Touch Plus controllers',
    'Cons:',
    '- Stock cloth strap benefits from an elite strap upgrade',
    '- 128 GB fills quickly with large VR titles'
  ].join('\n')
};

const DEFAULT_FAQS = [
  {
    id: 'FAQ-0001',
    topic: 'Warranties',
    question: 'How long is the warranty on laptops, components, and consoles?',
    answer: 'Official WAIS store products include a 1-year limited manufacturer warranty plus a 7-day outright replacement guarantee for factory defects (keep original box and receipt).',
    date: '2026-11-29'
  },
  {
    id: 'FAQ-0002',
    topic: 'Warranties',
    question: 'What does the warranty cover and what voids it?',
    answer: 'Warranties cover hardware and factory defects under normal use. Physical damage, liquid spills, unauthorized repairs, or tampered serial seals are not covered.',
    date: '2026-11-29'
  },
  {
    id: 'FAQ-0003',
    topic: 'Shipping',
    question: 'How fast do orders ship and what couriers do you use?',
    answer: 'Orders confirmed before 2:00 PM ship the same business day. Metro deliveries arrive in 1 to 3 business days, while provincial shipments take 3 to 7 business days via insured courier.',
    date: '2026-11-29'
  },
  {
    id: 'FAQ-0004',
    topic: 'Shipping',
    question: 'Can I pick up my order at the store instead of waiting for delivery?',
    answer: 'Yes. Choose Store Pickup at checkout or message us with your order ID after payment so we can prepare your items for same-day showroom pickup.',
    date: '2026-11-29'
  },
  {
    id: 'FAQ-0005',
    topic: 'Store Policies',
    question: 'What is your return and exchange policy?',
    answer: 'Unopened items or items with confirmed factory defects may be returned or exchanged within 7 days of delivery when presented with the order reference and complete packaging.',
    date: '2026-11-29'
  },
  {
    id: 'FAQ-0006',
    topic: 'Store Policies',
    question: 'Which payment methods are accepted at WAIS Computer & Gadgets?',
    answer: 'We accept GCash QR, Maya QR, and InstaPay bank QR transfers. Simply scan the checkout QR code and submit your reference number for instant order confirmation.',
    date: '2026-11-29'
  }
];

const DEFAULT_REVIEWS = [
  { reviewId: 'REV-0001', productName: 'Pink Slim 14', userId: 'USR-0000', userName: 'Mia Santos', rating: 5, comment: 'Super light for school and boots up in seconds! Love the pastel finish.', date: '2026-11-22' },
  { reviewId: 'REV-0002', productName: 'Wireless Earbuds', userId: 'USR-0000', userName: 'Carlo Reyes', rating: 5, comment: 'Clear mic for calls and the charging case lasts all week.', date: '2026-11-23' },
  { reviewId: 'REV-0003', productName: '1 TB NVMe SSD', userId: 'USR-0000', userName: 'Hannah Cruz', rating: 5, comment: 'Upgraded my laptop and games load twice as fast now.', date: '2026-11-24' },
  { reviewId: 'REV-0004', productName: 'Nintendo Switch OLED', userId: 'USR-0000', userName: 'Paolo Mendoza', rating: 5, comment: 'Screen colors pop like crazy in handheld mode. Worth every peso.', date: '2026-11-25' },
  { reviewId: 'REV-0005', productName: '75% Wireless Mechanical Keyboard', userId: 'USR-0000', userName: 'Bea Lim', rating: 4, comment: 'Creamy typing feel and love the volume knob. Wireless pairing is instant.', date: '2026-11-26' }
];

const DEFAULT_ORDERS = [
  { orderId: 'ORD-1001', userId: 'USR-0001', buyerName: 'Admin', date: '2026-11-24', method: 'GCash QR', refNo: 'GC-884120', total: 590, items: 'Wireless Mouse x1', status: 'Delivered' },
  { orderId: 'ORD-1002', userId: 'USR-0001', buyerName: 'Admin', date: '2026-11-26', method: 'Maya QR', refNo: 'MY-442910', total: 2835, items: '1 TB NVMe SSD x1', status: 'Shipped' }
];

const DEFAULT_MESSAGES = [
  { id: 'MSG-0001', senderUid: 'USR-0000', name: 'Carlo Reyes', email: 'carlo.reyes@example.com', topic: 'Warranty & Repairs', message: 'Hi WAIS team, do you also clean and repaste gaming laptops in your showroom?', date: '2026-11-28', status: 'Open' }
];

function sanitizeInline(val, maxLen) {
  let s = String(val == null ? '' : val)
    .split('\r').join(' ')
    .split('\n').join(' ')
    .split('|').join(' ')
    .trim();
  if (maxLen && s.length > maxLen) s = s.slice(0, maxLen).trim();
  return s;
}

function sanitizeId(raw, fallbackPrefix) {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  if (cleaned && /^[a-zA-Z0-9_-]+$/.test(cleaned)) return cleaned;
  return `${fallbackPrefix || 'doc'}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function cloneObj(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function parseCategoryTxt(text, categoryName) {
  const lines = String(text || '').split('\r').join('').split('\n');
  const list = [];
  let current = null;
  let mode = '';

  const saveCurrent = () => {
    if (!current) return;
    list.push(current);
    current = null;
    mode = '';
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line[0] === '#') continue;
    const lower = line.toLowerCase();

    if (lower.indexOf('categories:') === 0 || lower.indexOf('category:') === 0) {
      saveCurrent();
      continue;
    }

    if (current) {
      if (lower.indexOf('image:') === 0) {
        current.image = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('alt:') === 0) {
        current.alt = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('date:') === 0) {
        current.date = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('description:') === 0) {
        current.description = line.slice(line.indexOf(':') + 1).trim();
        mode = '';
        continue;
      }
      if (lower.indexOf('pros:') === 0) {
        mode = 'pros';
        continue;
      }
      if (lower.indexOf('cons:') === 0) {
        mode = 'cons';
        continue;
      }
      if ((mode === 'pros' || mode === 'cons') && line.indexOf('- ') === 0) {
        if (mode === 'pros') current.pros.push(line.slice(2).trim());
        if (mode === 'cons') current.cons.push(line.slice(2).trim());
        continue;
      }
    }

    if (line.indexOf('|') !== -1) {
      const parts = line.split('|');
      const name = parts[0].trim();
      const price = Number(parts[1].split('₱').join('').split(',').join('').trim());
      if (name !== '' && !isNaN(price)) {
        saveCurrent();
        current = {
          name,
          price,
          category: categoryName,
          image: '',
          alt: 'Image not yet added',
          date: '',
          description: '',
          pros: [],
          cons: []
        };
      }
    }
  }
  saveCurrent();
  return list;
}

function parseFaqsTxt(text) {
  const lines = String(text || '').split('\r').join('').split('\n');
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const p = line.split('|').map((x) => x.trim());
    if (p.length >= 4) {
      const id = sanitizeId(p[0], 'FAQ').slice(0, 64);
      const topic = VALID_FAQ_TOPICS.includes(p[1]) ? p[1] : 'Store Policies';
      const question = sanitizeInline(p[2], 400);
      const answer = sanitizeInline(p[3], 2000);
      const date = sanitizeInline(p[4] || '', 32);
      if (question && answer) {
        out.push({ id, topic, question, answer, date });
      }
    }
  }
  return out;
}

function parseOrdersTxt(text) {
  const lines = String(text || '').split('\r').join('').split('\n');
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const p = line.split('|').map((x) => x.trim());
    if (p.length >= 9) {
      const orderId = sanitizeId(p[0], 'ORD').slice(0, 64);
      const userId = sanitizeId(p[1] || 'USR-0001', 'USR');
      const buyerName = sanitizeInline(p[2], 120) || 'Customer';
      const date = sanitizeInline(p[3], 32);
      const method = VALID_ORDER_METHODS.includes(p[4]) ? p[4] : 'GCash QR';
      const refNo = sanitizeInline(p[5], 80) || 'REF-0000';
      const total = Math.min(100000000, Math.max(0, Math.round(Number(p[6]) || 0)));
      const items = sanitizeInline(p[7], 2000) || 'Order Items';
      const status = VALID_ORDER_STATUSES.includes(p[8]) ? p[8] : 'Paid';
      out.push({ orderId, userId, buyerName, date, method, refNo, total, items, status });
    }
  }
  return out;
}

function parseReviewsTxt(text) {
  const lines = String(text || '').split('\r').join('').split('\n');
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const p = line.split('|').map((x) => x.trim());
    if (p.length >= 7) {
      const reviewId = sanitizeId(p[0], 'REV');
      const productName = sanitizeInline(p[1], 160);
      const userId = sanitizeId(p[2] || 'USR-0000', 'USR');
      const userName = sanitizeInline(p[3], 120) || 'Customer';
      const rating = Math.min(5, Math.max(1, Math.round(Number(p[4]) || 5)));
      const comment = sanitizeInline(p[5], 1000);
      const date = sanitizeInline(p[6], 32);
      if (productName && comment) {
        out.push({ reviewId, productName, userId, userName, rating, comment, date });
      }
    }
  }
  return out;
}

function parseMessagesTxt(text) {
  const lines = String(text || '').split('\r').join('').split('\n');
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line[0] === '#') continue;
    const p = line.split('|').map((x) => x.trim());
    if (p.length >= 7) {
      const id = sanitizeId(p[0], 'MSG').slice(0, 64);
      const name = sanitizeInline(p[1], 120) || 'Guest';
      const email = sanitizeInline(p[2], 160) || 'guest@example.com';
      const topic = sanitizeInline(p[3], 80) || 'General Inquiry';
      const message = sanitizeInline(p[4], 2000);
      const date = sanitizeInline(p[5], 32);
      const status = p[6] === 'Resolved' ? 'Resolved' : 'Open';
      if (message) {
        out.push({ id, senderUid: 'USR-0000', name, email, topic, message, date, status });
      }
    }
  }
  return out;
}

function rowsToCategoryTxt(category, rows) {
  const lines = ['categories: ' + category, ''];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    lines.push((sanitizeInline(r.name, 160) || 'Unnamed Item') + ' | ' + Math.max(0, Math.round(Number(r.price) || 0)));
    if (r.image) lines.push('Image: ' + sanitizeInline(r.image, 500));
    lines.push('Alt: ' + (sanitizeInline(r.alt, 200) || 'Image not yet added'));
    if (r.date) lines.push('Date: ' + sanitizeInline(r.date, 32));
    if (r.description) lines.push('Description: ' + sanitizeInline(r.description, 1000));
    if (Array.isArray(r.pros) && r.pros.length > 0) {
      lines.push('Pros:');
      for (let p = 0; p < r.pros.length; p++) {
        const cleanPro = sanitizeInline(r.pros[p], 300);
        if (cleanPro) lines.push('- ' + cleanPro);
      }
    }
    if (Array.isArray(r.cons) && r.cons.length > 0) {
      lines.push('Cons:');
      for (let c = 0; c < r.cons.length; c++) {
        const cleanCon = sanitizeInline(r.cons[c], 300);
        if (cleanCon) lines.push('- ' + cleanCon);
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

function buildProductPayload(row, id, sellerId, sellerName) {
  const pros = (Array.isArray(row.pros) ? row.pros : [])
    .map((x) => sanitizeInline(x, 300))
    .filter(Boolean)
    .slice(0, 20);
  const cons = (Array.isArray(row.cons) ? row.cons : [])
    .map((x) => sanitizeInline(x, 300))
    .filter(Boolean)
    .slice(0, 20);

  return {
    id: sanitizeId(id, 'prod'),
    category: CATEGORIES.includes(row.category) ? row.category : 'Laptop',
    name: sanitizeInline(row.name, 160) || 'Unnamed Item',
    price: Math.min(10000000, Math.max(0, Math.round(Number(row.price) || 0))),
    image: sanitizeInline(row.image, 500),
    alt: sanitizeInline(row.alt, 200) || 'Image not yet added',
    date: sanitizeInline(row.date, 32),
    description: sanitizeInline(row.description, 1000),
    pros,
    cons,
    sellerId: sanitizeId(sellerId || 'system', 'usr'),
    sellerName: sanitizeInline(sellerName || 'WAIS Store', 120),
    condition: sanitizeInline(row.condition || '', 60)
  };
}

// Separate per-collection in-memory cache populated by Firestore sync
const state = {
  session: null,
  productsByCategory: {
    'Laptop': [],
    'Components': [],
    'Accessories': [],
    'Gaming Consoles': []
  },
  firestoreProductIdsByCategory: {
    'Laptop': new Set(),
    'Components': new Set(),
    'Accessories': new Set(),
    'Gaming Consoles': new Set()
  },
  emptyCategoryCols: {
    'Laptop': true,
    'Components': true,
    'Accessories': true,
    'Gaming Consoles': true
  },
  faqs: [],
  firestoreFaqIds: new Set(),
  reviews: [],
  firestoreReviewIds: new Set(),
  orders: [],
  firestoreOrderIds: new Set(),
  users: [],
  messages: [],
  firestoreMessageIds: new Set(),
  syncedOnce: false
};

function getAllProductsList() {
  const out = [];
  for (const cat of CATEGORIES) {
    const items = state.productsByCategory[cat] || [];
    for (const p of items) out.push(p);
  }
  return out;
}

let authInitialized = false;
let authResolve;
const authReadyPromise = new Promise((resolve) => {
  authResolve = resolve;
});

function buildDefaultCategoryProductsList(category) {
  const parsed = parseCategoryTxt(DEFAULT_TABLES[category] || '', category);
  const catSlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const out = [];
  for (let i = 0; i < parsed.length; i++) {
    const idxStr = String(i + 1).padStart(2, '0');
    const prodId = `seed_${catSlug}_${idxStr}`;
    out.push(buildProductPayload({ ...parsed[i], category }, prodId, 'system', 'WAIS Store'));
  }
  return out;
}

async function fetchTxt(relPath) {
  try {
    const res = await fetch(relPath + '?t=' + Date.now());
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

let activeProfilePromise = null;
let activeProfileUid = null;

async function ensureUserProfile(fbUser) {
  if (!fbUser || !fbUser.emailVerified) {
    state.session = null;
    return null;
  }

  const uid = sanitizeId(fbUser.uid, 'usr');
  if (activeProfilePromise && activeProfileUid === uid) {
    return activeProfilePromise;
  }

  activeProfileUid = uid;
  activeProfilePromise = (async () => {
    const email = sanitizeInline(fbUser.email || '', 160).toLowerCase();
    const isBootstrapAdmin = email === BOOTSTRAP_ADMIN_EMAIL;
    const userRef = doc(db, 'users', uid);

    let userSnap;
    try {
      userSnap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    }

    let isAdminDoc = false;
    if (!isBootstrapAdmin) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        isAdminDoc = adminSnap.exists();
      } catch {
        isAdminDoc = false;
      }
    } else {
      isAdminDoc = true;
      try {
        const adminRef = doc(db, 'admins', uid);
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists()) {
          await setDoc(adminRef, {
            uid,
            email,
            createdAt: serverTimestamp()
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `admins/${uid}`);
      }
    }

    const displayName = sanitizeInline(fbUser.displayName, 120) || sanitizeInline(email.split('@')[0], 120) || 'WAIS Member';
    const photoURL = sanitizeInline(fbUser.photoURL || '', 500);

    if (!userSnap.exists()) {
      const shortTag = isBootstrapAdmin ? 'USR-0001' : ('USR-' + uid.slice(0, 6).toUpperCase());
      const newProfile = {
        uid,
        id: shortTag,
        email,
        name: displayName,
        role: isAdminDoc ? 'admin' : 'customer',
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      try {
        await setDoc(userRef, newProfile);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
      }
      state.session = {
        uid,
        id: newProfile.id,
        email: newProfile.email,
        name: newProfile.name,
        role: newProfile.role,
        photoURL: newProfile.photoURL
      };
      return state.session;
    }

    const existingData = userSnap.data();
    const effectiveRole = (isBootstrapAdmin || isAdminDoc) ? 'admin' : (existingData.role === 'admin' ? 'admin' : 'customer');
    state.session = {
      uid,
      id: existingData.id || ('USR-' + uid.slice(0, 6).toUpperCase()),
      email: existingData.email || email,
      name: existingData.name || displayName,
      role: effectiveRole,
      photoURL: existingData.photoURL || photoURL
    };
    return state.session;
  })();

  try {
    return await activeProfilePromise;
  } finally {
    activeProfilePromise = null;
    activeProfileUid = null;
  }
}

onAuthStateChanged(auth, async (fbUser) => {
  try {
    await ensureUserProfile(fbUser);
  } catch (err) {
    console.error('Auth profile sync error:', err);
  } finally {
    if (!authInitialized) {
      authInitialized = true;
      authResolve(state.session);
    }
  }
});

const TXT_HASH_STORAGE_KEY = 'wais_txt_sync_hashes_v1';

function hashTxtContent(str) {
  const s = String(str || '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function getStoredTxtHashes() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(TXT_HASH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredTxtHashes(hashes) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(TXT_HASH_STORAGE_KEY, JSON.stringify(hashes || {}));
  } catch {
    // ignore storage errors
  }
}

// Transfers a single category .txt file exclusively to its matching Firestore collection
async function transferCategoryTxtToCollection(category, mode, existingIdsSet, storedHashes) {
  const colName = CATEGORY_COLLECTIONS[category];
  const fileName = TABLE_FILES[category];
  if (!colName || !fileName) return 0;

  const rawTxt = await fetchTxt('database/' + fileName);
  const effectiveTxt = rawTxt || DEFAULT_TABLES[category] || '';
  const txtHash = rawTxt !== null ? hashTxtContent(rawTxt) : '';
  const hashChanged = Boolean(rawTxt !== null && storedHashes && storedHashes[fileName] !== txtHash);

  const parsed = parseCategoryTxt(effectiveTxt, category);
  const catSlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const nextSeedIds = new Set();
  for (let i = 0; i < parsed.length; i++) {
    nextSeedIds.add(`seed_${catSlug}_${String(i + 1).padStart(2, '0')}`);
  }

  let hasMissingId = false;
  for (const id of nextSeedIds) {
    if (!existingIdsSet || !existingIdsSet.has(id)) {
      hasMissingId = true;
      break;
    }
  }

  const isEmpty = !existingIdsSet || existingIdsSet.size === 0;
  const shouldSync = mode === true || mode === 'overwrite' || isEmpty || hashChanged || hasMissingId;
  if (!shouldSync) {
    if (rawTxt !== null && storedHashes && !storedHashes[fileName]) {
      storedHashes[fileName] = txtHash;
    }
    return 0;
  }

  const batch = writeBatch(db);
  let count = 0;

  for (let i = 0; i < parsed.length; i++) {
    const idxStr = String(i + 1).padStart(2, '0');
    const prodId = `seed_${catSlug}_${idxStr}`;
    const payload = buildProductPayload({ ...parsed[i], category }, prodId, 'system', 'WAIS Store');
    const ref = doc(db, colName, prodId);

    if (existingIdsSet && existingIdsSet.has(prodId)) {
      batch.update(ref, {
        name: payload.name,
        price: payload.price,
        image: payload.image,
        alt: payload.alt,
        date: payload.date,
        description: payload.description,
        pros: payload.pros,
        cons: payload.cons,
        sellerName: payload.sellerName,
        condition: payload.condition,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    count++;
  }

  if ((mode === true || mode === 'overwrite' || hashChanged) && existingIdsSet) {
    const seedPrefix = `seed_${catSlug}_`;
    for (const oldId of existingIdsSet) {
      if (String(oldId).startsWith(seedPrefix) && !nextSeedIds.has(oldId)) {
        batch.delete(doc(db, colName, oldId));
        count++;
      }
    }
  }

  if (count > 0) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, colName);
    }
  }

  if (rawTxt !== null && storedHashes) {
    storedHashes[fileName] = txtHash;
  }
  return count;
}

async function transferFaqsTxtToCollection(mode, existingIdsSet, storedHashes) {
  const fileName = TABLE_FILES['FAQs'];
  const rawTxt = await fetchTxt('database/' + fileName);
  const txtHash = rawTxt !== null ? hashTxtContent(rawTxt) : '';
  const hashChanged = Boolean(rawTxt !== null && storedHashes && storedHashes[fileName] !== txtHash);

  const parsed = rawTxt ? parseFaqsTxt(rawTxt) : [];
  const items = parsed.length > 0 ? parsed : cloneObj(DEFAULT_FAQS);
  const hasMissingId = items.some((f) => !existingIdsSet || !existingIdsSet.has(sanitizeId(f.id, 'FAQ').slice(0, 64)));
  const isEmpty = !existingIdsSet || existingIdsSet.size === 0;

  if (!(mode === true || mode === 'overwrite' || isEmpty || hashChanged || hasMissingId)) {
    if (rawTxt !== null && storedHashes && !storedHashes[fileName]) {
      storedHashes[fileName] = txtHash;
    }
    return 0;
  }

  const batch = writeBatch(db);
  let count = 0;

  for (const f of items) {
    const fid = sanitizeId(f.id, 'FAQ').slice(0, 64);
    const clean = {
      id: fid,
      topic: VALID_FAQ_TOPICS.includes(f.topic) ? f.topic : 'Store Policies',
      question: sanitizeInline(f.question, 400),
      answer: sanitizeInline(f.answer, 2000),
      date: sanitizeInline(f.date, 32)
    };
    const ref = doc(db, 'faqs', fid);
    if (existingIdsSet && existingIdsSet.has(fid)) {
      batch.update(ref, {
        topic: clean.topic,
        question: clean.question,
        answer: clean.answer,
        date: clean.date,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    count++;
  }

  if (count > 0) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'faqs');
    }
  }

  if (rawTxt !== null && storedHashes) {
    storedHashes[fileName] = txtHash;
  }
  return count;
}

async function transferOrdersTxtToCollection(mode, existingIdsSet, storedHashes) {
  const fileName = TABLE_FILES['Orders'];
  const rawTxt = await fetchTxt('database/' + fileName);
  const txtHash = rawTxt !== null ? hashTxtContent(rawTxt) : '';
  const hashChanged = Boolean(rawTxt !== null && storedHashes && storedHashes[fileName] !== txtHash);

  const parsed = rawTxt ? parseOrdersTxt(rawTxt) : [];
  const items = parsed.length > 0 ? parsed : cloneObj(DEFAULT_ORDERS);
  const hasMissingId = items.some((o) => !existingIdsSet || !existingIdsSet.has(sanitizeId(o.orderId, 'ORD').slice(0, 64)));
  const isEmpty = !existingIdsSet || existingIdsSet.size === 0;

  if (!(mode === true || mode === 'overwrite' || isEmpty || hashChanged || hasMissingId)) {
    if (rawTxt !== null && storedHashes && !storedHashes[fileName]) {
      storedHashes[fileName] = txtHash;
    }
    return 0;
  }

  const batch = writeBatch(db);
  let count = 0;

  for (const o of items) {
    const oid = sanitizeId(o.orderId, 'ORD').slice(0, 64);
    const clean = {
      orderId: oid,
      userId: sanitizeId(o.userId || 'USR-0001', 'USR'),
      buyerName: sanitizeInline(o.buyerName, 120) || 'Admin',
      date: sanitizeInline(o.date, 32),
      method: VALID_ORDER_METHODS.includes(o.method) ? o.method : 'GCash QR',
      refNo: sanitizeInline(o.refNo, 80) || 'REF-0000',
      total: Math.min(100000000, Math.max(0, Math.round(Number(o.total) || 0))),
      items: sanitizeInline(o.items, 2000) || 'Order Items',
      status: VALID_ORDER_STATUSES.includes(o.status) ? o.status : 'Paid'
    };
    const ref = doc(db, 'orders', oid);
    if (existingIdsSet && existingIdsSet.has(oid)) {
      batch.update(ref, {
        status: clean.status,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    count++;
  }

  if (count > 0) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
    }
  }

  if (rawTxt !== null && storedHashes) {
    storedHashes[fileName] = txtHash;
  }
  return count;
}

async function transferReviewsTxtToCollection(mode, existingIdsSet, storedHashes) {
  const fileName = TABLE_FILES['Reviews'];
  const rawTxt = await fetchTxt('database/' + fileName);
  const txtHash = rawTxt !== null ? hashTxtContent(rawTxt) : '';
  const hashChanged = Boolean(rawTxt !== null && storedHashes && storedHashes[fileName] !== txtHash);

  const parsed = rawTxt ? parseReviewsTxt(rawTxt) : [];
  const items = parsed.length > 0 ? parsed : cloneObj(DEFAULT_REVIEWS);
  const hasMissingId = items.some((r) => !existingIdsSet || !existingIdsSet.has(sanitizeId(r.reviewId, 'REV')));
  const isEmpty = !existingIdsSet || existingIdsSet.size === 0;

  if (!(mode === true || mode === 'overwrite' || isEmpty || hashChanged || hasMissingId)) {
    if (rawTxt !== null && storedHashes && !storedHashes[fileName]) {
      storedHashes[fileName] = txtHash;
    }
    return 0;
  }

  const batch = writeBatch(db);
  let count = 0;

  for (const r of items) {
    const rid = sanitizeId(r.reviewId, 'REV');
    const clean = {
      reviewId: rid,
      productName: sanitizeInline(r.productName, 160),
      userId: sanitizeId(r.userId || 'USR-0000', 'USR'),
      userName: sanitizeInline(r.userName, 120) || 'Customer',
      rating: Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5))),
      comment: sanitizeInline(r.comment, 1000),
      date: sanitizeInline(r.date, 32)
    };
    const ref = doc(db, 'reviews', rid);
    if (existingIdsSet && existingIdsSet.has(rid)) {
      batch.update(ref, {
        rating: clean.rating,
        comment: clean.comment,
        userName: clean.userName,
        date: clean.date,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    count++;
  }

  if (count > 0) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'reviews');
    }
  }

  if (rawTxt !== null && storedHashes) {
    storedHashes[fileName] = txtHash;
  }
  return count;
}

async function transferMessagesTxtToCollection(mode, existingIdsSet, storedHashes) {
  const fileName = TABLE_FILES['Messages'];
  const rawTxt = await fetchTxt('database/' + fileName);
  const txtHash = rawTxt !== null ? hashTxtContent(rawTxt) : '';
  const hashChanged = Boolean(rawTxt !== null && storedHashes && storedHashes[fileName] !== txtHash);

  const parsed = rawTxt ? parseMessagesTxt(rawTxt) : [];
  const items = parsed.length > 0 ? parsed : cloneObj(DEFAULT_MESSAGES);
  const hasMissingId = items.some((m) => !existingIdsSet || !existingIdsSet.has(sanitizeId(m.id, 'MSG').slice(0, 64)));
  const isEmpty = !existingIdsSet || existingIdsSet.size === 0;

  if (!(mode === true || mode === 'overwrite' || isEmpty || hashChanged || hasMissingId)) {
    if (rawTxt !== null && storedHashes && !storedHashes[fileName]) {
      storedHashes[fileName] = txtHash;
    }
    return 0;
  }

  const batch = writeBatch(db);
  let count = 0;

  for (const m of items) {
    const mid = sanitizeId(m.id, 'MSG').slice(0, 64);
    const clean = {
      id: mid,
      senderUid: sanitizeId(m.senderUid || 'USR-0000', 'USR'),
      name: sanitizeInline(m.name, 120) || 'Guest',
      email: sanitizeInline(m.email, 160) || 'guest@example.com',
      topic: sanitizeInline(m.topic, 80) || 'General Inquiry',
      message: sanitizeInline(m.message, 2000),
      date: sanitizeInline(m.date, 32),
      status: m.status === 'Resolved' ? 'Resolved' : 'Open'
    };
    const ref = doc(db, 'messages', mid);
    if (existingIdsSet && existingIdsSet.has(mid)) {
      batch.update(ref, {
        topic: clean.topic,
        message: clean.message,
        status: clean.status,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    count++;
  }

  if (count > 0) {
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'messages');
    }
  }

  if (rawTxt !== null && storedHashes) {
    storedHashes[fileName] = txtHash;
  }
  return count;
}

async function readSeparatedCollectionsIntoState() {
  // 1. Read the 4 separated category collections
  for (const cat of CATEGORIES) {
    const colName = CATEGORY_COLLECTIONS[cat];
    const items = [];
    const ids = new Set();
    try {
      const snap = await getDocs(collection(db, colName));
      snap.forEach((d) => {
        const data = d.data();
        items.push(data);
        if (data && data.id) ids.add(data.id);
        else ids.add(d.id);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }

    state.firestoreProductIdsByCategory[cat] = ids;
    if (items.length === 0) {
      state.productsByCategory[cat] = buildDefaultCategoryProductsList(cat);
      state.emptyCategoryCols[cat] = true;
    } else {
      items.sort((a, b) => String(a.id || '').localeCompare(String(b.id || '')));
      state.productsByCategory[cat] = items;
      state.emptyCategoryCols[cat] = false;
    }
  }

  // 2. FAQs
  const faqList = [];
  const faqIds = new Set();
  try {
    const snap = await getDocs(collection(db, 'faqs'));
    snap.forEach((d) => {
      const data = d.data();
      faqList.push(data);
      if (data && data.id) faqIds.add(data.id);
      else faqIds.add(d.id);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'faqs');
  }
  state.firestoreFaqIds = faqIds;
  if (faqList.length === 0) {
    state.faqs = cloneObj(DEFAULT_FAQS);
  } else {
    faqList.sort((a, b) => String(a.id || '').localeCompare(String(b.id || '')));
    state.faqs = faqList;
  }

  // 3. Reviews (publicly readable)
  const revList = [];
  const revIds = new Set();
  try {
    const snap = await getDocs(collection(db, 'reviews'));
    snap.forEach((d) => {
      const data = d.data();
      revList.push(data);
      if (data && data.reviewId) revIds.add(data.reviewId);
      else revIds.add(d.id);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
  state.firestoreReviewIds = revIds;
  if (revList.length === 0) {
    state.reviews = cloneObj(DEFAULT_REVIEWS);
  } else {
    revList.sort((a, b) => String(a.reviewId || '').localeCompare(String(b.reviewId || '')));
    state.reviews = revList;
  }

  // 4. Signed-in user scoped collections (Orders, Users, Messages)
  if (state.session) {
    const uid = state.session.uid;
    const isAdmin = state.session.role === 'admin';

    const ordList = [];
    const ordIds = new Set();
    try {
      const ordQuery = isAdmin
        ? collection(db, 'orders')
        : query(collection(db, 'orders'), where('userId', '==', uid));
      const snap = await getDocs(ordQuery);
      snap.forEach((d) => {
        const data = d.data();
        ordList.push(data);
        if (data && data.orderId) ordIds.add(data.orderId);
        else ordIds.add(d.id);
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
    state.firestoreOrderIds = ordIds;
    ordList.sort((a, b) => String(a.orderId || '').localeCompare(String(b.orderId || '')));
    state.orders = ordList;

    if (isAdmin) {
      const userList = [];
      try {
        const snap = await getDocs(collection(db, 'users'));
        snap.forEach((d) => {
          userList.push(d.data());
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
      userList.sort((a, b) => String(a.id || '').localeCompare(String(b.id || '')));
      state.users = userList;

      const msgList = [];
      const msgIds = new Set();
      try {
        const snap = await getDocs(collection(db, 'messages'));
        snap.forEach((d) => {
          const data = d.data();
          msgList.push(data);
          if (data && data.id) msgIds.add(data.id);
          else msgIds.add(d.id);
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'messages');
      }
      state.firestoreMessageIds = msgIds;
      msgList.sort((a, b) => String(a.id || '').localeCompare(String(b.id || '')));
      state.messages = msgList;
    } else {
      state.users = [];
      state.messages = [];
      state.firestoreMessageIds = new Set();
    }
  } else {
    state.orders = [];
    state.firestoreOrderIds = new Set();
    state.users = [];
    state.messages = [];
    state.firestoreMessageIds = new Set();
  }
}

async function transferAllTxtToFirestore(overwrite = false) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required to transfer .txt files into Firestore.' };
  }

  const storedHashes = getStoredTxtHashes();
  const counts = {
    laptop: 0,
    components: 0,
    accessories: 0,
    gaming_consoles: 0,
    faqs: 0,
    orders: 0,
    reviews: 0,
    messages: 0
  };

  for (const cat of CATEGORIES) {
    const colName = CATEGORY_COLLECTIONS[cat];
    counts[colName] = await transferCategoryTxtToCollection(
      cat,
      overwrite,
      state.firestoreProductIdsByCategory[cat],
      storedHashes
    );
  }
  counts.faqs = await transferFaqsTxtToCollection(overwrite, state.firestoreFaqIds, storedHashes);
  counts.orders = await transferOrdersTxtToCollection(overwrite, state.firestoreOrderIds, storedHashes);
  counts.reviews = await transferReviewsTxtToCollection(overwrite, state.firestoreReviewIds, storedHashes);
  counts.messages = await transferMessagesTxtToCollection(overwrite, state.firestoreMessageIds, storedHashes);

  saveStoredTxtHashes(storedHashes);

  const totalTransferred = Object.values(counts).reduce((sum, n) => sum + n, 0);
  if (totalTransferred > 0) {
    await readSeparatedCollectionsIntoState();
  }

  return { ok: true, counts, totalTransferred };
}

let autoTxtWatcherStarted = false;
let autoTxtCheckInFlight = false;

async function checkAndAutoSyncTxtChanges() {
  if (autoTxtCheckInFlight || !state.session || state.session.role !== 'admin') return null;
  autoTxtCheckInFlight = true;
  try {
    const storedHashes = getStoredTxtHashes();
    const watchFiles = [
      TABLE_FILES['Laptop'],
      TABLE_FILES['Components'],
      TABLE_FILES['Accessories'],
      TABLE_FILES['Gaming Consoles'],
      TABLE_FILES['FAQs'],
      TABLE_FILES['Orders'],
      TABLE_FILES['Reviews'],
      TABLE_FILES['Messages']
    ];

    let changed = false;
    for (const fileName of watchFiles) {
      const txt = await fetchTxt('database/' + fileName);
      if (txt !== null && storedHashes[fileName] !== hashTxtContent(txt)) {
        changed = true;
        break;
      }
    }

    if (!changed) return null;

    const res = await transferAllTxtToFirestore(false);
    if (res && res.ok && res.totalTransferred > 0 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wais:txt-synced', { detail: res }));
    }
    return res;
  } catch (err) {
    console.error('Auto .txt sync check failed:', err);
    return null;
  } finally {
    autoTxtCheckInFlight = false;
  }
}

function startAutoTxtWatcher() {
  if (autoTxtWatcherStarted || typeof window === 'undefined') return;
  autoTxtWatcherStarted = true;

  window.addEventListener('focus', () => {
    checkAndAutoSyncTxtChanges();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkAndAutoSyncTxtChanges();
    }
  });

  setInterval(() => {
    if (document.visibilityState === 'visible') {
      checkAndAutoSyncTxtChanges();
    }
  }, 5000);
}

let syncPromise = null;
let syncInFlight = false;

async function syncFromFiles(force) {
  if (!force && syncPromise && (syncInFlight || state.syncedOnce)) {
    return syncPromise;
  }

  if (force && syncInFlight && syncPromise) {
    try {
      await syncPromise;
    } catch {
      // proceed with forced refresh
    }
  }

  syncInFlight = true;
  syncPromise = (async () => {
    try {
      await authReadyPromise;
      if (auth.currentUser && !state.session) {
        await ensureUserProfile(auth.currentUser);
      }

      await readSeparatedCollectionsIntoState();

      // Automatically detect and save any new or updated database/*.txt records into their separate Firestore collections when admin is signed in
      if (state.session && state.session.role === 'admin') {
        await transferAllTxtToFirestore(false);
        startAutoTxtWatcher();
      }

      state.syncedOnce = true;
      return state;
    } finally {
      syncInFlight = false;
    }
  })();

  return syncPromise;
}

function getSession() {
  return state.session ? cloneObj(state.session) : null;
}

async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = await ensureUserProfile(result.user);
    if (!user) {
      return { ok: false, error: 'Please sign in with a verified Google email.' };
    }
    await syncFromFiles(true);
    return { ok: true, user: getSession() };
  } catch (err) {
    const msg = err && err.code === 'auth/popup-closed-by-user'
      ? 'Sign-in popup was closed before completing login.'
      : (err && err.message ? err.message : 'Google sign-in failed.');
    return { ok: false, error: msg };
  }
}

async function logout() {
  await signOut(auth);
  state.session = null;
  state.orders = [];
  state.firestoreOrderIds = new Set();
  state.users = [];
  state.messages = [];
  state.firestoreMessageIds = new Set();
}

function getCategoryText(category) {
  if (!CATEGORIES.includes(category)) return '';
  const items = state.productsByCategory[category] || [];
  if (items.length === 0 && state.emptyCategoryCols[category]) {
    return DEFAULT_TABLES[category] || '';
  }
  return rowsToCategoryTxt(category, items);
}

async function saveCategoryRows(category, rows) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required.' };
  }
  const colName = CATEGORY_COLLECTIONS[category];
  if (!colName) {
    return { ok: false, error: 'Invalid category.' };
  }

  const existingInCat = state.productsByCategory[category] || [];
  const existingIdsInFirestore = state.firestoreProductIdsByCategory[category] || new Set();
  const existingByName = new Map();
  for (const ex of existingInCat) {
    existingByName.set((ex.name || '').toLowerCase(), ex);
  }

  const catSlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const incomingList = Array.isArray(rows) ? rows : [];
  const nextIds = new Set();
  const batch = writeBatch(db);

  for (let i = 0; i < incomingList.length; i++) {
    const r = incomingList[i];
    const cleanName = sanitizeInline(r.name, 160);
    if (!cleanName) continue;
    const prev = existingByName.get(cleanName.toLowerCase());
    const docId = prev && prev.id
      ? prev.id
      : sanitizeId(`prod_${catSlug}_${Date.now()}_${i}`, 'prod');
    nextIds.add(docId);

    const payload = buildProductPayload(
      { ...r, category },
      docId,
      prev ? prev.sellerId : 'system',
      prev ? prev.sellerName : 'WAIS Store'
    );

    const ref = doc(db, colName, docId);
    if (existingIdsInFirestore.has(docId)) {
      batch.update(ref, {
        name: payload.name,
        price: payload.price,
        image: payload.image,
        alt: payload.alt,
        date: payload.date,
        description: payload.description,
        pros: payload.pros,
        cons: payload.cons,
        sellerName: payload.sellerName,
        condition: payload.condition,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }

  for (const existingId of existingIdsInFirestore) {
    if (!nextIds.has(existingId)) {
      batch.delete(doc(db, colName, existingId));
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, colName);
  }

  await syncFromFiles(true);
  return { ok: true };
}

function getFaqs() {
  return cloneObj(state.faqs || []);
}

async function saveFaqs(list) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required.' };
  }
  const today = new Date().toISOString().slice(0, 10);
  const clean = [];
  let maxNum = 0;
  for (const f of state.faqs) {
    const m = String(f.id || '').match(/(\d+)$/);
    if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
  }

  for (let i = 0; i < (list || []).length; i++) {
    const item = list[i];
    const q = sanitizeInline(item.question, 400);
    const a = sanitizeInline(item.answer, 2000);
    if (!q || !a) {
      return { ok: false, error: 'Each FAQ must include both a question and an answer.' };
    }
    let id = sanitizeInline(item.id, 64);
    if (!id) {
      maxNum += 1;
      id = 'FAQ-' + String(maxNum).padStart(4, '0');
    } else {
      id = sanitizeId(id, 'FAQ').slice(0, 64);
    }
    clean.push({
      id,
      topic: VALID_FAQ_TOPICS.includes(item.topic) ? item.topic : 'Store Policies',
      question: q,
      answer: a,
      date: sanitizeInline(item.date, 32) || today
    });
  }

  const existingIds = state.firestoreFaqIds || new Set();
  const nextIds = new Set(clean.map((f) => f.id));
  const batch = writeBatch(db);

  for (const f of clean) {
    const ref = doc(db, 'faqs', f.id);
    if (existingIds.has(f.id)) {
      batch.update(ref, {
        topic: f.topic,
        question: f.question,
        answer: f.answer,
        date: f.date,
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(ref, {
        ...f,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  }

  for (const oldId of existingIds) {
    if (!nextIds.has(oldId)) {
      batch.delete(doc(db, 'faqs', oldId));
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'faqs');
  }

  await syncFromFiles(true);
  return { ok: true, faqs: getFaqs() };
}

function getContactMessages() {
  if (!state.session || state.session.role !== 'admin') return [];
  return cloneObj(state.messages || []);
}

async function sendContactMessage(payload) {
  if (!state.session) {
    return { ok: false, requiresAuth: true, error: 'Please sign in with Google to send a support message.' };
  }
  const name = sanitizeInline(payload && payload.name, 120);
  const email = sanitizeInline(payload && payload.email, 160);
  const topic = sanitizeInline(payload && payload.topic, 80) || 'General Inquiry';
  const message = sanitizeInline(payload && payload.message, 2000);
  if (!name || !email || !message) {
    return { ok: false, error: 'Please fill in your name, email, and message.' };
  }

  const today = new Date().toISOString().slice(0, 10);
  const id = 'MSG-' + Date.now().toString(36).toUpperCase();
  const entry = {
    id,
    senderUid: state.session.uid,
    name,
    email,
    topic,
    message,
    date: today,
    status: 'Open'
  };

  try {
    await setDoc(doc(db, 'messages', id), {
      ...entry,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
  }

  if (state.session.role === 'admin') {
    await syncFromFiles(true);
  }
  return { ok: true, entry };
}

async function saveContactMessages(list) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required.' };
  }
  const existingIds = state.firestoreMessageIds || new Set();
  const nextIds = new Set();
  const batch = writeBatch(db);

  for (const item of list || []) {
    const id = sanitizeId(item.id, 'MSG').slice(0, 64);
    const msg = sanitizeInline(item.message, 2000);
    if (!msg) continue;
    nextIds.add(id);
    if (existingIds.has(id)) {
      batch.update(doc(db, 'messages', id), {
        topic: sanitizeInline(item.topic, 80) || 'General Inquiry',
        message: msg,
        status: item.status === 'Resolved' ? 'Resolved' : 'Open',
        updatedAt: serverTimestamp()
      });
    }
  }

  for (const oldId of existingIds) {
    if (!nextIds.has(oldId)) {
      batch.delete(doc(db, 'messages', oldId));
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'messages');
  }

  await syncFromFiles(true);
  return { ok: true, messages: getContactMessages() };
}

function getReviews() {
  return cloneObj(state.reviews || []);
}

async function upsertReview(payload) {
  const user = state.session;
  if (!user) return { ok: false, error: 'Please sign in with Google first.' };

  const productName = sanitizeInline(payload.productName, 160);
  const comment = sanitizeInline(payload.comment, 1000);
  const rating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));
  if (!productName || !comment) return { ok: false, error: 'Please write a comment.' };

  const today = new Date().toISOString().slice(0, 10);
  const prodSlug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48);
  const reviewId = sanitizeId(`REV_${user.uid}_${prodSlug}`, 'REV');
  const ref = doc(db, 'reviews', reviewId);

  let existingSnap = null;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `reviews/${reviewId}`);
  }

  try {
    if (existingSnap && existingSnap.exists()) {
      await updateDoc(ref, {
        rating,
        comment,
        userName: sanitizeInline(user.name, 120),
        date: today,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(ref, {
        reviewId,
        productName,
        userId: user.uid,
        userName: sanitizeInline(user.name, 120),
        rating,
        comment,
        date: today,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${reviewId}`);
  }

  await syncFromFiles(true);
  return { ok: true };
}

function getOrders() {
  if (!state.session) return [];
  return cloneObj(state.orders || []);
}

async function createOrder(payload) {
  const user = state.session;
  if (!user) return { ok: false, error: 'Please sign in with Google first.' };
  const items = Array.isArray(payload.items) ? payload.items : [];
  if (items.length === 0) return { ok: false, error: 'No items in order.' };

  const today = new Date().toISOString().slice(0, 10);
  const summaryParts = [];
  let reviewsAdded = 0;

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    summaryParts.push(sanitizeInline(it.name, 160) + ' x' + (it.qty || 1));
    if (it.comment && String(it.comment).trim() !== '') {
      const rRes = await upsertReview({
        productName: it.name,
        rating: it.rating || 5,
        comment: it.comment
      });
      if (rRes.ok) reviewsAdded++;
    }
  }

  const orderId = 'ORD-' + Date.now().toString(36).toUpperCase();
  const method = VALID_ORDER_METHODS.includes(payload.method) ? payload.method : 'GCash QR';
  const refNo = sanitizeInline(payload.refNo, 80) || ('DEMO-' + Math.floor(100000 + Math.random() * 899999));
  const total = Math.min(100000000, Math.max(0, Math.round(Number(payload.total) || 0)));
  const itemsSummary = sanitizeInline(summaryParts.join('; '), 2000) || 'Order Items';

  const newOrder = {
    orderId,
    userId: user.uid,
    buyerName: sanitizeInline(user.name, 120),
    date: today,
    method,
    refNo,
    total,
    items: itemsSummary,
    status: 'Paid'
  };

  try {
    await setDoc(doc(db, 'orders', orderId), {
      ...newOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }

  await syncFromFiles(true);
  return { ok: true, order: newOrder, reviewsAdded };
}

async function saveOrdersStatus(list) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required.' };
  }
  const batch = writeBatch(db);
  for (const item of list || []) {
    if (!item.orderId) continue;
    const status = VALID_ORDER_STATUSES.includes(item.status) ? item.status : 'Paid';
    batch.update(doc(db, 'orders', item.orderId), {
      status,
      updatedAt: serverTimestamp()
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'orders');
  }
  await syncFromFiles(true);
  return { ok: true, orders: getOrders() };
}

function getSellerItems() {
  const user = state.session;
  if (!user) return [];
  return getAllProductsList()
    .filter((p) => p.sellerId && p.sellerId !== 'system' && (p.sellerId === user.uid || user.role === 'admin'))
    .map((p) => ({
      id: p.id,
      sellerId: p.sellerId,
      category: p.category,
      name: p.name,
      price: p.price,
      date: p.date
    }));
}

async function addSellerItem(payload) {
  const user = state.session;
  if (!user) return { ok: false, error: 'Login required.' };
  const cat = payload.category;
  const colName = CATEGORY_COLLECTIONS[cat];
  if (!colName) return { ok: false, error: 'Invalid category.' };
  const name = sanitizeInline(payload.name, 160);
  const price = Math.round(Number(payload.price) || 0);
  if (!name || price <= 0) return { ok: false, error: 'Enter a valid name and price.' };

  const today = new Date().toISOString().slice(0, 10);
  const desc = (sanitizeInline(payload.condition, 40) ? '[' + sanitizeInline(payload.condition, 40) + '] ' : '') +
    (sanitizeInline(payload.description, 900) || (cat + ' item listed by ' + user.name));
  const prodId = sanitizeId(`sell_${user.uid.slice(0, 12)}_${Date.now()}`, 'sell');

  const docPayload = buildProductPayload(
    {
      category: cat,
      name,
      price,
      image: payload.image || '',
      alt: payload.alt || 'Image not yet added',
      date: today,
      description: desc,
      pros: Array.isArray(payload.pros) ? payload.pros : [],
      cons: Array.isArray(payload.cons) ? payload.cons : [],
      condition: payload.condition || ''
    },
    prodId,
    user.uid,
    user.name
  );

  try {
    await setDoc(doc(db, colName, prodId), {
      ...docPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${colName}/${prodId}`);
  }

  await syncFromFiles(true);
  return { ok: true };
}

async function removeSellerItem(category, name, price) {
  const user = state.session;
  if (!user) return { ok: false, error: 'Login required.' };
  const colName = CATEGORY_COLLECTIONS[category];
  if (!colName) return { ok: false, error: 'Invalid category.' };

  const catList = state.productsByCategory[category] || [];
  const match = catList.find(
    (p) =>
      p.name === name &&
      Number(p.price) === Number(price) &&
      (p.sellerId === user.uid || user.role === 'admin')
  );

  if (!match) {
    return { ok: false, error: 'Listing not found or permission denied.' };
  }

  try {
    await deleteDoc(doc(db, colName, match.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${colName}/${match.id}`);
  }

  await syncFromFiles(true);
  return { ok: true };
}

function getAccountData() {
  const user = state.session;
  if (!user) return null;
  const orders = state.orders.filter(
    (o) => o.userId === user.uid || (user.role === 'admin' && user.id && o.userId === user.id)
  );
  const sells = getSellerItems().filter((s) => s.sellerId === user.uid);
  const reviews = state.reviews.filter((r) => r.userId === user.uid);
  return {
    user: getSession(),
    orders: cloneObj(orders),
    sells: cloneObj(sells),
    reviews: cloneObj(reviews)
  };
}

async function updateAccount(payload) {
  const session = state.session;
  if (!session) return { ok: false, error: 'Not signed in.' };

  const nextName = sanitizeInline(payload.name, 120);
  if (!nextName) return { ok: false, error: 'Display name is required.' };

  try {
    await updateDoc(doc(db, 'users', session.uid), {
      name: nextName,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${session.uid}`);
  }

  state.session.name = nextName;
  await syncFromFiles(true);
  return { ok: true, user: getSession() };
}

function getUsersSafe() {
  if (!state.session || state.session.role !== 'admin') return [];
  return state.users.map((u) => ({
    uid: u.uid,
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role
  }));
}

async function saveUsers(nextUsers) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required.' };
  }

  const batch = writeBatch(db);
  for (const item of nextUsers || []) {
    const existing = state.users.find((u) => u.uid === item.uid || u.email === item.email);
    if (!existing) continue;
    const nextRole = item.role === 'admin' ? 'admin' : 'customer';
    const nextName = sanitizeInline(item.name || existing.name, 120);

    batch.update(doc(db, 'users', existing.uid), {
      name: nextName,
      role: nextRole,
      updatedAt: serverTimestamp()
    });

    if (nextRole === 'admin') {
      batch.set(doc(db, 'admins', existing.uid), {
        uid: existing.uid,
        email: existing.email,
        createdAt: serverTimestamp()
      });
    } else if (existing.email !== BOOTSTRAP_ADMIN_EMAIL) {
      batch.delete(doc(db, 'admins', existing.uid));
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'users');
  }

  await syncFromFiles(true);
  return { ok: true };
}

async function reloadTableFromFile(table) {
  if (!state.session || state.session.role !== 'admin') {
    return { ok: false, error: 'Admin access required.' };
  }
  const fileName = TABLE_FILES[table];
  if (!fileName) return { ok: false };

  const storedHashes = getStoredTxtHashes();
  const txt = await fetchTxt('database/' + fileName);
  if (CATEGORIES.includes(table)) {
    const parsed = parseCategoryTxt(txt || DEFAULT_TABLES[table] || '', table);
    await saveCategoryRows(table, parsed);
    if (txt !== null) {
      storedHashes[fileName] = hashTxtContent(txt);
      saveStoredTxtHashes(storedHashes);
    }
    return { ok: true, fromFile: Boolean(txt) };
  }
  if (table === 'FAQs') {
    const parsed = txt ? parseFaqsTxt(txt) : [];
    await saveFaqs(parsed.length > 0 ? parsed : DEFAULT_FAQS);
    if (txt !== null) {
      storedHashes[fileName] = hashTxtContent(txt);
      saveStoredTxtHashes(storedHashes);
    }
    return { ok: true, fromFile: Boolean(txt) };
  }
  if (table === 'Orders') {
    await transferOrdersTxtToCollection(true, state.firestoreOrderIds, storedHashes);
    saveStoredTxtHashes(storedHashes);
    await syncFromFiles(true);
    return { ok: true, fromFile: Boolean(txt) };
  }
  if (table === 'Messages') {
    await transferMessagesTxtToCollection(true, state.firestoreMessageIds, storedHashes);
    saveStoredTxtHashes(storedHashes);
    await syncFromFiles(true);
    return { ok: true, fromFile: Boolean(txt) };
  }
  if (table === 'Reviews') {
    await transferReviewsTxtToCollection(true, state.firestoreReviewIds, storedHashes);
    saveStoredTxtHashes(storedHashes);
    await syncFromFiles(true);
    return { ok: true, fromFile: Boolean(txt) };
  }
  return { ok: true, fromFile: false };
}

function formatTableDownload(table) {
  if (table === 'Users') {
    const uLines = ['# Format: UserID | Email | Name | Role'];
    for (const u of state.users) {
      uLines.push(`${u.id} | ${u.email} | ${u.name} | ${u.role}`);
    }
    return { filename: TABLE_FILES[table], content: uLines.join('\n') };
  }
  if (table === 'FAQs') {
    const fLines = ['# Format: FaqID | Topic | Question | Answer | UpdatedDate'];
    for (const f of state.faqs) {
      fLines.push(`${f.id} | ${f.topic} | ${f.question} | ${f.answer} | ${f.date}`);
    }
    return { filename: TABLE_FILES[table], content: fLines.join('\n') };
  }
  if (table === 'Messages') {
    const mLines = ['# Format: MessageID | SenderName | SenderEmail | Topic | Message | Date | Status'];
    for (const msg of state.messages) {
      mLines.push(`${msg.id} | ${msg.name} | ${msg.email} | ${msg.topic} | ${msg.message} | ${msg.date} | ${msg.status}`);
    }
    return { filename: TABLE_FILES[table], content: mLines.join('\n') };
  }
  if (table === 'Orders') {
    const oLines = ['# Format: OrderID | UserID | BuyerName | Date | Method | RefNo | Total | Items | Status'];
    for (const o of state.orders) {
      oLines.push(`${o.orderId} | ${o.userId} | ${o.buyerName} | ${o.date} | ${o.method} | ${o.refNo} | ${o.total} | ${o.items} | ${o.status}`);
    }
    return { filename: 'orders.txt', content: oLines.join('\n') };
  }
  if (table === 'Reviews') {
    const rLines = ['# Format: ReviewID | ProductName | UserID | UserName | Rating | Comment | Date'];
    for (const r of state.reviews) {
      rLines.push(`${r.reviewId} | ${r.productName} | ${r.userId} | ${r.userName} | ${r.rating} | ${r.comment} | ${r.date}`);
    }
    return { filename: 'reviews.txt', content: rLines.join('\n') };
  }
  return {
    filename: TABLE_FILES[table] || 'table.txt',
    content: getCategoryText(table)
  };
}

function downloadTableTxt(table) {
  const info = formatTableDownload(table);
  const blob = new Blob([info.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = info.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const WAISStore = {
  TABLE_FILES,
  CATEGORY_COLLECTIONS,
  syncFromFiles,
  transferAllTxtToFirestore,
  reloadTableFromFile,
  getSession,
  loginWithGoogle,
  logout,
  getCategoryText,
  saveCategoryRows,
  getFaqs,
  saveFaqs,
  getContactMessages,
  sendContactMessage,
  saveContactMessages,
  getReviews,
  upsertReview,
  getOrders,
  createOrder,
  saveOrdersStatus,
  getSellerItems,
  addSellerItem,
  removeSellerItem,
  getAccountData,
  updateAccount,
  getUsersSafe,
  saveUsers,
  downloadTableTxt
};

if (typeof window !== 'undefined') {
  window.WAISStore = WAISStore;
}
