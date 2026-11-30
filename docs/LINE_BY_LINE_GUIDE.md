# WAIS Computer & Gadgets — The "Explain Like I'm 5" Line-by-Line Code Guide

Welcome! If looking at HTML, CSS, and JavaScript feels like staring at alien math, this guide is for you. Every section below explains **exactly what the current code is doing in plain English**, using the real file names and real line numbers in this project.

---

## 0. The Big Picture (How Everything Fits Together in 30 Seconds)

Imagine a real physical store:

1. **The Storefront & Signs (`*.html` files):** The walls, shelves, buttons, and forms you see on screen.
   - `index.html` = Public front window (anyone can browse deals, compare 2 or 3 gadgets, spin the prize wheel, read FAQs, and submit a Contact Us message).
   - `login.html` = Front door check-in (sign in or create a new customer account).
   - `shop.html` = Inside the actual store (locked until you log in; full catalog, search, filters, 2-or-3 item spec compare, PC builder, favorites, cart, orders, and Help Contact Us shortcut).
   - `seller.html` = Customer buy-and-sell counter (logged-in users can post items for sale).
   - `payment.html` = Cashier counter (QR payment screen, optional product ratings, and order confirmation).
   - `account.html` = Member desk (edit profile, view purchase/sell history, write or edit reviews).
   - `admin.html` = Back-office spreadsheet (admin only; edit products with a balanced 1:1 Pros/Cons editor, users, FAQs, and Contact Us messages, reload from `.txt`, or download `.txt` backups).
2. **The Paint & Animations (`style.css`):** Colors, rounded cards, pastel backgrounds, hover spec popups, expandable accordions, sticky bottom bars, and multi-device `@media` rules so phones, tablets, and desktops all fit cleanly.
3. **The Brains in Your Browser (`*.js` page scripts):** Makes buttons click, reads product lists, compares specs side-by-side, checks PC part wattage, updates cart totals, and submits Contact Us forms.
4. **The Store Manager (`store.js`):** Runs right inside the browser (`window.WAISStore`). Reads `database/*.txt` files, hashes passwords with SHA-256, checks logins, and saves changes in `localStorage` and `sessionStorage` so the entire site works straight from VS Code without needing a separate database server.
5. **The Filing Cabinet (`database/*.txt`):** Plain text files (`laptop.txt`, `components.txt`, `accessories.txt`, `gaming_consoles.txt`, `users.txt`, `faqs.txt`, `orders.txt`, `reviews.txt`, `messages.txt`).

---

## 1. Homepage Structure — `index.html` (Lines 1–254)

Think of HTML like labeled cardboard boxes inside bigger boxes.

- **Lines 1–9 (`<head>`):** Sets up the webpage title, mobile screen scaling (`viewport`), loads the Google Fonts (`Outfit` and `Plus Jakarta Sans`), and connects `style.css`.
- **Line 10 (`<body class="landing-page">`):** Starts the visible page and attaches the `landing-page` CSS style (pastel circuit-board wallpaper).
- **Lines 12–32 (`<header class="landing-header">`):** The sticky top navigation bar.
  - **Lines 13–20:** Logo image (`images/wais-logo.jfif`) + store name (`WAIS Computer & Gadgets`), clickable to return home.
  - **Lines 22–31:** Navigation links jumping to `#deals`, `#spec-compare`, `#spin-perks`, `#company`, `#contact`, plus `Login / Register`. Notice `Enter Shop` (`#navShopBtn`) and `Admin Editor` (`#navAdminBtn`) start with the word `hidden`—JavaScript unhides them only if you are logged in.
