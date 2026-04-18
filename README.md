# WhatsApp QR Menu, Review Reminder & Marketing Dashboard MVP

## Restaurant Automation Platform — Technical Specification

---

## 1. Product Overview

A platform that enables restaurants to automate customer engagement through WhatsApp. Customers scan a QR code at the table, consent to receive the menu via WhatsApp, and optionally opt in to marketing communications. The system handles menu delivery, timed review reminders, and provides restaurant owners with a marketing dashboard.

### 1.1 Core Value Proposition

- **For Restaurants:** Automated menu delivery, review generation, and a reusable customer contact list for promotions — all through WhatsApp.
- **For Customers:** Frictionless, app-free experience. Scan → Tap → Get menu on WhatsApp.

### 1.2 Key User Flows

**Flow A — Customer Journey:**

```
Scan QR → Consent Page → Enter Phone + Accept Menu Consent → Receive Menu on WhatsApp
                            ↓ (optional)
                     Accept Marketing Consent
                            ↓
                  Contact stored in dashboard
                            ↓ (after ~2 hours)
                  Receive Review Request on WhatsApp
```

**Flow B — Restaurant Owner Journey:**

```
Sign Up → Add Restaurant Details → Upload Menu (PDF/images) → Generate QR Codes
    ↓
View Dashboard → See contacts, scans, reviews → Send promotional campaigns
```

---

## 2. Tech Stack (MERN)

| Layer            | Technology                                      |
| ---------------- | ----------------------------------------------- |
| Frontend         | React.js (Vite) + Tailwind CSS                  |
| Backend          | Node.js + Express.js                            |
| Database         | MongoDB + Mongoose                              |
| WhatsApp API     | Meta Cloud API (or Twilio WhatsApp Business API) |
| Job Scheduler    | Bull (Redis-backed queue) for delayed messages   |
| Authentication   | JWT + bcrypt                                     |
| File Storage     | AWS S3 or Cloudinary (menu PDFs/images)          |
| QR Generation    | `qrcode` npm package                             |
| Hosting          | AWS EC2 / DigitalOcean / Railway                 |
| Cache/Queue      | Redis                                            |

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                         │
├──────────────────────┬──────────────────────────────────────┤
│  Customer Consent    │     Restaurant Owner Dashboard       │
│  Page (Mobile Web)   │     (React SPA)                      │
│  - Phone input       │     - Menu management                │
│  - Menu consent      │     - QR code management             │
│  - Marketing consent │     - Contact list                   │
│                      │     - Campaign sender                │
│                      │     - Analytics overview              │
└──────────┬───────────┴──────────────────┬───────────────────┘
           │                              │
           ▼                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      API LAYER (Express.js)                 │
├─────────────────────────────────────────────────────────────┤
│  /api/auth       → Register, Login, Token Refresh           │
│  /api/restaurants → CRUD restaurant profiles                │
│  /api/menus       → Upload/manage menus                     │
│  /api/qr          → Generate/manage QR codes                │
│  /api/consent     → Record customer consent + trigger menu  │
│  /api/contacts    → View/manage marketing contacts          │
│  /api/campaigns   → Create + send promotional messages      │
│  /api/analytics   → Scan counts, review stats, conversions  │
└──────────────────────────┬──────────────────────────────────┘
                           │
           ┌───────────────┼───────────────┐
           ▼               ▼               ▼
    ┌────────────┐  ┌────────────┐  ┌────────────────┐
    │  MongoDB   │  │   Redis    │  │  WhatsApp API  │
    │            │  │            │  │  (Meta Cloud)  │
    │ - Users    │  │ - Bull     │  │                │
    │ - Menus    │  │   queues   │  │ - Send menu    │
    │ - Contacts │  │ - Session  │  │ - Send review  │
    │ - Scans    │  │   cache    │  │ - Send promos  │
    │ - Campaigns│  │            │  │                │
    └────────────┘  └────────────┘  └────────────────┘
