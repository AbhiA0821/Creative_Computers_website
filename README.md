# Creative Computers — Official Website

**Tagline:** *Master in Training & Placement*  
**Secondary Taglines:** *Global Technology for Innovative Engineers* • *Unlock Your Power by Learning* • *Now Learn with Advanced AI Technology*  
**Location:** Mahasatta Chowk, Near Shantinath Jain Mandir, Ichalkaranji, Maharashtra, India  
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
- **Workshops (Upcoming & Past):**  
  Edit [`src/data/workshops.ts`](src/data/workshops.ts).
- **Gallery Images:**  
  Place WebP/JPEG images inside `public/assets/` and add entries in [`src/data/gallery.ts`](src/data/gallery.ts).
- **Stats, Testimonials, Milestones & Faculty:**  
  Replace the clearly marked placeholders in [`src/data/statsAndTestimonials.ts`](src/data/statsAndTestimonials.ts).
- **"Ask Creative AI" FAQ Knowledge Base:**  
  Update responses in [`src/data/aiKnowledgeBase.ts`](src/data/aiKnowledgeBase.ts) or point `VITE_AI_API_ENDPOINT` to a real LLM backend.