- **Lines 36–55 (`<section class="hero">`):** Big welcome banner with logo, slogan placeholder, and Login / Create Account buttons (`#heroAuthControls`).
- **Lines 57–63 (`#homeDealsTrack`):** The moving horizontal deal strip. It starts empty in HTML; `home.js` fills it with discounted items.
- **Lines 65–71 (`#homeCategoriesGrid`):** The 4 category shortcut cards (`Laptop`, `Components`, `Accessories`, `Gaming Consoles`).
- **Lines 73–82 (`#deals` / `#homeAdsGrid`):** "Great Deals & Promos" spotlight box where `home.js` draws the top 6 biggest discounts.
- **Lines 84–94 (`#spec-compare` / `#homeCompareStudio`):** Container box for the **Interactive 2-or-3 Item Spec Comparison Studio**.
- **Lines 96–108 (`#spin-perks` / `#homeOpenSpinBtn`):** Card with the button that opens the Daily Spin Wheel popup.
- **Lines 110–147 (`#company` & `#companyFaq`):** Company info cards + FAQ box (`#faqFilters` and `#homeFaqList` filled by `home.js`).
- **Lines 149–213 (`#contact` & `#contactForm`):** Two-column **Contact Us** section with store contact details (`.contact-info-card`) on the left and the interactive `#contactForm` (`#contactName`, `#contactEmail`, `#contactTopic`, `#contactMessage`) on the right.
- **Lines 215–229 (`#access`):** Bottom call-to-action card (`#gateTitle`, `#gateText`, `#gateActions`) telling visitors to log in—or welcoming them back if already signed in.
- **Lines 232–252 (`footer`, `#homeSpinModal`, `#homeStickyBar`, `#homeToast`, scripts):** Footer with a `#contact` link, Daily Spin Wheel dialog, scroll-triggered sticky quick-add bar, toast alert bubble, plus `store.js` and `home.js`.

---

## 2. Homepage Brains — `home.js` (Lines 1–1237)

### Part A: Catalog Files, Deals & Spec Dictionary (Lines 1–92)
- **Lines 1–6 (`dealFiles`):** List of the 4 product categories and their short descriptions.
- **Lines 8–16 (`dealNames` & `dealPercents`):** Two matching lists. Item #0 (`'pink slim 14'`) gets discount #0 (`15%`), item #3 (`'wireless earbuds'`) gets `20%`, and so on.
- **Lines 18–33 (Global Memory Variables):**
  - `dealProducts = []`: Stores only items on sale.
  - `allHomeProducts = []`: Stores *every* item from all 4 categories (used by the Compare Studio).
  - `currentSessionUser = null`: Remembers who is logged in (`null` = visitor).
  - `activeHomeQuickItem = null`: Remembers whichever product card you hovered or picked last so the sticky bottom bar knows what to show.
  - `homeStickyDismissed = false`: Becomes `true` if you click `×` on the sticky bar so it stays hidden.
  - `homeCompareState`: Remembers whether you are comparing `2` or `3` items (`count: 3`), which specs you're focusing on (`focus: 'all'`), and which product IDs are selected (`slotIds`).
- **Lines 35–73 (`HOME_SPECS_MAP`):** A lookup table mapping lowercase product names to their `battery`, `connectivity`, `weight`, and `warranty` text.
- **Lines 75–92 (`getHomeProductSpecs`):** Looks up a product in `HOME_SPECS_MAP`, or returns clean category fallback specs for newly added products.

### Part B: Small Helper Functions & `.txt` Parser (Lines 94–256)
- **Lines 94–104 (`SPIN_SLICES` & wheel state):** The 6 colorful slices of the prize wheel (`WAIS10`, `CUTE5`, `SAVE100`, `FREESHIP`, etc.).
- **Lines 106–111 (`makeEl`):** Shortcut helper that safely creates an HTML element (`document.createElement`), adds a CSS class, and sets plain text (`textContent` prevents HTML injection).
- **Lines 113–115 (`formatPeso`):** Turns `32990` into `"₱32,990"`.
- **Lines 117–123 (`getDiscountPercent`):** Loops through `dealNames` to find if a product has a discount percentage.
- **Lines 125–130 (`isSafeImageSrc`):** Security check blocking `javascript:` and `data:` image links.
- **Lines 132–208 (`parseSimpleProducts`):** Reads raw `.txt` text line by line:
  - Skips blank lines and `#` lines.
  - Reads `categories:`, `image:`, `alt:`, `description:`, `pros:`, and `cons:`.
  - Splits `Product Name | Price` lines into product objects and pushes sale items into `deals`.