```

---

## 4. Database Schema (MongoDB/Mongoose)

### 4.1 User (Restaurant Owner)

```javascript
const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true, lowercase: true },
  password:      { type: String, required: true }, // bcrypt hashed
  role:          { type: String, enum: ['owner', 'admin'], default: 'owner' },
  restaurants:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  isVerified:    { type: Boolean, default: false },
}, { timestamps: true });
```

### 4.2 Restaurant

```javascript
const restaurantSchema = new mongoose.Schema({
  owner:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:          { type: String, required: true },
  address:       { type: String },
  phone:         { type: String },
  logo:          { type: String }, // S3/Cloudinary URL
  reviewLink:    { type: String }, // Google Maps review URL
  reviewDelay:   { type: Number, default: 120 }, // minutes before review request
  whatsappConfig: {
    phoneNumberId:   String, // Meta WhatsApp Business phone number ID
    accessToken:     String, // encrypted
    businessAccountId: String,
  },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });
```

### 4.3 Menu

```javascript
const menuSchema = new mongoose.Schema({
  restaurant:    { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  title:         { type: String, default: 'Main Menu' },
  type:          { type: String, enum: ['pdf', 'image', 'link'], required: true },
  fileUrl:       { type: String, required: true }, // S3/Cloudinary URL or external link
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });
```

### 4.4 QRCode

```javascript
const qrCodeSchema = new mongoose.Schema({
  restaurant:    { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  label:         { type: String }, // e.g., "Table 5", "Counter", "Takeaway"
  shortCode:     { type: String, unique: true, required: true }, // unique slug for consent URL
  scanCount:     { type: Number, default: 0 },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });
```

### 4.5 Scan (Customer Interaction Record)

```javascript
const scanSchema = new mongoose.Schema({
  restaurant:       { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  qrCode:           { type: mongoose.Schema.Types.ObjectId, ref: 'QRCode', required: true },
  customerPhone:    { type: String, required: true }, // with country code
  menuConsent:      { type: Boolean, default: false },
  marketingConsent: { type: Boolean, default: false },
  menuSentAt:       { type: Date },
  reviewSentAt:     { type: Date },
  reviewClicked:    { type: Boolean, default: false },
  ipAddress:        { type: String },
  userAgent:        { type: String },
}, { timestamps: true });

// Index to prevent duplicate scans from same phone within a time window
scanSchema.index({ restaurant: 1, customerPhone: 1, createdAt: 1 });
```

### 4.6 Contact (Marketing Opted-In)

```javascript
const contactSchema = new mongoose.Schema({
  restaurant:       { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  phone:            { type: String, required: true },
  firstVisit:       { type: Date, default: Date.now },
  lastVisit:        { type: Date, default: Date.now },
  visitCount:       { type: Number, default: 1 },
  tags:             [{ type: String }], // e.g., "dine-in", "weekend"
  isSubscribed:     { type: Boolean, default: true },
  unsubscribedAt:   { type: Date },
}, { timestamps: true });

contactSchema.index({ restaurant: 1, phone: 1 }, { unique: true });
```

### 4.7 Campaign

```javascript
const campaignSchema = new mongoose.Schema({
  restaurant:     { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name:           { type: String, required: true },
  templateName:   { type: String, required: true }, // WhatsApp-approved template name
  templateParams: [{ type: String }],               // dynamic values for template
  targetContacts: { type: Number, default: 0 },
  sentCount:      { type: Number, default: 0 },
  deliveredCount: { type: Number, default: 0 },
  readCount:      { type: Number, default: 0 },
  status:         { type: String, enum: ['draft', 'scheduled', 'sending', 'completed', 'failed'], default: 'draft' },
  scheduledAt:    { type: Date },
  completedAt:    { type: Date },
}, { timestamps: true });
```

---

## 5. API Endpoints

### 5.1 Authentication

| Method | Endpoint              | Description             | Auth     |
| ------ | --------------------- | ----------------------- | -------- |
| POST   | `/api/auth/register`  | Register restaurant owner | Public |
| POST   | `/api/auth/login`     | Login, returns JWT      | Public   |
| POST   | `/api/auth/refresh`   | Refresh access token    | Token    |
| GET    | `/api/auth/me`        | Get current user        | Token    |

### 5.2 Restaurant Management

| Method | Endpoint                    | Description                  | Auth  |
| ------ | --------------------------- | ---------------------------- | ----- |
| POST   | `/api/restaurants`          | Create restaurant profile    | Owner |
| GET    | `/api/restaurants`          | List owner's restaurants     | Owner |
| GET    | `/api/restaurants/:id`      | Get restaurant details       | Owner |
| PATCH  | `/api/restaurants/:id`      | Update restaurant            | Owner |
| PATCH  | `/api/restaurants/:id/whatsapp` | Configure WhatsApp API   | Owner |

### 5.3 Menu Management

| Method | Endpoint                           | Description          | Auth  |
| ------ | ---------------------------------- | -------------------- | ----- |
| POST   | `/api/restaurants/:id/menus`       | Upload menu          | Owner |
| GET    | `/api/restaurants/:id/menus`       | List menus           | Owner |
| PATCH  | `/api/menus/:menuId`               | Update menu          | Owner |
| DELETE | `/api/menus/:menuId`               | Delete menu          | Owner |

### 5.4 QR Code Management

| Method | Endpoint                            | Description              | Auth   |
| ------ | ----------------------------------- | ------------------------ | ------ |
| POST   | `/api/restaurants/:id/qr`           | Generate new QR code     | Owner  |
| GET    | `/api/restaurants/:id/qr`           | List all QR codes        | Owner  |
| GET    | `/api/qr/:shortCode`               | Resolve QR → restaurant  | Public |
| DELETE | `/api/qr/:qrId`                     | Deactivate QR code       | Owner  |

### 5.5 Customer Consent (Public — triggered by QR scan)

| Method | Endpoint                     | Description                                         | Auth   |
| ------ | ---------------------------- | --------------------------------------------------- | ------ |
| GET    | `/c/:shortCode`              | Serve consent page for the restaurant                | Public |
| POST   | `/api/consent`               | Submit phone + consent → triggers menu + schedules review | Public |

### 5.6 Contacts & Campaigns

| Method | Endpoint                              | Description                   | Auth  |
| ------ | ------------------------------------- | ----------------------------- | ----- |
| GET    | `/api/restaurants/:id/contacts`       | List marketing-opted contacts | Owner |
| GET    | `/api/restaurants/:id/contacts/export`| Export contacts as CSV        | Owner |
| POST   | `/api/restaurants/:id/campaigns`      | Create a campaign             | Owner |
| POST   | `/api/campaigns/:id/send`             | Trigger campaign send         | Owner |
| GET    | `/api/restaurants/:id/campaigns`      | List campaigns + stats        | Owner |

### 5.7 Analytics

| Method | Endpoint                             | Description                          | Auth  |
| ------ | ------------------------------------ | ------------------------------------ | ----- |
| GET    | `/api/restaurants/:id/analytics`     | Dashboard stats (scans, reviews, contacts) | Owner |

---

## 6. WhatsApp Integration

### 6.1 Provider: Meta Cloud API (Recommended for MVP)

**Why Meta Cloud API:**

- Free tier: 1,000 service conversations/month (menu delivery = service)
- Direct integration, no middleman
- Template messages required for marketing (pre-approved by Meta)

**Setup Requirements:**

1. Meta Business Account (verified)
2. WhatsApp Business App in Meta Developer Portal
3. A dedicated phone number (not currently on WhatsApp)
4. Approved message templates for: menu delivery, review request, promotional campaigns

### 6.2 Message Templates (Must Be Pre-Approved by Meta)

**Template 1 — Menu Delivery:**

```
Hello {{1}}! 🍽️

Welcome to {{2}}. Here's our menu:
{{3}}

Enjoy your meal!
```

**Template 2 — Review Request:**

```
Hi {{1}}! 👋

Thank you for visiting {{2}} today. We hope you enjoyed your experience!

We'd love to hear your feedback — it takes just a minute:
{{3}}

Your review helps us serve you better. Thank you! ⭐
```

**Template 3 — Promotional (Marketing):**

```
Hi {{1}}! 🎉

{{2}} has something special for you:
{{3}}

Reply STOP to unsubscribe.
```

### 6.3 Message Sending Flow

```javascript
// services/whatsapp.service.js — Core sending logic

const sendWhatsAppTemplate = async (to, templateName, components, phoneNumberId, accessToken) => {
  const response = await axios.post(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      messaging_product: 'whatsapp',
      to: to,
      type: 'template',
      template: {
        name: templateName,
        language: { code: 'en' },
        components: components,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};
```

---

## 7. Job Queue — Review Reminder Scheduling

### 7.1 Bull Queue Setup

```javascript
// queues/review.queue.js

const Queue = require('bull');
const reviewQueue = new Queue('review-reminders', process.env.REDIS_URL);

// Add a delayed job when customer submits consent
const scheduleReviewReminder = async (scanId, delayMinutes = 120) => {
  await reviewQueue.add(
    { scanId },
    { delay: delayMinutes * 60 * 1000 } // delay in ms
  );
};

// Process the job when delay expires
reviewQueue.process(async (job) => {
  const { scanId } = job.data;
  const scan = await Scan.findById(scanId).populate('restaurant');

  if (!scan || scan.reviewSentAt) return; // already sent or scan deleted

  await sendWhatsAppTemplate(
    scan.customerPhone,
    'review_request',
    [/* template params: customer name, restaurant name, review link */],
    scan.restaurant.whatsappConfig.phoneNumberId,
    scan.restaurant.whatsappConfig.accessToken
  );

  scan.reviewSentAt = new Date();
  await scan.save();
});
```

---

## 8. Folder Structure

```
whatsapp-qr-menu/
├── client/                          # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/              # Buttons, inputs, modals
│   │   │   ├── layout/              # Sidebar, navbar, footer
│   │   │   └── dashboard/           # Dashboard-specific components
│   │   ├── pages/
│   │   │   ├── auth/                # Login, Register
│   │   │   ├── consent/             # Customer consent page (public)
│   │   │   ├── dashboard/           # Owner dashboard
│   │   │   ├── menus/               # Menu management
│   │   │   ├── qr/                  # QR code management
│   │   │   ├── contacts/            # Contact list
│   │   │   ├── campaigns/           # Campaign builder
│   │   │   └── analytics/           # Stats overview
│   │   ├── services/                # API call functions (axios)
│   │   ├── context/                 # Auth context, Restaurant context
│   │   ├── hooks/                   # Custom hooks
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Express Backend
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   ├── redis.js                 # Redis connection
│   │   └── whatsapp.js              # WhatsApp API config
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── restaurant.controller.js
│   │   ├── menu.controller.js
│   │   ├── qr.controller.js
│   │   ├── consent.controller.js
│   │   ├── contact.controller.js
│   │   ├── campaign.controller.js
│   │   └── analytics.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js       # JWT verification
│   │   ├── ownership.middleware.js  # Verify restaurant ownership
│   │   ├── rateLimiter.js           # Rate limiting for consent endpoint
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── Menu.js
│   │   ├── QRCode.js
│   │   ├── Scan.js
│   │   ├── Contact.js
│   │   └── Campaign.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── restaurant.routes.js
│   │   ├── menu.routes.js
│   │   ├── qr.routes.js
│   │   ├── consent.routes.js
│   │   ├── contact.routes.js
│   │   ├── campaign.routes.js
│   │   └── analytics.routes.js
│   ├── services/
│   │   ├── whatsapp.service.js      # WhatsApp message sending
│   │   ├── qr.service.js            # QR code generation
│   │   └── upload.service.js        # S3/Cloudinary uploads
│   ├── queues/
│   │   ├── review.queue.js          # Delayed review reminders
│   │   └── campaign.queue.js        # Bulk campaign sending
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── validators.js
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .env.example
├── .gitignore
├── docker-compose.yml               # MongoDB + Redis for local dev
├── README.md
└── mvp.md                           # This document
```

---

## 9. Environment Variables

```env
# Server
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/whatsapp-qr-menu

# Redis (for Bull queues)
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d

# WhatsApp (Meta Cloud API)
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_account_id
WHATSAPP_VERIFY_TOKEN=your_webhook_verify_token

# File Storage (pick one)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_REGION=

# OR Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173
```

---

## 10. Consent Page Flow — Detailed

### 10.1 URL Structure

```
https://yourdomain.com/c/{shortCode}
```

When a customer scans the QR code, they land on this URL. The `shortCode` resolves to a specific restaurant.

### 10.2 Page Elements

1. **Restaurant Logo + Name** — fetched from the restaurant profile
2. **Welcome Text** — "Get our menu on WhatsApp instantly!"
3. **Phone Number Input** — with country code selector (default to restaurant's region)
4. **Checkbox 1 (Required):** "I consent to receive the restaurant menu via WhatsApp"
5. **Checkbox 2 (Optional):** "I'd also like to receive special offers and promotions via WhatsApp"
6. **Privacy Notice:** Brief text explaining data usage + link to privacy policy
7. **Submit Button** — "Send Me the Menu"
8. **Success State** — "Check your WhatsApp! Your menu is on its way."

### 10.3 Consent API Logic (POST /api/consent)

```
1. Validate phone number format
2. Look up restaurant from shortCode
3. Check for duplicate scan (same phone + restaurant within last 30 mins) → skip if duplicate
4. Create Scan record with consent flags
5. If menuConsent = true:
   a. Fetch active menu for restaurant
   b. Send menu template via WhatsApp API
   c. Update scan.menuSentAt
6. If marketingConsent = true:
   a. Upsert Contact record (increment visitCount if existing)
7. Schedule review reminder job (Bull queue, 2-hour delay)
8. Increment QR scanCount
9. Return success response
```

---

## 11. Dashboard Features (MVP Scope)

### 11.1 Dashboard Home

- Total scans (today / this week / all time)
- Total contacts collected
- Review requests sent vs. clicked
- Recent scan activity feed

### 11.2 Menu Management

- Upload menu as PDF or image
- Set active menu (one active at a time for MVP)
- Preview menu

### 11.3 QR Code Management

- Generate QR codes with labels (Table 1, Table 2, Counter, etc.)
- Download QR as PNG (print-ready)
- View scan count per QR code
- Deactivate/reactivate QR codes

### 11.4 Contact List

- Table view: phone, first visit, last visit, visit count, subscribed status
- Export as CSV
- Unsubscribe individual contacts

### 11.5 Campaigns (Basic)

- Select all contacts or filter by tag
- Choose a pre-approved WhatsApp template
- Fill in template variables
- Send immediately or schedule
- View delivery stats (sent, delivered, read)

---

## 12. Security & Compliance

### 12.1 Data Privacy

- **GDPR/PDPA Compliance:** Explicit consent checkboxes, consent timestamp stored, unsubscribe mechanism
- **Data Minimization:** Only store phone number + consent flags — no names, no tracking beyond what's declared
- **Right to Delete:** Owner can delete contacts; customers can text STOP to unsubscribe
- **Consent Records:** Every scan record serves as a timestamped consent audit trail

### 12.2 API Security

- Rate limiting on consent endpoint (prevent QR abuse: max 5 submissions per phone per hour)
- JWT authentication for all owner endpoints
- Input validation with `express-validator` or `joi`
- Helmet.js for HTTP headers
- CORS restricted to frontend domain
- WhatsApp access tokens encrypted at rest in database

### 12.3 WhatsApp Policy Compliance

- Only send messages to users who have opted in
- Marketing messages only to users with separate marketing consent
- Include opt-out instructions in every promotional message
- Use Meta-approved templates only (no freeform marketing messages)

---

## 13. Third-Party Costs (Client Must Know)

| Item                         | Estimated Cost                        |
| ---------------------------- | ------------------------------------- |
| WhatsApp Business API        | ~$0.05–0.08 per marketing message (region-dependent). Service conversations (menu delivery): 1,000 free/month |
| Hosting (VPS)                | $10–25/month (DigitalOcean / Railway) |
| MongoDB Atlas (Free Tier)    | $0 (up to 512MB, enough for MVP)      |
| Redis (managed)              | $0–10/month (Railway free tier or Upstash) |
| Domain + SSL                 | $10–15/year                           |
| Cloudinary (Free Tier)       | $0 (25GB bandwidth, enough for MVP)   |
| **Total MVP Operating Cost** | **~$20–50/month** + WhatsApp message fees |

---

## 14. Development Timeline

| Phase    | Duration | Deliverables                                                   |
| -------- | -------- | -------------------------------------------------------------- |
| Phase 1  | Week 1   | Project setup, MongoDB schemas, auth system, restaurant CRUD   |
| Phase 2  | Week 2   | WhatsApp Business API integration, menu upload, message sending |
| Phase 3  | Week 3   | QR code generation, consent page (React), consent API flow     |
| Phase 4  | Week 4   | Bull queue setup, review reminder scheduling, webhook handling  |
| Phase 5  | Week 5   | Dashboard UI: analytics home, contact list, menu management    |
| Phase 6  | Week 6   | Campaign builder, QR management page, CSV export               |
| Phase 7  | Week 7   | Testing, bug fixes, security hardening, rate limiting          |
| Phase 8  | Week 8   | Deployment, domain setup, client walkthrough, documentation    |

**Total Estimated Timeline: 6–8 weeks**

---

## 15. Deployment Checklist

- [ ] MongoDB Atlas cluster created (or self-hosted)
- [ ] Redis instance provisioned
- [ ] Meta Business Account verified
- [ ] WhatsApp Business phone number registered
- [ ] Message templates submitted and approved by Meta
- [ ] S3 bucket or Cloudinary account configured
- [ ] Domain purchased and DNS configured
- [ ] SSL certificate active
- [ ] Environment variables set on production server
- [ ] CORS configured for production frontend URL
- [ ] Rate limiting enabled on public endpoints
- [ ] Webhook URL registered with Meta for delivery receipts
- [ ] Smoke test: full QR scan → menu delivery → review reminder flow

---

## 16. Post-MVP Roadmap (Phase 2 Ideas)

- Multi-language menu support
- Interactive WhatsApp list menu (instead of PDF)
- AI-powered review response suggestions
- Multi-branch support for restaurant chains
- Advanced analytics (peak hours, popular items, conversion funnels)
- Loyalty program integration
- Mobile app for restaurant owners (React Native)
- Zapier/webhook integrations for CRM sync
- A/B testing for review request timing
- WhatsApp catalog integration

---

## 17. How to Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/your-repo/whatsapp-qr-menu.git
cd whatsapp-qr-menu

# 2. Start MongoDB + Redis (Docker)
docker-compose up -d

# 3. Backend
cd server
cp .env.example .env        # Fill in your values
npm install
npm run dev                  # Starts on port 5000

# 4. Frontend
cd ../client
npm install
npm run dev                  # Starts on port 5173
```

---

*Document prepared for MVP development and client review.*
*Stack: MongoDB · Express.js · React.js · Node.js (MERN)*
