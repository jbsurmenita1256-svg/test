# WAIS Computer & Gadgets — Technical Documentation & VS Code Guide

## 1. Quick 2-Minute Overview

If someone asks **"How does this website work?"**, you can explain it in 4 simple points:

1. **Plain HTML, CSS, JavaScript & `.txt` Data Files:** Built with clean **HTML, CSS, simple JavaScript** (`var`, arrays, `for` loops, and `if/else` statements) and **`.txt` text files** inside `database/`. A shared browser storage engine (**`store.js`**) loads the `.txt` files on startup and saves edits, accounts, orders, reviews, seller items, FAQs, and Contact Us messages in `localStorage` / `sessionStorage` so everything works seamlessly in VS Code without needing a SQL server.
2. **7 Responsive Pages (Mobile, Tablet & Desktop):**
   - `index.html` — Public landing homepage with the WAIS logo, category shortcuts, deals ticker, featured promo cards, Interactive Spec Comparisons (2 or 3 items), Daily Spin Wheel, Company Info & filterable FAQs, a Contact Us form (`#contact`), and a login gate.
   - `login.html` — Login and Register page. New users register as **customers** (`USR-XXXX`); **admin** logs in to open the Admin Editor.
   - `shop.html` — Full storefront (locked until signed in) with live search, category filters, Compact / Quick Specs card toggle, On Sale Only filter, 2–3 item Interactive Spec Comparisons, PC Builder Studio with wattage & compatibility checks, Daily Spin Wheel, Product Quick-View modal (Specs / Pros & Cons / Reviews), Favorites, Help & Contact Us shortcut, Subscription plans, Promo Codes, Cart, and Order tracking.
   - `seller.html` — Customer Seller Page where any logged-in user can post an item into a product category and remove their own listings.
   - `payment.html` — QR payment checkout page (GCash QR, Maya QR, Bank QRPh) with optional per-item star ratings/comments that records paid orders into `shop.html` and `account.html`.
   - `account.html` — Member Account page showing profile/password editor, purchase history with inline review editing, and selling history (unique `USR-XXXX` IDs appear only for admins).
   - `admin.html` — Spreadsheet-style table editor (for **admin** only) to edit products (with a balanced 1:1 Pros & Cons editor and live ratio indicator), users, FAQs, or Contact Messages, reload from `database/*.txt`, and download `.txt` backups.
3. **How the `.txt` Database Works:** Instead of SQL or JSON, each table (`laptop.txt`, `components.txt`, `accessories.txt`, `gaming_consoles.txt`, `users.txt`, `faqs.txt`, `orders.txt`, `reviews.txt`, `messages.txt`) is a plain text file in `database/`. `store.js` fetches those `.txt` files on first load, falls back to built-in seed data if opened directly via `file://`, and lets admins download updated `.txt` files anytime.
4. **How Product Images & Alt Text Work:**
   - Each product has an `Image:` field and an `Alt:` field.
   - If `Image:` has a valid link or local path, it renders the photo (`<img>`).
   - If `Image:` is blank or fails to load, it displays a clean placeholder box with the `Alt:` text (defaulting to **"Image not yet added"**).

---

## 2. Project File Structure