- **Lines 210–240 (`loadHomeDeals`):** Calls `WAISStore.syncFromFiles()`, reads each category's `.txt` string via `WAISStore.getCategoryText()`, parses products, and renders the category cards, ticker, promo grid, Compare Studio, and sticky bar.
- **Lines 242–256 (`isUserLoggedIn` / `goToShopOrLogin`):** Sends logged-in users straight to `shop.html?cat=...`, or guests to `login.html`.

### Part C: Cards, Hover Previews, Quick Add & Accordions (Lines 258–547)
- **Lines 258–312 (`makeCategoryIcon` & `drawCategoryCards`):** Draws clean SVG icons and builds the 4 clickable category cards with live product counts and 3D tilt hover.
- **Lines 314–358 (`makeHomeDealThumb` & `makeHomeAdVisual`):** Builds product thumbnails. If an image is missing or fails to load (`onerror`), swaps in a `"No img"` or `"Image not yet added"` box.
- **Lines 360–366 (`makeHomeHoverPreview`):** Builds the dark frosted bar (`.hover-preview-bar`) tucked at the bottom of product images showing **Battery**, **Link**, and **Weight** on hover/focus.
- **Lines 368–400 (`getEffectiveHomePrice` & `quickAddHomeItem`):** Computes the discounted price. When signed in, adds/increments the item in `sessionStorage` (`'wais_cart'`), updates the sticky bar, launches confetti, and pops a toast.
- **Lines 402–447 (`makeHomeSpecAccordion`):** Creates the **"Quick Specs & Details ▾"** dropdown inside each card, toggling `aria-expanded` and `panel.hidden` on click.
- **Lines 449–479 (`drawTicker`):** Loops through `dealProducts` **twice** (`copy = 0` and `copy = 1`) so the CSS marquee scrolls seamlessly without a blank gap.
- **Lines 485–547 (`drawAdsGrid`):** Sorts deals from biggest `% OFF` to smallest, takes the top 6, builds each deal card, and updates the bottom sticky bar whenever you hover or focus a card.

### Part D: 2-or-3 Item Spec Compare Studio & Sticky Bar (Lines 549–783)
- **Lines 549–591 (`initHomeCompareDefaults` / `applyHomeComparePreset`):** Preloads **Wireless Earbuds**, **Smart Watch S2**, and **65W USB-C Charger** when the page first loads, or swaps in preset bundles (`Ultralight Laptops`, `Handhelds`).
- **Lines 593–739 (`renderHomeCompareStudio`):** Draws the comparison controls (`2 Items` | `3 Items`, `All Specs` | `Battery & Connectivity` | `Weight & Price`, quick presets) and builds each comparison column with a `<select>` product picker, `"Best Price"` badge, spec rows, spec accordion, and `Quick Add +1` button.
- **Lines 741–783 (`renderHomeStickyBar`):** Shows the bottom sticky quick-add bar once you scroll past `340` pixels (`window.scrollY >= 340`) unless dismissed with `×`.

