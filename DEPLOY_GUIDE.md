# Universall Energy Foundation — ₹0 Live Launch Guide

Your complete installable Web App (PWA) is pre-configured with:
- **Brand:** Universall Energy Foundation (19+ Years · 8,000+ Healed · 4,000+ Students)
- **Official Transparent Logo & PWA Home-Screen Icons:** Generated from your 7-Chakra Lotus logo (`public/logo-transparent.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)
- **India Payments (INR):** Live Dynamic UPI QR + GPay/PhonePe/Paytm Launcher (`universallenergyhealing@okicici`)
- **Global Payments (USD):** Exact-Amount PayPal.Me Checkout (`https://www.paypal.me/universallenergyheal`)
- **WhatsApp Confirmations:** Pre-filled receipts to `+91 6003512511`
- **Catalog & Offers:** Exact website fees preserved, all existing website offers active (20% off Level 1, L1+L2 Bundle Save, Assam Flood Relief Waiver), plus **New Year 2027 Referral Bonus** (1 Month Free Guided Meditation for every 1 referral who joins a Monthly Subscription).
- **Always-Visible Sacred Seva Donation:** Sticky banner on every page inviting clients to donate **any amount** for the needy (INR via live UPI QR or USD via PayPal) with **1 Full Healing Session gifted FREE** for their noble deed.

---

## Step 1: Set Up Free Global Cloud Sync (Firebase Spark Plan — ₹0)

Skip this step only if you want to preview quickly first; complete it so every edit you make in Admin Mode updates instantly on all clients' phones worldwide.

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com) and click **Create a project** (`universall-energy-app`).
2. In the left menu, open **Build → Firestore Database → Create database** (choose region `asia-south1 (Mumbai)` → Start in **Production mode**).
3. Open **Firestore → Rules**, paste the contents of `firestore.rules` from this ZIP, replace `your-admin-email@gmail.com` with your own email, and click **Publish**.
4. Open **Build → Authentication → Get started → Email/Password → Enable**, then go to the **Users** tab and click **Add user** with that exact same email + a strong password (this becomes your Founder Admin login).
5. Open **Project Settings (gear icon) → Your apps → Web (`</>`)**, register `Universall Energy PWA`, copy the 6-line `firebaseConfig` values, and paste them into `src/firebaseConfig.js`.

---

## Step 2: Upload to GitHub (Free)

1. Create a free account at [https://github.com](https://github.com) and click **New repository** (`universall-energy-app`).
2. Unzip `universall-energy-foundation-pwa.zip` on your phone/computer.
3. Click **uploading an existing file** in your GitHub repository and upload all files & folders from inside `universall-energy-foundation-pwa/` (make sure `package.json`, `index.html`, `public/`, and `src/` are at the top level of the repo).
4. Click **Commit changes**.

---

## Step 3: Go Live Free on Cloudflare Pages (₹0 Forever)

1. Create a free account at [https://dash.cloudflare.com](https://dash.cloudflare.com).
2. Go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select your GitHub repository (`universall-energy-app`).
4. Set these exact build settings:
   - **Framework preset:** `React (Vite)` (or `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Click **Save and Deploy**. In ~60 seconds, your app is live globally on HTTPS!

---

## Step 4: Connect `app.universallenergyfoundation.com` (Optional Custom Domain)

1. In your Cloudflare Pages project, click **Custom domains → Set up a custom domain**.
2. Enter `app.universallenergyfoundation.com`.
3. Copy the single **CNAME** record Cloudflare gives you and paste it into your domain DNS panel (Hostinger / domain registrar). SSL activates automatically within a few minutes.

---

## Step 5: Install on Your Phone & Manage Daily

- **Android (Chrome):** Open your live URL → tap the **Install** banner (or Chrome menu `⋮` → *Add to Home screen*).
- **iPhone (Safari):** Open your live URL → tap **Share** → *Add to Home Screen*.
- **Daily Edits:** Tap the **Lock icon** (Admin) → sign in (PIN `2806` locally, or your Firebase Admin email/password when cloud sync is active) to add/edit/delete services, prices, live Zoom/Meet links, UPI/PayPal details, or bookings anytime.

---

## Future Modifications with AI (Zero Hassle)

- **Catalog / Pricing / Content Changes:** Open **Admin → AI Updates & Sync → 1-Click Copy Live App JSON**, paste it to Gemini with what you want changed, then paste the updated JSON back and tap **Apply & Publish Live Update**.
- **Design / Feature Upgrades:** Ask Gemini for the new feature, download the updated file(s), and upload them to your GitHub repository. Cloudflare Pages automatically rebuilds and updates every user's installed app in ~60 seconds.