```text
wais-website/
├── index.html                  # Main landing page (deals, category cards, compare studio, spin wheel, FAQs, Contact Us)
├── login.html                  # Login & customer registration page
├── shop.html                   # Storefront page (inventory, PC builder, favorites, cart, orders)
├── seller.html                 # Customer seller page (post & manage items for sale)
├── payment.html                # QR payment checkout page (GCash, Maya, Bank QRPh)
├── account.html                # Member account page (profile, purchase & sell history, reviews)
├── admin.html                  # Admin-only table editor for products, users, FAQs & contact messages
├── style.css                   # Shared responsive stylesheet for all 7 pages (mobile, tablet & desktop)
├── store.js                    # Shared browser database, auth, cart/order/review/contact & .txt export module
├── home.js                     # Homepage script (deals, compare studio, spin wheel, FAQs, Contact Us, sticky bar)
├── shop.js                     # Shop script (catalog, PC builder, compare modal, quick-view, cart, spin)
├── login.js                    # Login & registration form handler
├── seller.js                   # Seller form & listing manager
├── payment.js                  # 21x21 QR canvas drawer, checkout review pickers & order confirmation
├── account.js                  # Account profile editor, history & inline review widgets
├── admin.js                    # Admin table editor for all 7 tables + balanced Pros/Cons ratio + .txt reload/download
├── DOCUMENTATION.md            # This technical guide
├── docs/
│   └── LINE_BY_LINE_GUIDE.md   # Plain-English line-by-line walkthrough of all code
├── images/
│   ├── wais-logo.jfif          # WAIS logo & emblem
│   ├── backgrounds/            # Page & hero background wallpapers
│   ├── laptops/                # Laptop product photos
│   ├── components/             # CPU, GPU, RAM, SSD, motherboard, PSU & cooler photos
│   ├── accessories/            # Audio, monitor, keyboard, watch, mouse & sleeve photos
│   ├── gaming-consoles/        # PlayStation, Xbox, Switch & handheld photos
│   └── PUT_IMAGES_HERE.txt     # Folder guide for dropping product .jpg / .png photos
└── database/
    ├── laptop.txt              # Laptop products
    ├── components.txt          # PC components
    ├── accessories.txt         # Accessories
    ├── gaming_consoles.txt     # Gaming consoles
    ├── users.txt               # Login accounts & roles
    ├── faqs.txt                # Company FAQ entries
    ├── orders.txt              # Sample / seeded order records
    ├── reviews.txt             # Sample / seeded product reviews
    └── messages.txt            # Customer Contact Us inquiries
```

---

## 3. How Each Page Works

### 3.1 Main Page (`index.html` + `home.js`)
- Displays the WAIS hero banner, logo, and `_INSERT TEXT HERE_` blocks for company background, services, store lot description, and pickup location.
- `loadHomeDeals()` syncs `WAISStore` from `database/*.txt`, parses discounted items (`dealNames` / `dealPercents`), and renders the scrolling ticker (`#homeDealsTrack`), 4 category cards (`#homeCategoriesGrid`), top 6 promo cards (`#homeAdsGrid`), and the 2-or-3 item **Interactive Spec Comparisons** studio (`#homeCompareStudio`).
- Includes the opt-in **Daily Spin & Win** wheel modal (`#homeOpenSpinBtn`), topic-filterable **Company FAQs** (`#faqFilters` / `#homeFaqList`), a **Contact Us** section (`#contact` / `#contactForm` saving inquiries into `WAISStore.sendContactMessage()`), and a scroll-triggered sticky quick-add bar (`#homeStickyBar`).
- `updateMainPageAuth()` checks `WAISStore.getSession()` to swap login links for `Account (Name)`, `Enter Shop`, `Admin Editor` (for admins), and prefill name/email in the Contact Us form.

### 3.2 Login & Register (`login.html` + `login.js`)
- Password hashing uses pure-JavaScript SHA-256 (`sha256Hex` in `store.js`).
- **Login:** Calls `WAISStore.login(email, password)`:
  - `admin` role redirects to `admin.html`.
  - `customer` role redirects to `index.html`.
- **Register:** Calls `WAISStore.register(name, email, password)`, assigns a sequential `USR-XXXX` ID with the `customer` role, signs the user in, and redirects to `index.html`.