### Part E: Auth, FAQs, Contact Us, Tilt, Confetti, Spin Wheel & Parallax (Lines 785–1237)
- **Lines 785–839 (`updateMainPageAuth`):** Checks `WAISStore.getSession()`. If signed in, swaps `"Login / Register"` for `"Account (Name)"`, unhides `Enter Shop` (and `Admin Editor` if admin), updates the hero & gate buttons, and prefills name/email in the Contact Us form (`#contactName`, `#contactEmail`).
- **Lines 841–913 (FAQs):** Reads `WAISStore.getFaqs()`, draws topic filter pills (`All`, `Warranties`, `Shipping`, `Store Policies`), and builds expandable `<details>` FAQ items.
- **Lines 915–1010 (`showHomeToast`, `attachHomeCardTilt`, `launchHomeConfetti`):** Shows toast banners, applies gentle 3D pointer tilt on desktop cards, and draws 64 pastel confetti rectangles on a temporary `<canvas>` (respecting `prefers-reduced-motion`).
- **Lines 1012–1182 (Daily Spin Wheel):** Draws the 6 pastel wheel slices on `<canvas>`, eases the spin over 3 seconds, saves the won promo code to `localStorage`/`sessionStorage`, fires confetti, and lets you jump straight to `shop.html#cart`.
- **Lines 1184–1237 (`#contactForm` & Startup):** Validates and submits Contact Us messages via `WAISStore.sendContactMessage()`, displays the `MSG-XXXX` confirmation banner (`#contactStatus`) + toast, runs the startup auth/deal/FAQ loaders, listens to `scroll` for the sticky bar, and updates `--bg-px`/`--bg-py` on mouse move.

---

## 3. Storefront Structure & Brains — `shop.html` (Lines 1–360) & `shop.js` (Lines 1–2260)

`shop.html` is the locked storefront layout (`#shopLocked` shows if signed out; `#shopApp` shows when signed in). Inside `#shopApp`, a sidebar (vertical on desktop, compact horizontal tabs on tablets/phones) switches between `<section class="view">` screens (`inventory`, `builder`, `help` with `.help-contact-box` linking to `index.html#contact`, `language`, `orders` wrapped in `.table-scroll`, `favorites`, `cart`, `subscription`) without reloading the page.

Here is what `shop.js` does step by step:

- **Lines 1–130 (Config & State):**
  - Lists the 4 categories, discount arrays, promo codes (`WAIS10`, `CUTE5`, `SAVE100`, `FREESHIP`), `SHOP_SPECS_MAP`, `builderState`, and `SHOP_SPIN_SLICES`.
  - Tracks UI state: `cardDisplayMode` (`'compact'` vs `'expanded'`), `shopCompareState` (`2` or `3` items + focus filter), `detailActiveTab` (`'specs'`, `'proscons'`, `'reviews'`), `detailStickyQty`, and `picked` (up to 3 product IDs marked with `✋`).
