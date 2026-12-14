# Creative Computers — Official Website

**Tagline:** _Master in Training & Placement_  
**Secondary Taglines:** _Global Technology for Innovative Engineers_ • _Unlock Your Power by Learning_ • _Now Learn with Advanced AI Technology_  
**Location:** Mahasatta Chowk, Ichalkaranji, Maharashtra, India  
**Phone / WhatsApp:** +91 93725 55234

---

## Tech Stack

- **Vite + React 18 + TypeScript**
- **Tailwind CSS** (Deep Navy `#0A1A3F` / `#061230`, Royal Blue `#0B5FB5`, Cyan `#29B6FF`, Brand Red `#D8403C`, Gold `#D4A93C`)
- **Three.js + React Three Fiber + Drei** (interactive 3D circuit gear, CAD wireframe, CNC spindle & AI particles)
- **Framer Motion** (animated page transitions, 3D tilt cards, modals, lightbox)
- **GSAP + ScrollTrigger** (4-stage Learning Path scroll storytelling)
- **Lenis** (smooth scrolling with `prefers-reduced-motion` support)
- **React Hook Form + Zod + EmailJS / Node endpoint** (multi-step enquiry form + WhatsApp fallback)

---

## Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables (optional)**

   ```bash
   cp .env.example .env
   ```

   Fill in your EmailJS keys (`VITE_EMAILJS_*`) or run the included local enquiry server (`npm run server`) and set `VITE_ENQUIRY_API_URL=http://localhost:5000/api/enquiry`.

3. **Run development server**

   ```bash
   npm run dev
   ```

4. **Production build & preview**
   ```bash
   npm run build
   npm run preview
   ```

---

## Deploy to Vercel or Netlify

### Vercel

1. Push the repository to GitHub/GitLab.
2. Import project in Vercel (Framework Preset: **Vite**).
3. Build command: `npm run build` | Output directory: `dist`.
4. Add environment variables from `.env.example` in Vercel Project Settings.
5. Add a `vercel.json` SPA rewrite if needed (`{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`).

### Netlify

1. Connect repository in Netlify.
2. Build command: `npm run build` | Publish directory: `dist`.
3. Add a `public/_redirects` file (`/* /index.html 200`) for React Router SPA routes.

---

## How to Customize Content

- **Social Links, Email, Phone, Map & API Endpoints:**  
  Edit [`src/config/siteConfig.ts`](src/config/siteConfig.ts) (`LINKEDIN_URL`, `INSTAGRAM_URL`, `YOUTUBE_URL`, `contact.email`).
- **Courses (all 12 programs):**  
  Edit [`src/data/courses.ts`](src/data/courses.ts).
- **Placement Partners (Major Clients, Mechanical & Civil):**  
  Edit [`src/data/placementPartners.ts`](src/data/placementPartners.ts).
- **Workshops (Upcoming & Past):**  
  Edit [`src/data/workshops.ts`](src/data/workshops.ts).
- **Gallery Images:**  
  Place WebP/JPEG images inside `public/assets/` and add entries in [`src/data/gallery.ts`](src/data/gallery.ts).
- **Stats, Testimonials, Milestones & Faculty:**  
  Replace the clearly marked placeholders in [`src/data/statsAndTestimonials.ts`](src/data/statsAndTestimonials.ts).
- **"Ask Creative AI" FAQ Knowledge Base:**  
  Update responses in [`src/data/aiKnowledgeBase.ts`](src/data/aiKnowledgeBase.ts) or point `VITE_AI_API_ENDPOINT` to a real LLM backend.

---

## Receiving enquiries

Enquiries submitted from [`/enquiry`](src/pages/EnquiryPage.tsx) run in parallel via [`src/services/enquiry.ts`](src/services/enquiry.ts) across all configured online channels (Google Form + EmailJS), with a direct **Send via WhatsApp** option.

### 1. Google Form setup (`VITE_GOOGLE_FORM_URL` + `VITE_GF_*`)