### 3.3 Shop (`shop.html` + `shop.js`)
- **Login Lock (`checkShopAccess()`):** Checks `WAISStore.getSession()`; if not signed in, keeps `#shopApp` hidden and shows `#shopLocked`.
- **Loading Products (`loadProducts()` + `parseTxtFile()`):** Reads live category text from `WAISStore.getCategoryText(category)` and reviews from `WAISStore.getReviews()`.
- **Storefront Tools:** Live search (`#searchInput`), category filter (`#categorySelect`, sidebar links, quick-category tabs), **Compact / Quick Specs** toggle (`#cardSpecsToggle`), **On Sale Only** toggle (`#saleOnlyBtn`), sorting (`#sortSelect`), **Compare Specs** studio for 2 or 3 items, **PC Builder Studio** (`#view-builder` with 7 slots, presets, and live AM4/DDR4/PSU wattage validation), **Daily Spin** modal, **Product Details** modal (`Specs`, `Pros & Cons`, `Reviews` tabs + sticky quantity bar), Favorites, Cart with Subscription plan discounts (`Basic` 0%, `Plus` 5%, `Pro` 10%) and Promo Codes (`WAIS10`, `CUTE5`, `SAVE100`, `FREESHIP`), and Customer Orders.

### 3.4 QR Payment Checkout (`payment.html` + `payment.js`)
- **Access & Pending Order Check (`loadPaymentPage()`):** Verifies login via `WAISStore.getSession()` and reads pending checkout items from `sessionStorage` (`wais_checkout`).
- **QR Method Selector & Canvas (`drawQrCode()`):** Switches between **GCash QR**, **Maya QR**, and **Bank QRPh**, painting a `21×21` QR matrix (`qrGridBase`) onto `<canvas id="qrCanvas">`.
- **Checkout Reviews & Order Confirmation:** Renders optional per-item 1–5 star rating and comment inputs (`renderCheckoutReviewPickers()`). Submitting `#payForm` calls `WAISStore.createOrder(...)`, clears `wais_checkout` and `wais_cart`, and provides links to `account.html#purchases` and `shop.html#orders`.

### 3.5 Seller Page (`seller.html` + `seller.js`)
- **Login Lock (`loadSellerPage()`):** Requires an active session via `WAISStore.getSession()`.
- **Post Item Form (`#sellForm`):** Calls `WAISStore.addSellerItem(...)` with category, name, price, condition, optional image/alt text, description, pros, and cons. The listing immediately appears in `shop.html`, `home.js`, and `admin.html`.
- **My Listed Items (`showMyListings()` / `removeListing()`):** Lists your posted items and removes them via `WAISStore.removeSellerItem(...)`.

### 3.6 My Account (`account.html` + `account.js`)
- **Profile & Security:** Shows your role, purchase/sell/review stats (plus your `USR-XXXX` ID badge and field only when signed in as **admin**), and lets you update your display name, username/email, or password (`WAISStore.updateAccount()`).
- **Purchase & Selling History:** Lists confirmed orders with inline star-rating/comment widgets (`buildInlineReviewWidget()`) and your posted seller items.

### 3.7 Admin Table Editor (`admin.html` + `admin.js`)
- **Admin Lock (`checkAdminAuth()`):** Only accessible when `WAISStore.getSession()` has `role === 'admin'`.
- Lets you switch between 7 tables (`Laptop`, `Components`, `Accessories`, `Gaming Consoles`, `Users`, `FAQs`, `Messages`), edit cells inline, add or delete rows, click **Save Changes**, click **Reload from .txt** (`WAISStore.reloadTableFromFile()`), or click **Download .txt** (`WAISStore.downloadTableTxt()`).
- **Balanced 1:1 Pros & Cons Editor:** In product tables, both the Add Row form (`.pc-ratio-pair`) and the table editor (`.col-pros` / `.col-cons`) give **Pros** and **Cons** equal `1:1` side-by-side multi-line `<textarea>` sizing plus live `Pros : Cons` count ratios (`#newPcRatioBadge` and the `Pros : Cons` column).

---

## 4. Database File Formats (`database/*.txt`)

### 4.1 Product `.txt` Files (`laptop.txt`, `components.txt`, `accessories.txt`, `gaming_consoles.txt`)