- **Lines 132–250 (Cart & Math Helpers):** Loads/saves `'wais_cart'` in `sessionStorage`, formats Peso prices (`formatPeso`), computes discounts (`getEffectivePrice`), and blocks unsafe image URLs (`isSafeImageSrc`).
- **Lines 252–356 (`parseTxtFile`):** Parses `.txt` product blocks, including `Date:` and `'Name - Price'` lines.
- **Lines 358–392 (`makeProductHoverPreview` & `makeProductThumb`):** Creates each shop card's thumbnail box with the optional `-XX%` sale badge and hover spec overlay.
- **Lines 394–450 (`loadReviews` & `loadProducts`):** Syncs `WAISStore`, loads reviews (`WAISStore.getReviews()`) and all 4 product categories (`WAISStore.getCategoryText()`), initializes comparison defaults, draws deals & products, auto-applies any won Spin Wheel voucher (`applySavedSpinPromo`), and opens `?item=...` if linked directly.
- **Lines 452–487 (`syncCategoryUI` & `showView`):** Keeps the sidebar, category dropdown, and quick-category pills highlighted in sync, and swaps which `.view` panel has `.active`.
- **Lines 489–578 (`showDeals` & `makeShopCardSpecAccordion`):** Builds the top deals ticker and the expandable `"Quick Specs ▾"` accordion on every product card (`startOpen` is `true` when `cardDisplayMode === 'expanded'`).
- **Lines 580–713 (`showProducts`):** Filters by category, Sale Only toggle, and search box; sorts by featured/price/name; builds every product card with its `✋` compare button, clickable title/image, rating pill, spec accordion, Favorite button, and Add to Cart button.
- **Lines 715–760 (`renderShopStickyBar`):** Draws the sticky quick-add bar (`#shopStickyQuickBar`) showing the active product's price, battery, weight, **Quick Add +1**, **Specs**, and **Cart (count)**, hiding automatically when `picked.length > 0` so it never overlaps the Compare Tray.
- **Lines 762–939 (Product Quick-View Modal):** Switches between **Specs**, **Pros & Cons**, and **Reviews** tabs, keeps the sticky `− qty +` footer synced, and lets signed-in shoppers post/update star ratings via `WAISStore.upsertReview()`.
- **Lines 941–1130 (Favorites & Cart):** Toggles favorites (`toggleFavorite`), adjusts cart quantities (`changeCartQty`), computes plan + promo discounts (`calculateCartTotals`), and renders cart rows with `− / +` steppers (`showCart`).
- **Lines 1132–1406 (Interactive 2-or-3 Item Compare Studio):** Lets you pick up to 3 items with `✋` (opening automatically on the 3rd pick), toggle `2 Items` vs `3 Items`, filter spec groups, use quick presets, swap dropdown items, see `Best Price`, expand `Pros, Cons & Warranty`, and click `Add to cart` or `Unpick`.
- **Lines 1408–1642 (`checkShopAccess`, `showSavedOrders` & Event Listeners):** Checks `WAISStore.getSession()`, wires search, filters, sorting, plan radios, promo code validation, Checkout (`wais_checkout` → `payment.html`), language switcher, Sign Out, and Detail Modal events.
- **Lines 1644–1726:** Shop card 3D tilt (`attachShopCardTilt`) and confetti burst (`launchShopConfetti`).
- **Lines 1728–1996 (PC Builder Studio):** Maps `Components` into 7 slots (CPU, Motherboard, RAM, GPU, Storage, PSU, Cooler), checks AM4 socket, DDR4 memory, dedicated GPU, and PSU wattage headroom, updates the load bar, applies presets (`Ryzen RTX Gamer Preset`, `Essentials Upgrade Kit`), and adds the whole build to the cart in one click.
- **Lines 1998–2177 (Shop Daily Spin Wheel):** Draws the interactive pastel wheel and automatically applies the won voucher code to your cart.
- **Lines 2179–2260 (Final Wiring & Startup):** Connects density toggle buttons, Compare/Builder/Spin buttons, reads URL `?cat=` and `#orders` / `#builder` / `#cart`, starts the app, and attaches subtle background parallax.

---

## 4. Login & Register — `login.html` (Lines 1–89) & `login.js` (Lines 1–133)

- **Lines 1–24 (`showCurrentSession`):** If already signed in, shows a green session banner (`Signed in as Name (role)`, including `USR-XXXX` only when signed in as **admin**) plus shortcuts to Shop, My Account, Admin (if admin), and Sign Out.
- **Lines 25–30 (`loadSession`):** Syncs `WAISStore.syncFromFiles()` and calls `WAISStore.getSession()` on page load.
- **Lines 32–55 (`showMessage`, `openLoginTab`, `openRegisterTab`):** Switches between the Login form and Register form and displays error/success banners.
- **Lines 57–76 (`loginForm.onsubmit`):** Calls `WAISStore.login(email, password)`. Admins redirect to `admin.html`; customers redirect to `index.html`.
- **Lines 78–92 (`registerForm.onsubmit`):** Calls `WAISStore.register(name, email, password)`, creating a new `customer` account (`USR-XXXX`) and redirecting to `index.html`.
- **Lines 94–133:** Sign out button (`WAISStore.logout()`), Show/Hide password toggles (`.pass-toggle`), `?tab=register` auto-tab check, and background parallax.

