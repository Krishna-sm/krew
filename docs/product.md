# Product Specs & Features (Hinglish Guide)

> Ek lightweight, fast aur clean internal HRMS app jo 10–50 members ki small/medium teams ke liye tailor-made hai.

---

## 1. Core Modules (Kaise Kaam Karega)

### A. Employee Management (Directory & Profiles)

- **Team Directory:**
  - Har member ka compact profile: Photo, Full Name, Designation, Department (Engineering, Design, Marketing, Ops), Work Email, Phone, aur Joining Date.
  - Work status badge: `In Office`, `Remote / WFH`, `On Leave`, `Traveling`.
- **Role-Based Access Control (RBAC):**
  - `Employee`: Apna attendance, leave quota, peer feedback, aur self profile manage karega.
  - `Manager`: Direct reportees ke leave requests aur attendance regularizations approve/reject karega.
  - `Admin / Founder`: Organization-level settings, new user invite, company holidays list, aur leave balance credit/debit karega.
- **Emergency Contact & Basic Locker:**
  - 1 Emergency contact number & blood group.
  - Basic document upload (PAN / Aadhaar / Offer letter PDF) private object storage (jaise Cloudflare R2) mein, sirf owner aur admin dekh sakte hain.

---

### B. Attendance Management

- **1-Swipe Punch-In / Punch-Out:**
  - Hero card par single smooth swipe se clock-in aur clock-out.
  - Auto-calculated total daily hours + break timer.
- **Smart Location Verification:**
  - **Option 1 (Office based):** Geofencing check (e.g., within 200m of office coordinates) ya Office Wi-Fi / IP address matching.
  - **Option 2 (Remote / Hybrid):** Direct punch allowed, bas location status tag lagta hai (`Remote ✓` ya `In Office ✓`).
- **Monthly Attendance Calendar View:**
  - Color-coded day markers:
    - 🟢 Green: Present (full working day ≥ 8 hours)
    - 🟣 Purple: Half-day present (4 to 7 hours)
    - 🟠 Orange: Late check-in (after grace period e.g. 10:00 AM)
    - 🔴 Red: Absent / Unexcused
    - ⚪ Grey: Weekend / Gazetted Holiday
- **Regularization Request Flow:**
  - Agar employee punch bhool gaya, toh date select karke reason ke sath request raise karega.
  - Manager ko instant alert aayega aur 1-click approve hone par attendance status update ho jayega.

---

### C. Leave Management (Full, Half & Others)

- **Leave Categories & Balance Quota:**
  - **Casual Leave (CL):** Personal work, short break (e.g. 10 days/year).
  - **Sick Leave (SL):** Medical emergencies, doctor visits (e.g. 8 days/year).
  - **Earned / Paid Leave (PL):** Planned vacations (e.g. 12 days/year).
  - **Compensatory Off (Comp-off):** Weekend work ke against earned leaves.
  - **Leave Without Pay (LWP):** Balance khatam hone par unpaid leaves.
- **Duration Flexibility:**
  - `Full Day`: Standard 1 day deduction.
  - `First Half (Morning)`: 0.5 day deduction (10:00 AM – 02:00 PM off).
  - `Second Half (Post-lunch)`: 0.5 day deduction (02:00 PM – 07:00 PM off).
  - `Custom Range`: Multi-day selection with weekends auto-excluded.
- **Live Balance Preview:**
  - Form fill karte waqt live dikhayega: _"Applying for 1.5 days. Casual Leave balance: 4.0 → 2.5 days."_
- **Smart Overlap Warning (Manager Queue):**
  - Jab manager request review karega, tab warning banner show hoga: _"⚠️ Vikram Patel & Rahul Sharma are also off on Oct 29"_.

---

### D. Feedback & Recognition

- **Kudos / Peer Shoutouts (Public Wall):**
  - Team members ek-doosre ko public wall par shoutout de sakte hain with fun badge emojis (🌟 _Team Player_, 🚀 _Shipped Fast_, 💡 _Problem Solver_).
- **Private 1-on-1 Notes:**
  - Monthly/Quarterly sync ke discussion notes aur action items save karne ke liye.
- **Anonymous Feedback Box:**
  - Bina identity reveal kiye team members leadership ko feedback ya workspace improvements suggest kar sakte hain.

---

## 2. "What New To Add?" (Phase 2 — MVP ke baad)

Ye MVP mein **nahi** hain. Core modules (A–D) team use karne lage, uske baad ek-ek karke uthao:

1. **Slack / Discord / Telegram Webhook Integration:**
   - `/punch` command directly chat app se.
   - Daily 10:00 AM automated alert in general channel: _"Aaj kaun-kaun leave par hai aur kaun WFH kar raha hai."_
2. **Daily Mood Tracker / Pulse Check:**
   - Punch-out ke time 1-click smiley picker:
     - 😃 _Feeling Great_
     - 😐 _Normal / Steady_
     - 😫 _Overworked / Need Help_
   - Isse team burnout early stage par identify ho jata hai.
3. **AI Standup & Daily Digest:**
   - Punch-out karte waqt employee 2 quick bullet points likhega: _"Aaj kya ship kiya?"_
   - AI automatically pure team ka daily bullet digest compile karke managers ko provide karega.
4. **Work From Anywhere (WFA) & Timezone Radar:**
   - Remote team members ka real-time local time aur status display (`In Focus Mode`, `In Client Call`, `AFK`).
5. **Micro-Expense Reimbursement:**
   - Team lunch, client coffee, ya broadband bill ka receipt camera se snap karke upload karo → Admin 1-tap me approve kare.

---

## 3. Tech Stack

Stack, auth, permissions aur hosting ke liye **[architecture.md](./architecture.md)** dekho.
Short mein: Expo (mobile) + Hono RPC (API) + Postgres/Drizzle + Better Auth (email OTP) + admin web, ek Turborepo mein.

**Timeline:** 1–2 developers ke saath internal beta tak **8–10 hafte** (10–14 din realistic nahi hai).