1. Open [Google Forms](https://forms.google.com) and create an enquiry form with fields for **Name**, **Phone**, **Email**, **Course** (dropdown matching the 13 options in `GOOGLE_FORM_COURSE_OPTIONS` in [`src/config/siteConfig.ts`](src/config/siteConfig.ts)), **Qualification**, and **Message**.
2. Link the form to a Google Sheet from the **Responses** tab if you want responses logged automatically into a spreadsheet.
3. Click the three-dots menu (**⋮**) > **Get pre-filled link**, enter dummy values in each field, click **Get link**, and inspect the URL query parameters (`entry.<digits>`) for each field.
4. Change the form URL ending from `/viewform` to `/formResponse` for `VITE_GOOGLE_FORM_URL`, and put the six `entry.<digits>` field IDs into `.env`:
   - `VITE_GOOGLE_FORM_URL=https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse`
   - `VITE_GF_NAME=entry.000000`
   - `VITE_GF_PHONE=entry.000000`
   - `VITE_GF_EMAIL=entry.000000`
   - `VITE_GF_COURSE=entry.000000`
   - `VITE_GF_QUALIFICATION=entry.000000`
   - `VITE_GF_MESSAGE=entry.000000`

### 2. EmailJS setup (`VITE_EMAILJS_*`)

1. Create a free account at [EmailJS](https://www.emailjs.com/) and add an Email Service (Gmail, Outlook, etc.). Copy the **Service ID** to `VITE_EMAILJS_SERVICE_ID`.
2. Create an **Email Template** for owner notifications:
   - Set **Reply To** to `{{reply_to}}` (the visitor's email so you can reply directly).
   - Include all enquiry fields in the template body:
     `{{name}}`, `{{phone}}`, `{{email}}`, `{{course}}`, `{{qualification}}`, `{{message}}`, `{{timestamp}}`.
   - Copy the **Template ID** to `VITE_EMAILJS_TEMPLATE_ID`.
3. Copy your **Public Key** from EmailJS **Account > General** into `VITE_EMAILJS_PUBLIC_KEY`.
4. _(Optional)_ Create a second template for visitor auto-reply (using `{{to_email}}`, `{{name}}`, `{{course}}`) and set `VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID`.

### 3. Adding variables in Vercel or Netlify

Because `.env` is excluded by `.gitignore` and never uploaded to Git:

- **Vercel:** Project **Settings > Environment Variables** — add `VITE_GOOGLE_FORM_URL`, `VITE_GF_NAME`, `VITE_GF_PHONE`, `VITE_GF_EMAIL`, `VITE_GF_COURSE`, `VITE_GF_QUALIFICATION`, `VITE_GF_MESSAGE` (and optionally `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`, `VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID`), then redeploy.
- **Netlify:** **Site configuration > Environment variables** — add the exact same `VITE_*` variables and trigger a new deploy.

### 4. Testing channels & rotating keys

- **Testing each channel:** In development (`npm run dev`), use the dev-only **Send test enquiry** button at the bottom of `/enquiry` to verify Google Form / EmailJS delivery and inspect console warnings for env format or course option mismatches. Test **Send via WhatsApp** after filling only Name & Phone to confirm the prefilled `https://wa.me/919372555234` message opens cleanly.
- **Rotating keys:** If keys are exposed or changed, create a new EmailJS Public Key or replace the Google Form URL / entry IDs in `.env` locally and in your hosting dashboard (Vercel/Netlify), then trigger a redeploy.

---

## Updating contact emails

All department contact emails are managed centrally in `CONTACT_EMAILS` inside [`src/config/siteConfig.ts`](src/config/siteConfig.ts).

1. Open [`src/config/siteConfig.ts`](src/config/siteConfig.ts) and replace each `address` in `CONTACT_EMAILS` (`info`, `admissions`, `courses`, `support`, `careers`, `admin`) with the real institute mailbox once created.
2. Set `isPlaceholder: false` on each updated department entry.
3. To hide every email address across Contact Us, Footer, Enquiry, FAQ chatbot, and structured JSON-LD data, set `SHOW_EMAILS = false`.
4. Rebuild (`npm run build`) and redeploy so the updated addresses take effect.

---

## Design: fixed theme

The site uses a single fixed navy-and-light design system defined in [`src/styles/index.css`](src/styles/index.css):

- **Dark bands** (`.surface-dark`: Navbar, Heroes, Quote Banners, Learning Path, Final CTA Banner, Footer): `#061230` to `#0A1A3F` navy surfaces, `#FFFFFF` headings, `#DCE6F7` body text, `#B8C4DB` secondary text, `#29B6FF` cyan accents.
- **Light content sections** (`.surface-light`: Stats, Courses grid & table, Why Choose Us, About sections, Gallery, Workshops, Contact cards, Enquiry form): `#F4F8FF` / `#FFFFFF` backgrounds, `#0A1A3F` navy headings, `#334766` body text, `#0B5FB5` royal blue links, and `#D8403C` brand red reserved for primary CTA buttons and subtle highlights.