---

## 5. Customer Seller Page — `seller.html` (Lines 1–105) & `seller.js` (Lines 1–136)

- **Lines 1–22:** Helpers (`makeEl`, `formatPeso`, `splitSemiList` which turns `"Fast; Light"` into `['Fast', 'Light']`).
- **Lines 24–62 (`showMyListings`):** Reads your posted items via `WAISStore.getSellerItems()` and renders a **Remove** button next to each one.
- **Lines 64–74 (`removeListing`):** Calls `WAISStore.removeSellerItem(category, name, price)` to remove your listing from the local store catalog.
- **Lines 76–93 (`loadSellerPage`):** Locks the page unless `WAISStore.getSession()` returns a logged-in user.
- **Lines 95–136 (`sellForm.onsubmit`):** Validates name and positive price, calls `WAISStore.addSellerItem(...)`, resets the form, and refreshes your listings so the item is immediately live in the Shop.

---

## 6. QR Payment Checkout — `payment.html` (Lines 1–97) & `payment.js` (Lines 1–242)

- **Lines 1–23 (`qrGridBase`):** A `21 × 21` grid of `1`s and `0`s representing a scannable QR pattern (`1` = colored square, `0` = white square).
- **Lines 40–59 (`drawQrCode`):** Loops through every row and column of `qrGridBase` and paints squares onto `<canvas id="qrCanvas">` in blue (GCash), green (Maya), or navy (Bank QRPh).
- **Lines 61–115 (`renderCheckoutReviewPickers`):** Lets you optionally pick 1–5 stars and leave a comment for each item right at checkout.
- **Lines 117–187 (`loadPaymentPage` & wallet radio listener):** Checks login + `'wais_checkout'` in `sessionStorage`, lists items, shows subtotal/plan/promo/total, and redraws the QR whenever you switch wallets.
- **Lines 189–242 (`payForm.onsubmit`):** Calls `WAISStore.createOrder(...)` (saving the order and any optional reviews), clears `wais_checkout` and `wais_cart`, shows your new `ORD-XXXX` ID, and reveals shortcuts to `account.html#purchases` and `shop.html#orders`.

---

## 7. Account & Admin Pages — `account.js` & `admin.js`

### `account.html` (Lines 1–128) & `account.js` (Lines 1–292)
- **Lines 21–122 (`splitOrderItemNames`, `findMyReviewForProduct`, `buildInlineReviewWidget`):** Builds expandable inline star-rating and comment widgets (`WAISStore.upsertReview()`) right inside each order card.
- **Lines 124–201 (`renderPurchaseHistory`, `renderSellHistory`):** Displays past orders and posted seller items.
- **Lines 203–292 (`loadAccountPage`, `acctEditForm.onsubmit`):** Loads your profile, orders, sells, and review stats from `WAISStore.getAccountData()`, reveals the unique `USR-XXXX` ID badge and input only for `admin` accounts, and saves profile or password updates via `WAISStore.updateAccount()`.

### `admin.html` (Lines 1–125) & `admin.js` (Lines 1–609)
- **Lines 20–137 (`countSemiParts`, `updateNewFormRatioBadge`, `parseProductRows`, `loadTable`):** Loads any of the 7 tables (`Laptop`, `Components`, `Accessories`, `Gaming Consoles`, `Users`, `FAQs`, `Messages`) from `WAISStore`, and keeps the Add-Row `Pros : Cons` ratio badge (`#newPcRatioBadge`) live as you type.
- **Lines 139–435 (`drawTable`, `makeCellInput`, `makeCellTextarea`):** Renders the editable table:
  - In product tables, **Pros** and **Cons** use equal 1:1 multi-line `<textarea>` cells (`.cell-pros` and `.cell-cons`) paired with a live `Pros : Cons` count ratio cell (`.ratio-cell`) that updates on every keystroke.
  - In the **Messages** table (`Lines 249–312`), admins can review customer Contact Us inquiries, edit messages, flip status between `Open` and `Resolved`, or delete entries.