```text
categories: Laptop

Pink Slim 14 | 32990
Image: images/laptops/pink-slim-14.jpg
Alt: Pink Slim 14 laptop photo
Date: 2026-11-25
Description: 14-inch display, 8 GB RAM, 512 GB SSD.
Pros:
- Light and easy to carry
- Good for school and office work
Cons:
- 8 GB RAM limits heavy multitasking
- No dedicated graphics card
```

- **First line of each item:** `Product Name | Price`
- **`Image:`** Relative image path or URL. Leave blank if no image is assigned yet.
- **`Alt:`** Fallback text displayed when `Image:` is blank or fails to load (defaults to **`Image not yet added`**).
- **`Date:`**, **`Description:`**, **`Pros:`**, **`Cons:`**: Optional metadata shown on cards, details modals, and comparisons.

### 4.2 Users `.txt` File (`database/users.txt`)

```text
# Format: UserID | Username/Email | Name | Role | PasswordHash
USR-0001 | admin | Admin | admin | 8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918
```

- **Default Admin Credentials:** Username `admin`, Password `admin`.

### 4.3 FAQs, Orders, Reviews & Contact Messages `.txt` Files
- **`database/faqs.txt`**: `FaqID | Topic | Question | Answer | UpdatedDate`
- **`database/orders.txt`**: `OrderID | UserID | BuyerName | Date | Method | RefNo | Total | Items | Status`
- **`database/reviews.txt`**: `ReviewID | ProductName | UserID | UserName | Rating | Comment | Date`
- **`database/messages.txt`**: `MessageID | SenderName | SenderEmail | Topic | Message | Date | Status`

---

## 5. How Image & Alt Fallback Works in Code

1. **Safety Check (`isSafeImageSrc`):** Ensures `Image:` is non-empty and does not start with `javascript:` or `data:`.
2. **Shop Cards (`makeProductThumb` in `shop.js`):**
   - Valid `Image:` → renders `<img class="product-img" src="..." alt="...">`.
   - Broken link (`img.onerror`) → replaces the image with `<span class="thumb-alt">` showing the `Alt:` text.
   - Blank `Image:` → renders a clean placeholder box with `<span class="thumb-alt">` (`"Image not yet added"` by default).
3. **Homepage Cards & Tickers (`makeHomeAdVisual` and `makeHomeDealThumb` in `home.js`, `makeDealThumb` in `shop.js`):**
   - Shows the product photo when available, or a clean fallback label (`"Image not yet added"` / `"No img"`).

---

## 6. How to Run in VS Code

### Option A: VS Code Live Server (Recommended)
1. Open the project folder in **VS Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`), if not already installed.
3. Right-click `index.html` in the VS Code Explorer and select **Open with Live Server**.
4. Your browser opens `http://127.0.0.1:5500/index.html` (or similar port) and loads all `database/*.txt` files live.

### Option B: Direct Browser File Open (`file://`)
- You can also double-click `index.html` directly from your file manager. Because `store.js` includes built-in seed tables (`DEFAULT_TABLES`, `DEFAULT_USERS`, `DEFAULT_FAQS`, `DEFAULT_ORDERS`, `DEFAULT_REVIEWS`, `DEFAULT_MESSAGES`) and stores changes in browser storage, every page still works offline.

### Quick Walkthrough
1. Open `index.html` to preview the deals ticker, category cards, Interactive Spec Comparisons, Daily Spin Wheel, Company FAQs, and Contact Us form.
2. Click **Create Account** on `login.html` to register a customer account (or log in with `admin` / `admin`).
3. Browse `shop.html`, test **PC Builder**, **Compare Specs**, **Daily Spin**, and add items to the Cart.
4. Click **Place Order** to complete QR checkout on `payment.html`, then inspect your order and reviews on `account.html`.
5. Sign in as `admin` / `admin` to open `admin.html`, edit any of the 7 tables (including Contact Messages and balanced 1:1 Pros/Cons), and click **Download .txt** to export updated database files.
