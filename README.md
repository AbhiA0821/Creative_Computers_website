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
- **Alumni Profiles:**  
  Edit [`src/data/alumni.ts`](src/data/alumni.ts) (see [Adding an alumnus](#adding-an-alumnus) below).
- **Workshops (Upcoming & Past):**  
  Edit [`src/data/workshops.ts`](src/data/workshops.ts).
- **Gallery Images:**  
  Place WebP/JPEG images inside `public/assets/` and add entries in [`src/data/gallery.ts`](src/data/gallery.ts).
- **Stats, Testimonials, Milestones & Faculty:**  
  Replace the clearly marked placeholders in [`src/data/statsAndTestimonials.ts`](src/data/statsAndTestimonials.ts).
- **"Ask Creative AI" FAQ Knowledge Base:**  
  Update responses in [`src/data/aiKnowledgeBase.ts`](src/data/aiKnowledgeBase.ts) or point `VITE_AI_API_ENDPOINT` to a real LLM backend.

---

## Adding an alumnus

1. **Confirm permission first:** Only add people who gave permission. Set `consent: true` (entries without `consent: true` are never displayed).
2. **Prepare the photo (optional):**
   - Place the portrait image inside `/public/assets/alumni/` using a lowercase-hyphen filename, for example `firstname-lastname.jpg` (about `600x750`, under `150 KB`).
   - If no photo is provided or a file is missing, the site automatically shows a monogram circle with the alumnus's initials (and logs a dev warning if a configured filename is missing).
3. **Add the entry in [`src/data/alumni.ts`](src/data/alumni.ts):**
   - Uncomment the template inside `ALUMNI` and fill in `id`, `name`, `course` (must match an exact course name in [`src/data/courses.ts`](src/data/courses.ts)), `batchYear`, and `consent: true`.
   - Optional fields: `currentRole`, `company`, `place`, `photo` (filename such as `'firstname-lastname.jpg'`), `quote`, `linkedin`, and `needsReview`.
4. **Verify locally:**
   - Run `npm run dev` and open `/alumni` to check the page and console for any duplicate ID, missing photo, or unknown course warnings.
   - To preview the layout with 6 clearly labelled sample cards while `ALUMNI` is empty, visit `/alumni?demo=1` in development (`?demo=1` is excluded from the production build).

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

---

## Protected Online Tests & Staff-Evaluated Speaking System

> **Important Repository Security Notice:**  
> Keep this repository **private** on GitHub because [`question-bank/creative-aptitude-test.tsv`](question-bank/creative-aptitude-test.tsv) contains question keys and explanations. It is intentionally excluded from `/public` and never bundled into `dist/`.

### Creating a Protected Test

1. Open `/admin/tests` (hidden from Navbar, Footer, and `sitemap.xml`, marked `noindex`).
2. Sign in using your **Script Property** `ADMIN_KEY` passcode (held only in memory for 15 minutes of activity).
3. Click **Create Assessment** (or edit an existing test):
   - Set **Test ID**, **Title**, **Duration**, **Show answers after submit** toggle, and optional **Written Sections** (with optional per-section minutes).
   - Add questions manually (single choice or `multi` exact-set choice with 2–6 options) **or** click **Paste from Spreadsheet (TSV)** to import tab-separated rows in the format:  
     `section | question | optionA | optionB | optionC | optionD | correctLetters | marks | explanation`  
     For multi-answer questions, separate letters with commas (e.g. `A,D`). Use `\n` inside questions for multi-line code blocks.
   - Set Status from `Draft` to `Live` so students can open `/test/<test-id>` (or `/online-tests`).
   - Use **Allow Retake** on any test card to permit a specific 10-digit student phone number to take a second attempt.

### Speaking Section and Staff Evaluation

- Each protected assessment can include a final **Communication (Speaking) Assessment** section with **at most 2 tasks** (Task 1: topic prompt; Task 2: read-aloud prompt — replace `[Passage to be provided by the administrator]` before setting Live).
- Student voice clips are compressed in the browser (`~32 kbps`, max 3 MB), queued in IndexedDB on transient network drops, and uploaded to a **private, owner-only Google Drive folder** managed by the Apps Script backend. No external AI, Gemini, or speech-to-text API is ever called.
- Staff listen at `1x` or `1.5x` speed inside `/admin/tests > Speaking Reviews`, score all 6 criteria (Fluency, Pronunciation, Grammar, Vocabulary, Confidence, Relevance) on a 1–5 scale, and save feedback.
- Students check their updated status and speaking scores at `/my-report` using their registered mobile number + 6-digit report code (server-limited to 5 lookups per phone per hour).

### Google Apps Script Backend Setup (`VITE_TEST_API_URL`)

1. Create a new Google Sheet with tabs:  
   `Tests`, `Questions`, `AnswerKey`, `Results`, `Violations`, `Recordings`, `SpeakingReviews` (plus optional `Retakes` and `Sessions` created automatically below).
2. Open **Extensions > Apps Script**, paste the complete script from [`apps-script/Code.gs.txt`](apps-script/Code.gs.txt) (also included below), and replace no secrets in code:
3. Go to **Project Settings > Script Properties** and add **only one property**:
   - Property name: `ADMIN_KEY`
   - Value: your chosen strong administrator passcode
4. Click **Deploy > New deployment > Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Put the deployed Web App URL into your local `.env` (and Vercel/Netlify environment variables) as:  
   `VITE_TEST_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec`
6. **Daily Retention Cleanup Trigger:** In Apps Script > **Triggers** (clock icon), click **Add Trigger**:
   - Function: `cleanupExpiredRecordings`
   - Event source: Time-driven
   - Type: Day timer (e.g. Midnight to 1 AM)  
     This automatically deletes Drive audio files older than `retentionDays` (default `90`) and marks their `Recordings` rows `Deleted`.

<details>
<summary>Complete Google Apps Script (<code>Code.gs</code>) — click to expand</summary>

```javascript
/**
 * Creative Computers Proctored Test & Speaking Review Backend
 * Script Properties required: ADMIN_KEY only.
 */
const MAX_COMMUNICATION_TASKS = 2;
const DEFAULT_RETENTION_DAYS = 90;
const DRIVE_FOLDER_NAME = "CreativeComputers_Private_Speaking_Clips";

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheet(name, headers) {
  const ss = getSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) sh.appendRow(headers);
  } else if (sh.getLastRow() === 0 && headers && headers.length) {
    sh.appendRow(headers);
  }
  return sh;
}

function sanitizeText(val, maxLen) {
  const s = String(val || "")
    .replace(/<[^>]*>/g, "")
    .trim();
  const safe = /^[=+\-@]/.test(s) ? "'" + s : s;
  return maxLen && safe.length > maxLen ? safe.slice(0, maxLen) : safe;
}

function checkAdminKey(providedKey) {
  const expected =
    PropertiesService.getScriptProperties().getProperty("ADMIN_KEY") || "";
  if (!expected || String(providedKey || "") !== expected) {
    const logSh = ensureSheet("Violations", [
      "timestamp",
      "attemptId",
      "type",
      "reason",
    ]);
    logSh.appendRow([
      new Date().toISOString(),
      "ADMIN_AUTH",
      "failed_admin_login",
      "Invalid adminKey",
    ]);
    return false;
  }
  return true;
}

function getPrivateFolder() {
  const iter = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  const folder = iter.hasNext()
    ? iter.next()
    : DriveApp.createFolder(DRIVE_FOLDER_NAME);
  folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  return folder;
}

function getTestRowMap() {
  const sh = ensureSheet("Tests", [
    "testId",
    "payloadJson",
    "status",
    "updatedAt",
  ]);
  const rows = sh.getDataRange().getValues();
  const map = {};
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0]) {
      const parsed = JSON.parse(rows[i][1] || "{}");
      parsed.status = rows[i][2] || parsed.status || "Draft";
      parsed.updatedAt = rows[i][3] || parsed.updatedAt || "";
      map[rows[i][0]] = { rowIndex: i + 1, test: parsed };
    }
  }
  return map;
}

function getAnswerKeyMap(testId) {
  const sh = ensureSheet("AnswerKey", [
    "testId",
    "questionId",
    "correctLetters",
    "marks",
    "explanation",
  ]);
  const rows = sh.getDataRange().getValues();
  const map = {};
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === String(testId).trim()) {
      map[rows[i][1]] = {
        rowIndex: i + 1,
        correctLetters: String(rows[i][2] || "")
          .split(",")
          .map(function (s) {
            return s.trim().toUpperCase();
          })
          .filter(Boolean),
        marks: Number(rows[i][3] || 1),
        explanation: String(rows[i][4] || ""),
      };
    }
  }
  return map;
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "";
  if (action === "test") {
    const testId = (e.parameter.id || "").trim();
    const tests = getTestRowMap();
    const entry = tests[testId];
    if (!entry) return jsonOut({ ok: false, error: "Test not found." });
    if (entry.test.status !== "Live")
      return jsonOut({ ok: false, error: "Test is not currently Live." });

    const studentTest = JSON.parse(JSON.stringify(entry.test));
    delete studentTest.status;
    delete studentTest.updatedAt;
    studentTest.questions = (studentTest.questions || []).map(function (q) {
      return {
        id: q.id,
        section: q.section,
        text: q.text,
        type: q.type,
        selectCount: q.selectCount,
        options: q.options,
        marks: q.marks,
      };
    });
    return jsonOut({ ok: true, test: studentTest });
  }
  return jsonOut({ ok: false, error: "Unsupported GET action." });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = body.action || "";

    if (action === "start") {
      const testId = sanitizeText(body.testId, 80);
      const name = sanitizeText(body.name, 120);
      const phone = String(body.phone || "").trim();
      if (!name || !/^[6-9]\d{9}$/.test(phone)) {
        return jsonOut({
          ok: false,
          error: "Valid name and 10-digit Indian phone number are required.",
        });
      }

      const tests = getTestRowMap();
      const entry = tests[testId];
      if (!entry || entry.test.status !== "Live") {
        return jsonOut({ ok: false, error: "Test is not active." });
      }

      const retakesSh = ensureSheet("Retakes", [
        "testId",
        "phone",
        "grantedAt",
      ]);
      const retakeRows = retakesSh.getDataRange().getValues();
      let retakeRowIdx = -1;
      for (let i = 1; i < retakeRows.length; i++) {
        if (retakeRows[i][0] === testId && String(retakeRows[i][1]) === phone) {
          retakeRowIdx = i + 1;
          break;
        }
      }

      const resultsSh = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ]);
      const resRows = resultsSh.getDataRange().getValues();
      let existingAttempt = false;
      for (let i = 1; i < resRows.length; i++) {
        if (resRows[i][2] === testId && String(resRows[i][4]) === phone) {
          existingAttempt = true;
          break;
        }
      }
      if (existingAttempt && retakeRowIdx < 0) {
        return jsonOut({
          ok: false,
          error: "An attempt already exists for this phone number.",
        });
      }
      if (retakeRowIdx > 0) retakesSh.deleteRow(retakeRowIdx);

      const sessionsSh = ensureSheet("Sessions", [
        "startToken",
        "attemptId",
        "testId",
        "name",
        "phone",
        "startedAtMs",
        "durationMinutes",
        "used",
        "orderJson",
        "optionMapJson",
      ]);
      const attemptId =
        "att-" + Date.now() + "-" + Math.floor(Math.random() * 9000 + 1000);
      const startToken = Utilities.getUuid();
      const startedAtMs = Date.now();
      const displayKeys = ["A", "B", "C", "D", "E", "F"];

      const test = entry.test;
      const optionKeyMap = {};
      const shuffledQs = [];
      const secNames = (test.sections || []).map(function (s) {
        return s.name;
      });

      secNames.forEach(function (secName) {
        const qs = shuffleArr(
          (test.questions || []).filter(function (q) {
            return q.section === secName;
          }),
        );
        qs.forEach(function (q) {
          const sOpts = shuffleArr(q.options || []);
          const mapQ = {};
          const mappedOpts = sOpts.map(function (o, idx) {
            const dk = displayKeys[idx];
            mapQ[dk] = o.key;
            return { key: dk, label: o.label };
          });
          optionKeyMap[q.id] = mapQ;
          shuffledQs.push({
            id: q.id,
            section: q.section,
            text: q.text,
            type: q.type,
            selectCount: q.selectCount,
            options: mappedOpts,
            marks: q.marks,
          });
        });
      });

      sessionsSh.appendRow([
        startToken,
        attemptId,
        testId,
        name,
        phone,
        startedAtMs,
        test.durationMinutes,
        "false",
        JSON.stringify(
          shuffledQs.map(function (q) {
            return q.id;
          }),
        ),
        JSON.stringify(optionKeyMap),
      ]);

      const studentTest = JSON.parse(JSON.stringify(test));
      studentTest.questions = shuffledQs;
      delete studentTest.status;
      if (
        studentTest.communication &&
        Array.isArray(studentTest.communication.tasks)
      ) {
        studentTest.communication.tasks = studentTest.communication.tasks.map(
          function (t) {
            let chosenPrompt = t.prompt;
            if (
              t.type === "topic" &&
              Array.isArray(t.randomTopics) &&
              t.randomTopics.length > 0
            ) {
              const cleanPool = t.randomTopics
                .map(function (s) {
                  return String(s || "").trim();
                })
                .filter(Boolean);
              if (cleanPool.length > 0) {
                chosenPrompt =
                  cleanPool[Math.floor(Math.random() * cleanPool.length)];
              }
            }
            return {
              taskNumber: t.taskNumber,
              type: t.type,
              prompt: chosenPrompt,
              prepSeconds: t.prepSeconds,
              maxRecordSeconds: t.maxRecordSeconds,
            };
          },
        );
      }

      return jsonOut({
        ok: true,
        attemptId: attemptId,
        startToken: startToken,
        startedAt: new Date(startedAtMs).toISOString(),
        test: studentTest,
      });
    }

    if (action === "uploadRecording") {
      const attemptId = sanitizeText(body.attemptId, 100);
      const startToken = String(body.startToken || "").trim();
      const taskNum = Number(body.taskNumber);
      if (!attemptId || !startToken) {
        return jsonOut({
          ok: false,
          error: "attemptId and startToken are required.",
        });
      }
      if (!Number.isInteger(taskNum) || (taskNum !== 1 && taskNum !== 2)) {
        return jsonOut({
          ok: false,
          error: "Invalid task number (must be 1 or 2).",
        });
      }

      const sessionsSh = ensureSheet("Sessions", [
        "startToken",
        "attemptId",
        "testId",
        "name",
        "phone",
        "startedAtMs",
        "durationMinutes",
        "used",
        "orderJson",
        "optionMapJson",
      ]);
      const sRows = sessionsSh.getDataRange().getValues();
      let validSession = false;
      for (let i = 1; i < sRows.length; i++) {
        if (
          String(sRows[i][0]).trim() === startToken &&
          String(sRows[i][1]).trim() === attemptId &&
          String(sRows[i][7]) !== "true"
        ) {
          validSession = true;
          break;
        }
      }
      if (!validSession) {
        return jsonOut({
          ok: false,
          error: "Invalid or expired session token.",
        });
      }

      const recSh = ensureSheet("Recordings", [
        "fileId",
        "attemptId",
        "taskNumber",
        "mimeType",
        "durationSeconds",
        "createdAt",
        "retentionDays",
        "status",
        "prompt",
        "taskType",
      ]);
      const rRows = recSh.getDataRange().getValues();
      for (let i = 1; i < rRows.length; i++) {
        if (
          String(rRows[i][1]).trim() === attemptId &&
          Number(rRows[i][2]) === taskNum &&
          rRows[i][7] !== "Deleted"
        ) {
          return jsonOut({
            ok: false,
            error: "Recording already uploaded for this task.",
          });
        }
      }

      const base64 = String(body.base64 || "");
      if (!base64) {
        return jsonOut({ ok: false, error: "Recording audio data is required." });
      }
      if (Math.floor((base64.length * 3) / 4) > 3 * 1024 * 1024) {
        return jsonOut({ ok: false, error: "Clip exceeds 3 MB." });
      }
      const folder = getPrivateFolder();
      const mimeType = String(body.mimeType || "audio/webm");
      const ext = mimeType.indexOf("mp4") >= 0 ? "m4a" : "webm";
      const bytes = Utilities.base64Decode(base64);
      const fileName =
        attemptId + "_task" + taskNum + "_" + Date.now() + "." + ext;
      const blob = Utilities.newBlob(bytes, mimeType, fileName);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);

      const promptText = sanitizeText(body.prompt || "", 500);
      const tType =
        body.taskType === "readAloud"
          ? "readAloud"
          : body.taskType === "topic"
            ? "topic"
            : "";
      recSh.appendRow([
        file.getId(),
        attemptId,
        taskNum,
        mimeType,
        Number(body.durationSeconds || 0),
        new Date().toISOString(),
        DEFAULT_RETENTION_DAYS,
        "Stored",
        promptText,
        tType,
      ]);
      return jsonOut({ ok: true, taskNumber: taskNum, fileId: file.getId() });
    }

    if (action === "submit") {
      const sessionsSh = ensureSheet("Sessions", [
        "startToken",
        "attemptId",
        "testId",
        "name",
        "phone",
        "startedAtMs",
        "durationMinutes",
        "used",
        "orderJson",
        "optionMapJson",
      ]);
      const sRows = sessionsSh.getDataRange().getValues();
      let sRowIdx = -1;
      let sData = null;
      for (let i = 1; i < sRows.length; i++) {
        if (sRows[i][0] === body.startToken) {
          sRowIdx = i + 1;
          sData = sRows[i];
          break;
        }
      }
      if (!sData || sData[1] !== body.attemptId)
        return jsonOut({ ok: false, error: "Invalid start token." });
      if (String(sData[7]) === "true")
        return jsonOut({ ok: false, error: "Already submitted." });

      const elapsedMs = Date.now() - Number(sData[5]);
      const allowedMs = (Number(sData[6]) * 60 + 60) * 1000;
      if (elapsedMs > allowedMs && !body.autoSubmitted) {
        return jsonOut({ ok: false, error: "Submission window expired." });
      }
      sessionsSh.getRange(sRowIdx, 8).setValue("true");

      const test = getTestRowMap()[sData[2]].test;
      const keyMap = getAnswerKeyMap(sData[2]);
      const qOrder = JSON.parse(sData[8] || "[]");
      const optMap = JSON.parse(sData[9] || "{}");
      const answers = body.answers || {};
      const timePerQ = body.timePerQuestion || {};
      const violations = body.violations || [];

      let score = 0,
        maxScore = 0,
        correctCount = 0,
        wrongCount = 0,
        unansweredCount = 0;
      const secStats = {};
      const qRows = [];

      qOrder.forEach(function (qId, idx) {
        const q = (test.questions || []).find(function (item) {
          return item.id === qId;
        });
        const key = keyMap[qId];
        if (!q || !key) return;
        maxScore += key.marks;
        const mapQ = optMap[qId] || {};
        const selOrig = (answers[qId] || [])
          .map(function (dk) {
            return mapQ[dk] || dk;
          })
          .filter(Boolean)
          .sort();
        const expOrig = key.correctLetters.slice().sort();
        const skipped = selOrig.length === 0;
        const correct =
          !skipped &&
          selOrig.length === expOrig.length &&
          selOrig.every(function (v, i) {
            return v === expOrig[i];
          });
        const got = correct ? key.marks : 0;
        score += got;
        if (skipped) unansweredCount++;
        else if (correct) correctCount++;
        else wrongCount++;
        const sec = q.section;
        if (!secStats[sec])
          secStats[sec] = {
            score: 0,
            max: 0,
            correct: 0,
            wrong: 0,
            unans: 0,
            times: [],
          };
        secStats[sec].score += got;
        secStats[sec].max += key.marks;
        if (skipped) secStats[sec].unans++;
        else if (correct) secStats[sec].correct++;
        else secStats[sec].wrong++;
        secStats[sec].times.push(Number(timePerQ[qId] || 0));

        const lblMap = {};
        (q.options || []).forEach(function (o) {
          lblMap[o.key] = o.label;
        });
        qRows.push({
          questionNumber: idx + 1,
          questionId: qId,
          section: sec,
          questionText: q.text,
          type: q.type,
          studentAnswerLabels: selOrig.map(function (k) {
            return lblMap[k] || k;
          }),
          correctAnswerLabels: test.showAnswers
            ? expOrig.map(function (k) {
                return lblMap[k] || k;
              })
            : undefined,
          explanation: test.showAnswers ? key.explanation : undefined,
          marksObtained: got,
          maxMarks: key.marks,
          timeSpentSeconds: Number(timePerQ[qId] || 0),
          status: skipped ? "Skipped" : correct ? "Correct" : "Wrong",
        });
      });

      const reportCode = String(Math.floor(100000 + Math.random() * 900000));
      const report = {
        attemptId: sData[1],
        reportCode: reportCode,
        testId: sData[2],
        testTitle: test.title,
        studentName: sData[3],
        phone: sData[4],
        submittedAt: new Date().toISOString(),
        totalTimeSeconds: Math.round(elapsedMs / 1000),
        allowedTimeSeconds: test.durationMinutes * 60,
        statusText: body.autoSubmitted
          ? "Auto-submitted: " + (body.autoSubmitReason || "Limit reached")
          : "Submitted normally",
        autoSubmitted: Boolean(body.autoSubmitted),
        score: score,
        maxScore: maxScore,
        percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
        correctCount: correctCount,
        wrongCount: wrongCount,
        unansweredCount: unansweredCount,
        attemptedAccuracy:
          correctCount + wrongCount > 0
            ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
            : 0,
        showAnswers: Boolean(test.showAnswers),
        sectionBreakdown: Object.keys(secStats).map(function (sec) {
          const st = secStats[sec];
          const avgT = st.times.length
            ? Number(
                (
                  st.times.reduce(function (a, b) {
                    return a + b;
                  }, 0) / st.times.length
                ).toFixed(1),
              )
            : 0;
          return {
            section: sec,
            score: st.score,
            maxScore: st.max,
            percentage: st.max ? Math.round((st.score / st.max) * 100) : 0,
            correct: st.correct,
            wrong: st.wrong,
            unanswered: st.unans,
            averageTimeSeconds: avgT,
          };
        }),
        questionBreakdown: qRows,
        warningsCount: violations.length,
        violations: violations,
        speaking: { status: "Pending", tasks: [] },
      };

      const resSh = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ]);
      resSh.appendRow([
        report.attemptId,
        reportCode,
        report.testId,
        report.studentName,
        report.phone,
        score,
        maxScore,
        report.percentage,
        report.autoSubmitted,
        report.submittedAt,
        JSON.stringify(report),
      ]);

      const violSh = ensureSheet("Violations", [
        "timestamp",
        "attemptId",
        "type",
        "reason",
      ]);
      violations.forEach(function (v) {
        violSh.appendRow([
          v.timestamp,
          report.attemptId,
          sanitizeText(v.type, 50),
          sanitizeText(v.reason, 200),
        ]);
      });

      return jsonOut({ ok: true, report: report });
    }

    if (action === "lookupReport") {
      const phone = String(body.phone || "").trim();
      const code = String(body.reportCode || "").trim();
      if (!phone || !code) {
        return jsonOut({
          ok: false,
          error: "Phone number and 6-digit report code are required.",
        });
      }
      const cache = CacheService.getScriptCache();
      const cKey = "lookup_" + phone;
      const count = Number(cache.get(cKey) || "0");
      if (count >= 5)
        return jsonOut({
          ok: false,
          error: "Rate limit reached (5 lookups per hour).",
        });
      cache.put(cKey, String(count + 1), 3600);

      const resSh = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ]);
      const rows = resSh.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (
          String(rows[i][4]).trim() === phone &&
          String(rows[i][1]).trim() === code
        ) {
          return jsonOut({ ok: true, report: JSON.parse(rows[i][10]) });
        }
      }
      return jsonOut({ ok: false, error: "Report not found." });
    }

    // Admin routes require ADMIN_KEY match
    if (!checkAdminKey(body.adminKey)) {
      return jsonOut({ ok: false, error: "Unauthorized" });
    }

    if (action === "listTests") {
      const map = getTestRowMap();
      const resRows = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ])
        .getDataRange()
        .getValues();
      const list = Object.keys(map).map(function (k) {
        const test = JSON.parse(JSON.stringify(map[k].test));
        const keyMap = getAnswerKeyMap(test.id);
        test.questions = (test.questions || []).map(function (q) {
          const ak = keyMap[q.id] || { correctLetters: [], explanation: "" };
          q.correctLetters = ak.correctLetters;
          q.explanation = ak.explanation;
          return q;
        });
        let count = 0;
        for (let i = 1; i < resRows.length; i++) {
          if (resRows[i][2] === test.id) count++;
        }
        test.resultCount = count;
        return test;
      });
      return jsonOut({ ok: true, tests: list });
    }
    if (action === "getTest") {
      const entry = getTestRowMap()[body.testId];
      if (!entry) return jsonOut({ ok: false, error: "Not found" });
      const test = JSON.parse(JSON.stringify(entry.test));
      const keyMap = getAnswerKeyMap(test.id);
      test.questions = (test.questions || []).map(function (q) {
        const ak = keyMap[q.id] || { correctLetters: [], explanation: "" };
        q.correctLetters = ak.correctLetters;
        q.explanation = ak.explanation;
        return q;
      });
      return jsonOut({ ok: true, test: test });
    }
    if (action === "saveTest") {
      const incoming = body.test || {};
      const testIdTrimmed = sanitizeText(incoming.id, 80);
      if (!testIdTrimmed || !incoming.title) {
        return jsonOut({ ok: false, error: "Test ID and title are required." });
      }
      incoming.id = testIdTrimmed;
      if (
        incoming.communication &&
        incoming.communication.tasks &&
        incoming.communication.tasks.length > MAX_COMMUNICATION_TASKS
      ) {
        return jsonOut({
          ok: false,
          error: "Max 2 communication tasks allowed.",
        });
      }
      const testsSh = ensureSheet("Tests", [
        "testId",
        "payloadJson",
        "status",
        "updatedAt",
      ]);
      const keySh = ensureSheet("AnswerKey", [
        "testId",
        "questionId",
        "correctLetters",
        "marks",
        "explanation",
      ]);

      // Remove all existing AnswerKey rows for this testId so edits never leave stale keys
      const keyRows = keySh.getDataRange().getValues();
      for (let i = keyRows.length - 1; i >= 1; i--) {
        if (String(keyRows[i][0]).trim() === testIdTrimmed) {
          keySh.deleteRow(i + 1);
        }
      }

      const existing = getTestRowMap()[testIdTrimmed];
      const nowIso = new Date().toISOString();
      const publicCopy = JSON.parse(JSON.stringify(incoming));
      publicCopy.questions = (incoming.questions || []).map(function (q) {
        keySh.appendRow([
          testIdTrimmed,
          q.id,
          (q.correctLetters || []).join(","),
          q.marks,
          sanitizeText(q.explanation || "", 500),
        ]);
        return {
          id: q.id,
          section: sanitizeText(q.section, 100),
          text: sanitizeText(q.text, 2000),
          type: q.type,
          selectCount: q.selectCount,
          options: q.options,
          marks: q.marks,
        };
      });
      if (existing) {
        testsSh
          .getRange(existing.rowIndex, 2, 1, 3)
          .setValues([
            [JSON.stringify(publicCopy), incoming.status || "Draft", nowIso],
          ]);
      } else {
        testsSh.appendRow([
          incoming.id,
          JSON.stringify(publicCopy),
          incoming.status || "Draft",
          nowIso,
        ]);
      }
      return jsonOut({ ok: true, test: incoming });
    }
    if (action === "setStatus") {
      const existing = getTestRowMap()[body.testId];
      if (!existing) return jsonOut({ ok: false, error: "Not found" });
      ensureSheet("Tests").getRange(existing.rowIndex, 3).setValue(body.status);
      return jsonOut({ ok: true });
    }
    if (action === "deleteTest") {
      const existing = getTestRowMap()[body.testId];
      if (existing) ensureSheet("Tests").deleteRow(existing.rowIndex);
      const keySh = ensureSheet("AnswerKey", [
        "testId",
        "questionId",
        "correctLetters",
        "marks",
        "explanation",
      ]);
      const keyRows = keySh.getDataRange().getValues();
      for (let i = keyRows.length - 1; i >= 1; i--) {
        if (String(keyRows[i][0]) === String(body.testId)) {
          keySh.deleteRow(i + 1);
        }
      }
      return jsonOut({ ok: true });
    }
    if (action === "allowRetake") {
      ensureSheet("Retakes", ["testId", "phone", "grantedAt"]).appendRow([
        body.testId,
        body.phone,
        new Date().toISOString(),
      ]);
      return jsonOut({ ok: true });
    }
    if (action === "listResults") {
      const filterTestId = String(body.testId || "").trim();
      const resSh = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ]);
      const rows = resSh.getDataRange().getValues();
      const allReports = [];
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][10]) {
          try {
            allReports.push(JSON.parse(rows[i][10]));
          } catch (err) {}
        }
      }
      const filtered = allReports.filter(function (r) {
        return !filterTestId || r.testId === filterTestId;
      });
      const summaries = filtered
        .map(function (r) {
          return {
            attemptId: r.attemptId,
            reportCode: r.reportCode,
            testId: r.testId,
            testTitle: r.testTitle,
            studentName: r.studentName,
            phone: r.phone,
            submittedAt: r.submittedAt,
            score: r.score,
            maxScore: r.maxScore,
            percentage: r.percentage,
            autoSubmitted: Boolean(r.autoSubmitted),
            autoSubmitReason: r.autoSubmitReason || "",
            warningsCount: Number(r.warningsCount || 0),
            speakingStatus: (r.speaking && r.speaking.status) || "Pending",
            speakingScore: r.speaking && r.speaking.overallScore,
          };
        })
        .sort(function (a, b) {
          return String(b.submittedAt).localeCompare(String(a.submittedAt));
        });

      const testIds = {};
      allReports.forEach(function (r) {
        testIds[r.testId] = true;
      });
      const batchSummaries = {};
      Object.keys(testIds).forEach(function (tid) {
        batchSummaries[tid] = computeBatchSummaryServer(tid, allReports);
      });
      return jsonOut({
        ok: true,
        results: summaries,
        batchSummaries: batchSummaries,
      });
    }
    if (action === "getResult") {
      const targetId = String(body.attemptId || "").trim();
      const resSh = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ]);
      const rows = resSh.getDataRange().getValues();
      const allReports = [];
      let foundReport = null;
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][10]) {
          try {
            const parsed = JSON.parse(rows[i][10]);
            allReports.push(parsed);
            if (String(rows[i][0]) === targetId) foundReport = parsed;
          } catch (err) {}
        }
      }
      if (!foundReport)
        return jsonOut({ ok: false, error: "Attempt not found." });

      // Always hydrate correct answer labels & explanations for admin view
      const entry = getTestRowMap()[foundReport.testId];
      const keyMap = getAnswerKeyMap(foundReport.testId);
      const qById = {};
      if (entry && entry.test && entry.test.questions) {
        entry.test.questions.forEach(function (q) {
          qById[q.id] = q;
        });
      }
      foundReport.showAnswers = true;
      foundReport.questionBreakdown = (foundReport.questionBreakdown || []).map(
        function (row) {
          const key = keyMap[row.questionId];
          const q = qById[row.questionId];
          if (key && q) {
            const lblMap = {};
            (q.options || []).forEach(function (o) {
              lblMap[o.key] = o.label;
            });
            row.correctAnswerLabels = key.correctLetters.map(function (k) {
              return lblMap[k] || k;
            });
            row.explanation = key.explanation || row.explanation;
          }
          return row;
        },
      );

      const sameTest = allReports
        .filter(function (r) {
          return r.testId === foundReport.testId;
        })
        .sort(function (a, b) {
          return b.score - a.score;
        });
      if (sameTest.length >= 10) {
        let rankIdx = 0;
        let belowOrEqual = 0;
        for (let i = 0; i < sameTest.length; i++) {
          if (sameTest[i].attemptId === foundReport.attemptId) rankIdx = i + 1;
          if (sameTest[i].score <= foundReport.score) belowOrEqual++;
        }
        foundReport.rank = rankIdx;
        foundReport.percentile = Math.round(
          (belowOrEqual / sameTest.length) * 100,
        );
      }
      foundReport.totalAttemptsForTest = sameTest.length;

      return jsonOut({
        ok: true,
        report: foundReport,
        batchSummary: computeBatchSummaryServer(foundReport.testId, allReports),
      });
    }
    if (action === "listSpeakingAttempts") {
      const testMap = getTestRowMap();
      const resRows = ensureSheet("Results", [
        "attemptId",
        "reportCode",
        "testId",
        "studentName",
        "phone",
        "score",
        "maxScore",
        "percentage",
        "autoSubmitted",
        "submittedAt",
        "reportJson",
      ])
        .getDataRange()
        .getValues();
      const recRows = ensureSheet("Recordings", [
        "fileId",
        "attemptId",
        "taskNumber",
        "mimeType",
        "durationSeconds",
        "createdAt",
        "retentionDays",
        "status",
        "prompt",
        "taskType",
      ])
        .getDataRange()
        .getValues();

      const recsByAttempt = {};
      for (let i = 1; i < recRows.length; i++) {
        const attId = String(recRows[i][1] || "");
        if (!attId) continue;
        if (!recsByAttempt[attId]) recsByAttempt[attId] = [];
        recsByAttempt[attId].push({
          fileId: String(recRows[i][0]),
          taskNumber: Number(recRows[i][2]) === 2 ? 2 : 1,
          durationSeconds: Number(recRows[i][4] || 0),
          deleted: String(recRows[i][7]) === "Deleted",
          prompt: String(recRows[i][8] || ""),
          type: String(recRows[i][9] || ""),
        });
      }

      const attempts = [];
      for (let i = 1; i < resRows.length; i++) {
        if (!resRows[i][10]) continue;
        let rep;
        try {
          rep = JSON.parse(resRows[i][10]);
        } catch (err) {
          continue;
        }
        const recs = recsByAttempt[rep.attemptId] || [];
        if (recs.length === 0) continue;
        const testCfg =
          (testMap[rep.testId] && testMap[rep.testId].test) || null;
        const tasksCfg =
          (testCfg && testCfg.communication && testCfg.communication.tasks) ||
          [];
        const mappedRecs = recs
          .sort(function (a, b) {
            return a.taskNumber - b.taskNumber;
          })
          .map(function (r) {
            const cfg = tasksCfg.find(function (t) {
              return Number(t.taskNumber) === r.taskNumber;
            });
            return {
              taskNumber: r.taskNumber,
              type: r.type || (cfg && cfg.type) || "topic",
              prompt: r.prompt || (cfg && cfg.prompt) || "Task " + r.taskNumber,
              fileId: r.fileId,
              durationSeconds: r.durationSeconds,
              deleted: r.deleted,
            };
          });
        attempts.push({
          attemptId: rep.attemptId,
          testId: rep.testId,
          testTitle: rep.testTitle,
          studentName: rep.studentName,
          phone: rep.phone,
          submittedAt: rep.submittedAt,
          status: (rep.speaking && rep.speaking.status) || "Pending",
          recordings: mappedRecs,
          evaluation:
            rep.speaking && rep.speaking.status === "Reviewed"
              ? rep.speaking
              : undefined,
        });
      }
      attempts.sort(function (a, b) {
        return String(b.submittedAt).localeCompare(String(a.submittedAt));
      });
      return jsonOut({ ok: true, attempts: attempts });
    }
    if (action === "getRecording") {
      const file = DriveApp.getFileById(body.fileId);
      const blob = file.getBlob();
      return jsonOut({
        ok: true,
        mimeType: blob.getContentType(),
        base64: Utilities.base64Encode(blob.getBytes()),
      });
    }
    if (action === "saveEvaluation") {
      const targetAttemptId = sanitizeText(body.attemptId, 100);
      if (!targetAttemptId) {
        return jsonOut({ ok: false, error: "attemptId is required." });
      }
      const revSh = ensureSheet("SpeakingReviews", [
        "attemptId",
        "overallScore",
        "level",
        "reviewedAt",
        "evaluationJson",
      ]);
      const tasks = Array.isArray(body.tasks) ? body.tasks : [];
      const criteriaKeys = [
        "fluency",
        "pronunciation",
        "grammar",
        "vocabulary",
        "confidence",
        "relevance",
      ];
      const criteriaAverages = {};
      criteriaKeys.forEach(function (k) {
        const vals = tasks
          .map(function (t) {
            return Number((t.scores && t.scores[k]) || 0);
          })
          .filter(function (v) {
            return v > 0;
          });
        criteriaAverages[k] = vals.length
          ? Number(
              (
                vals.reduce(function (a, b) {
                  return a + b;
                }, 0) / vals.length
              ).toFixed(2),
            )
          : 0;
      });
      const evalObj = {
        status: "Reviewed",
        overallScore: Number(body.overallScore || 0),
        level: String(body.level || "Intermediate"),
        reviewedAt: new Date().toISOString(),
        tasks: tasks,
        criteriaAverages: criteriaAverages,
      };

      // Update existing SpeakingReviews row if present instead of duplicating
      const revRows = revSh.getDataRange().getValues();
      let revRowIdx = -1;
      for (let i = 1; i < revRows.length; i++) {
        if (String(revRows[i][0]).trim() === targetAttemptId) {
          revRowIdx = i + 1;
          break;
        }
      }
      if (revRowIdx > 0) {
        revSh
          .getRange(revRowIdx, 2, 1, 4)
          .setValues([
            [
              evalObj.overallScore,
              evalObj.level,
              evalObj.reviewedAt,
              JSON.stringify(evalObj),
            ],
          ]);
      } else {
        revSh.appendRow([
          targetAttemptId,
          evalObj.overallScore,
          evalObj.level,
          evalObj.reviewedAt,
          JSON.stringify(evalObj),
        ]);
      }

      const resSh = ensureSheet("Results");
      const rows = resSh.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]).trim() === targetAttemptId) {
          const rep = JSON.parse(rows[i][10]);
          rep.speaking = evalObj;
          resSh.getRange(i + 1, 11).setValue(JSON.stringify(rep));
          break;
        }
      }
      return jsonOut({ ok: true, evaluation: evalObj });
    }
    if (action === "deleteAttemptRecordings") {
      const targetAttemptId = sanitizeText(body.attemptId, 100);
      if (!targetAttemptId && body.confirmAll !== true) {
        return jsonOut({
          ok: false,
          error: "attemptId or confirmAll: true is required to delete recordings.",
        });
      }
      const deletedCount = cleanupRecordingsInternal(
        targetAttemptId,
        body.confirmAll === true,
      );
      return jsonOut({ ok: true, deletedCount: deletedCount });
    }

    return jsonOut({ ok: false, error: "Unsupported action." });
  } finally {
    lock.releaseLock();
  }
}

function computeBatchSummaryServer(testId, allReports) {
  const testEntry = getTestRowMap()[testId];
  const attemptsList = allReports.filter(function (r) {
    return r.testId === testId;
  });
  const maxScore = (attemptsList[0] && attemptsList[0].maxScore) || 0;
  const scores = attemptsList.map(function (r) {
    return Number(r.score || 0);
  });
  const avg = scores.length
    ? Number(
        (
          scores.reduce(function (a, b) {
            return a + b;
          }, 0) / scores.length
        ).toFixed(2),
      )
    : 0;

  const secMap = {};
  const qMap = {};
  attemptsList.forEach(function (a) {
    (a.sectionBreakdown || []).forEach(function (s) {
      if (!secMap[s.section]) secMap[s.section] = [];
      secMap[s.section].push(Number(s.percentage || 0));
    });
    (a.questionBreakdown || []).forEach(function (q) {
      if (!qMap[q.questionId]) {
        qMap[q.questionId] = {
          section: q.section,
          text: q.questionText,
          correct: 0,
          wrong: 0,
          total: 0,
          times: [],
        };
      }
      const item = qMap[q.questionId];
      item.total++;
      if (q.status === "Correct") item.correct++;
      else item.wrong++;
      item.times.push(Number(q.timeSpentSeconds || 0));
    });
  });

  return {
    testId: testId,
    testTitle:
      (testEntry && testEntry.test.title) ||
      (attemptsList[0] && attemptsList[0].testTitle) ||
      testId,
    attempts: attemptsList.length,
    averageScore: avg,
    highestScore: scores.length ? Math.max.apply(null, scores) : 0,
    lowestScore: scores.length ? Math.min.apply(null, scores) : 0,
    maxScore: maxScore,
    sectionAverages: Object.keys(secMap).map(function (sec) {
      const pcts = secMap[sec];
      return {
        section: sec,
        averagePercentage: Math.round(
          pcts.reduce(function (a, b) {
            return a + b;
          }, 0) / pcts.length,
        ),
      };
    }),
    questionStats: Object.keys(qMap).map(function (qId, idx) {
      const st = qMap[qId];
      return {
        questionId: qId,
        number: idx + 1,
        section: st.section,
        questionText: st.text,
        accuracyPercent: st.total
          ? Math.round((st.correct / st.total) * 100)
          : 0,
        wrongCount: st.wrong,
        averageTimeSeconds: st.times.length
          ? Number(
              (
                st.times.reduce(function (a, b) {
                  return a + b;
                }, 0) / st.times.length
              ).toFixed(1),
            )
          : 0,
      };
    }),
  };
}

function cleanupExpiredRecordings() {
  cleanupRecordingsInternal("", false);
}

function cleanupRecordingsInternal(targetAttemptId, forceAll) {
  const sh = ensureSheet("Recordings", [
    "fileId",
    "attemptId",
    "taskNumber",
    "mimeType",
    "durationSeconds",
    "createdAt",
    "retentionDays",
    "status",
    "prompt",
    "taskType",
  ]);
  const rows = sh.getDataRange().getValues();
  let count = 0;
  const now = Date.now();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][7] === "Deleted") continue;
    if (
      targetAttemptId &&
      String(rows[i][1]).trim() !== String(targetAttemptId).trim()
    )
      continue;
    const days = Number(rows[i][6] || DEFAULT_RETENTION_DAYS);
    const createdMs = new Date(rows[i][5]).getTime();
    const shouldDelete = targetAttemptId
      ? true
      : forceAll || now - createdMs > days * 86400000;
    if (shouldDelete) {
      try {
        DriveApp.getFileById(rows[i][0]).setTrashed(true);
      } catch (err) {}
      sh.getRange(i + 1, 8).setValue("Deleted");
      count++;
    }
  }
  return count;
}
```

</details>

### Privacy

- **Exact data collected during an assessment:** candidate name, 10-digit mobile number, test answers, per-question timing, monitoring violation log (type + timestamp), and voice recordings strictly for the two speaking tasks.
- **On-device video handling:** Webcam monitoring uses browser-local TensorFlow.js models self-hosted under `/public/models/`. Video frames are **never recorded, saved, or uploaded**.
- **Storage & access:** Written responses and violation logs are stored in Creative Computers' private Google Sheet. Voice clips are saved only inside an owner-only private Google Drive folder and are never sent to Gemini, OpenAI, or any external speech/AI API.
- **Retention & deletion requests:** Voice recordings are automatically deleted after the configured retention period (default `90` days) via the daily cleanup trigger or immediate admin purge. Candidates may request deletion earlier by contacting Creative Computers via the official channels in [`src/config/siteConfig.ts`](src/config/siteConfig.ts) (phone `+91 93725 55234` or the department contacts on `/contact`).

### Limitations

- Browser-based monitoring (**AI-assisted monitoring**) cannot detect external secondary devices (phones off-camera, second monitors) or OS-level overlay tools such as Circle to Search.
- Poor room lighting or backlighting may cause temporary false-positive camera alerts.
- Google Apps Script enforces daily execution, URLFetch, and Drive bandwidth quotas suitable for batch screening rather than thousands of simultaneous high-concurrency submissions.