- **Lines 437–468 (`checkAdminAuth`):** Verifies `role === 'admin'`; otherwise locks the page.
- **Lines 470–609 (Forms & Toolbar Buttons):** Handles adding new products (resetting `#newPcRatioBadge`), users (`WAISStore.addUser()`), or FAQs, saving edits (`WAISStore.saveCategoryRows()`, `WAISStore.saveUsers()`, `WAISStore.saveFaqs()`, `WAISStore.saveContactMessages()`), reloading from `database/*.txt` (`WAISStore.reloadTableFromFile()`), and exporting `.txt` files (`WAISStore.downloadTableTxt()`).

---

## 8. Shared Browser Database & Auth Engine — `store.js` (Lines 1–1490)

`store.js` acts as the project's local database and authentication layer so the entire website runs smoothly in VS Code (both on Live Server and when opened directly as `file://`) with zero external database setup:

- **Lines 2–14 (`DB_KEY`, `SESSION_KEY`, `TABLE_FILES`):** Names the browser storage keys (`wais_store_db_v1`, `wais_store_session_v1`) and maps each table name (including `'Messages': 'messages.txt'`) to its `.txt` file in `database/`.
- **Lines 16–599 (`DEFAULT_TABLES`, `DEFAULT_USERS`, `DEFAULT_FAQS`, `DEFAULT_ORDERS`, `DEFAULT_REVIEWS`, `DEFAULT_MESSAGES`):** Built-in starter data matching the `database/*.txt` files so the app still works even if opened offline via `file://`.
- **Lines 601–691 (`sha256Hex`, `sanitizeInline`, `cloneObj`):** Pure-JS SHA-256 password hashing and pipe/newline sanitization so user input never corrupts `.txt` rows.
- **Lines 693–772 (`loadDb`, `saveDb`, `getSession`, `setSession`, `nextId`):** Reads and writes database state in `localStorage` (with `window.name` fallback) and tracks the active user in `sessionStorage`, generating sequential IDs like `USR-0002`, `ORD-1003`, `REV-0005`, `FAQ-0007`, `MSG-0002`.
- **Lines 774–816 (`login`, `register`, `logout`):** Validates hashed passwords, registers new customers, and clears sessions on sign out.
- **Lines 818–1229 (Store Operations):** Handles product tables (`getCategoryText`, `saveCategoryRows`), FAQs (`getFaqs`, `saveFaqs`), Contact Us inquiries (`getContactMessages`, `sendContactMessage`, `saveContactMessages`), reviews (`getReviews`, `upsertReview`), orders (`getOrders`, `createOrder`), seller listings (`getSellerItems`, `addSellerItem`, `removeSellerItem`), account updates (`getAccountData`, `updateAccount`), and admin user management (`getUsersSafe`, `addUser`, `saveUsers`).
- **Lines 1231–1345 (`formatTableDownload`, `downloadTableTxt` & `.txt` parsers):** Converts stored data back into clean `.txt` format for browser downloads (`Blob` + `<a download>`) and parses pipe-delimited lines from `users.txt`, `faqs.txt`, `orders.txt`, `reviews.txt`, and `messages.txt`.
- **Lines 1347–1459 (`fetchTxt`, `syncFromFiles`, `reloadTableFromFile`):** Fetches the real `database/*.txt` files when served over HTTP (like VS Code Live Server) and seeds `localStorage` automatically.
- **Lines 1461–1490 (`window.WAISStore`):** Exposes all helper methods globally to every page script.

---

## 9. Styling, Responsive Breakpoints & Micro-Interactions — `style.css` (Lines 1–4915)

Key CSS blocks to know:

- **Top Variables (`:root`):** Stores reusable pastel colors (`--blue`, `--pink-soft`, `--ink`), borders (`--line`), shadows (`--shadow`), and springy animation curves (`--ease-cute`, `--ease-smooth`).
- **Overflow Safety (`html`, `body`, `.app > main`):** Both `html` and `body` use `overflow-x: clip;`, while `.app > main`, `.content`, `.view`, and `.deals` enforce `min-width: 0; max-width: 100%;` so the animated deals ticker never pushes the shop inventory layout past narrow mobile viewports.
- **Dynamic Backgrounds (`body::before`, `body::after`, `.hero::after`, `.auth-bg-backdrop::after`):** Layers subtle pastel circuit traces, drifting aurora glows, and mouse parallax (`--bg-px`, `--bg-py`).
- **`[hidden]` Rule (`display: none;`):** Makes sure anything with HTML `hidden` stays invisible until JavaScript un-hides it.
- **Admin Balanced 1:1 Pros/Cons & Table Sizing (Lines 1660–1915):** `.admin-toolbar`, `.admin-toolbar label`, and `.dropdown` enforce `min-width: 0; max-width: 100%;` so long table options never overflow on mobile; `.row-inputs-product` uses a 12-column CSS grid where `.pc-ratio-pair` splits **Pros** and **Cons** evenly `1fr 1fr` (stacking `1fr` below `680px`), while `.admin-table .col-pros` and `.col-cons` give both columns matching `250px` / `min-width: 240px` multi-line textareas.
- **Contact Us Section (Lines 4015–4115):** `.contact-grid` splits the info card and inquiry form cleanly and collapses to a single column below `860px`; `.help-contact-box` styles the Help view link in `shop.html`.
- **Multi-Device Responsive Breakpoints (Lines 4115–4915):** `.ads-grid`, `.grid`, `.cat-showcase`, and `.spec-compare-grid` use `align-items: start` and `min-width: 0` (with bounded scrollable `.spec-acc-panel`) so expanding or scrolling **Quick Specs & Details** on one card never stretches sibling cards. Under `860px`, `640px`, and `420px`, `.app` switches to `minmax(0, 1fr)`, shop `.topbar`, `.inv-toolbar`, `.builder-layout`, modals, and form inputs stack and scale cleanly to fit mobile web screens, and mobile product/category grids lock to **2-column squared cards** (`repeat(2, minmax(0, 1fr))` with `aspect-ratio: 1 / 1` thumbnails).
- **Interactive Spec Comparisons & Micro-Interactions (Lines 3500–4005):** `.segmented-toggle`, `.spec-compare-grid`, `.hover-preview-bar`, `.spec-accordion`, `.sticky-quick-bar`, and `@media (prefers-reduced-motion: reduce)`.

---

## 10. Database `.txt` Cheat Sheet (`database/*.txt`)

- **Products (`laptop.txt`, `components.txt`, `accessories.txt`, `gaming_consoles.txt`):**
  ```text
  categories: Laptop

  Pink Slim 14 | 32990
  Image: images/laptops/pink-slim-14.jpg
  Alt: Pink Slim 14 laptop photo
  Date: 2026-11-25
  Description: 14-inch display, 8 GB RAM, 512 GB SSD.
  Pros:
  - Light and easy to carry
  Cons:
  - 8 GB RAM limits heavy multitasking
  ```
- **Users (`users.txt`):** `UserID | Username/Email | Name | Role | PasswordHash`
- **FAQs (`faqs.txt`):** `FaqID | Topic | Question | Answer | UpdatedDate`
- **Orders (`orders.txt`):** `OrderID | UserID | BuyerName | Date | Method | RefNo | Total | Items | Status`
- **Reviews (`reviews.txt`):** `ReviewID | ProductName | UserID | UserName | Rating | Comment | Date`
- **Messages (`messages.txt`):** `MessageID | SenderName | SenderEmail | Topic | Message | Date | Status`
