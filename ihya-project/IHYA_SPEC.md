# IHYA (احیا): Build Spec

This is a NEW build from an empty folder. The old site (https://ihya-chi.vercel.app) is only background; we do not have its code and do not need it.
Purpose: a working DEMO for a university marketing project. It is not a real company yet.

## 1. Ground rules

- Build a new site with the stack in section 8.
- Keep the brand: name IHYA (احیا), tagline "Bringing it back to life", dark green (#012D1D), cream, cyan, pink and lime, and the bottle drawings in the design files. All pictures are inline SVG in the design HTML; reuse them.
- Keep the core idea: every PET bottle drop has an honest, traceable status trail.
- The new part: people who return bottles earn **IHYA Points**, and the business has a clear income model.
- The `design` folder holds the approved screens. It decides how things look and the text on them. This file decides features, points rules and data.
- Mobile first. Most students will open it on a phone.
- UI text is in simple English. Keep sentences short.
- Never present demo data as real. Show a small "Demo data" label wherever IHYA's own numbers appear.
- Do not name or show the logo of a real brand, university or canteen as a partner. Use "Demo University", "Demo Brand" and "Campus Canteen". Bin names are generic, such as "Main Canteen".

## 2. The business model

| Who | Gives | Gets |
|---|---|---|
| Student | Empty PET bottles | Points, canteen discounts, lucky draw, impact stats |
| University | Monthly service fee and space for bins | Clean campus, recycling reports |
| Brand | Sponsorship | Name on bins and in the app, campaign data |
| Canteen | Accepts discount vouchers | More customers; IHYA repays voucher value |
| Collector | Pickup work | Fixed pickup payment |
| Recycler | Pays for PET | Cleaner, documented PET supply |

### Example month: 1 campus (assumptions, not real figures)

| Income | Rs |
|---|---|
| Brand sponsorship | 60,000 |
| University fee | 25,000 |
| PET sale (13,000 bottles x 20 g = 260 kg x Rs 80) | 20,800 |
| **Total income** | **105,800** |

| Cost | Rs |
|---|---|
| App and team | 30,000 |
| Collector | 25,000 |
| Student rewards (13,000 bottles x Rs 1) | 13,000 |
| Bins and upkeep | 10,000 |
| **Total cost** | **78,000** |

**Surplus: Rs 27,800**

Keep these assumptions in ONE config file, and calculate totals from them. Never hardcode totals.

## 3. Points rules

- 1 bottle = 10 points.
- 100 points = one Rs 10 canteen voucher.
- Limit: 5 bottles per student per day.
- A new drop's points are **pending**. They cannot be spent.
- Points become **confirmed** when the recycler accepts the batch.
- If the whole batch is rejected, its pending points are **cancelled** and the student sees the reason.
- If a batch is partly accepted, all of its pending points are confirmed. Record accepted and rejected kg.
- Redeeming deducts points at once and creates a one-time voucher code. The balance can never go below zero.
- Monthly lucky draw: each confirmed bottle is one entry. In the demo, show the entry count and the sponsored prize only.
- Leaderboard ranks departments, not individual students.

## 4. Status trail

`deposited -> collected -> accepted -> processed`, or `collected -> rejected`

| Status | Set by | Meaning |
|---|---|---|
| Deposited | Student | Student says it is in the bin |
| Collected | Collector | Bag picked up and weighed |
| Accepted | Recycler | Weighed and received; points confirmed |
| Rejected | Recycler | Not usable; reason required |
| Processed | Recycler | Actually recycled |

- Statuses cannot be skipped or moved backwards.
- Only "processed" may be called "recycled" anywhere in the UI. In the app screens its label is "Recycled".
- Bottles are mixed in a bag, so tracking is by **batch (bag)**. Each drop has its own ID and is linked to a batch. Never claim that a single physical bottle is tracked.
- Each point has one open batch. New drops join it. When the collector picks it up, that batch closes and the next drop opens a new one.

ID formats: drop `IHYA-D-0001`, batch `IHYA-B-0001`, voucher `IHYA-V-XXXXXX` (random).

## 5. Landing page, in this order

1. **Hero**: headline "Drop a bottle. Earn points." Subtext: "Return empty PET bottles on campus, get canteen rewards, and see where they go." Buttons: "Start Earning" (sign up) and "See How It Works".
2. **Problem**: 2 or 3 sentences beside the bin drawing. The "450 years" line may stay here, written as an estimate ("by some estimates, up to 450 years").
   After it comes "The problem", a data section: the 100-bottle chart, the sea animal chart and the Pakistan figure, with source links. These are real, sourced numbers. Copy them exactly from the design and do not label them demo data.
3. **How It Works**: the five drawings from the design, with these steps:
   1. Scan the QR code at an IHYA point
   2. Drop your empty bottle; you get a drop ID and pending points
   3. A collector picks up and weighs the bag
   4. A recycler accepts it; your points are confirmed
   5. It is processed into material such as polyester fibre
4. **Rewards** (new): the points rules, a sample voucher card, the lucky draw, and the department leaderboard.
5. **Impact**: bottles, kg and batches processed, plus the "Honest Status Trail" table and the "no greenwashing" promises. Add the demo label.
6. **Partners**: a University package and a Brand package, each with a benefits list and a "Talk to us" button. Short cards for recyclers and collectors.
7. **FAQ** (new): Which bottles count? Do I need a phone? When do I get my points? What if a batch is rejected? Who makes the new material? (Recycling factories, not IHYA.) Is this a real service? (No, it is a student project demo.)
8. **Contact**: keep the form. Add validation, loading, success and error states.

Move sign in and sign up to their own page. Header links: How It Works, Rewards, Impact, Partners, FAQ, and a Sign In button.

## 6. App screens

### Student
- **Home**: confirmed points, pending points, total bottles, "Drop a bottle" button.
- **Drop**: choose a point (or arrive from a QR link that has the point ID in it), choose 1 to 5 bottles, confirm, then show the drop ID and pending points. Show how many bottles are left today.
- **My drops**: list with status; tapping one shows its trail with times.
- **Rewards**: redeem 100 points for a voucher, voucher history, lucky draw entries.
- **Leaderboard**: departments.

### Collector
- List of points with an open batch and its bottle count.
- Pick up: enter weight in kg (required, more than 0), then status becomes collected.

### Recycler
- List of collected batches.
- Accept (accepted kg, rejected kg) or reject (reason required).
- Mark an accepted batch as processed.

### Admin
- Totals: bottles, kg collected, kg processed, active students, points issued and redeemed.
- Income and cost table from section 2, with editable assumptions and live totals. Label it "Projected, demo assumptions".
- Points list with a printable QR code for each point.

### Public tracking page
- `/track/<ID>` works for a drop ID or a batch ID with no sign in. Show the status trail only, never a name, email or phone.

## 7. Data

- **users**: name, email, passwordHash, role (student, collector, recycler, admin), department
- **points**: name, location, active
- **batches**: batchId, point, status, collectedKg, acceptedKg, rejectedKg, rejectReason
- **drops**: dropId, user, point, batch, bottles, points, pointsStatus (pending, confirmed, cancelled), createdAt
- **statusLogs**: batch, status, changedBy, note, createdAt
- **vouchers**: code, user, points, valueRs, status (active, used), createdAt
- **messages**: name, email, role, message, createdAt

A drop takes its status from its batch. Do not store it twice.

University and brand partners do not get logins in this version. Their buttons go to the contact form.

## 8. Backend

- Stack: React with Vite and React Router in `client/`, Node with Express and Mongoose in `server/`, MongoDB Atlas. Plain JavaScript only: no TypeScript and no Next.js.
- One root `package.json` with `npm run dev` (runs both), `npm run build` and `npm run seed`.
- Deploy to Vercel as one project: the built client plus Express as a serverless function under `/api`. Cache the MongoDB connection between calls.
- Keep the code simple and readable. The team must be able to explain it: small files, clear names, short comments where something is not obvious.
- Hash passwords with bcrypt. Keep the session token in an httpOnly cookie.
- Check the role on the server for every protected action. Hiding a button is not enough.
- Public sign up creates students only. Never show a role choice, and ignore any role sent by the browser. Collector, recycler and admin accounts come from the seed script.
- Everyone uses one sign in page. After sign in, the server reads the role and redirects: student to Home, collector to Today's pickups, recycler to Bags to check, admin to the Admin page.
- If someone opens a page that is not for their role, send them to their own home page. If they are not signed in, send them to sign in.
- Enforce points, the daily limit and status order on the server. The daily limit resets at midnight, Asia/Karachi.
- Batch acceptance and voucher redemption must be safe if clicked twice.
- Secrets go in environment variables. Add `.env.example` and make sure `.env` is in `.gitignore`.

## 9. Demo setup

- A seed script creates 4 points, 4 departments, about 20 students, and drops and batches in every status.
- It creates one demo account per role. Read the demo password from an environment variable and do not put it in the code.
- A reset script clears demo data and seeds again, so the demo can be repeated. It must refuse to run unless `ALLOW_DEMO_RESET=true`.

## 10. Build phases

Stop after each phase, say what changed and how to test it, and wait for approval.

1. **Setup**: read the spec and every design file, then give a short plan. After approval, create the project, folders, shared styles, fonts and reusable parts (buttons, cards, bottom bar, bottle drawings).
2. **Landing page**: section 5.
3. **Backend and auth**: sections 7 and 8, plus the seed script.
4. **Student screens** and the tracking page.
5. **Collector, recycler and admin screens**.
6. **Polish**: mobile at 360 px, empty, loading and error states, keyboard access, image alt text, README, deploy steps.

## 11. Final test: the presentation demo

1. Sign up as a new student and drop 2 bottles: 20 pending points and a drop ID appear.
2. Try to drop 4 more the same day: blocked, with a clear message.
3. As collector, pick up that batch with a weight.
4. As recycler, accept it: the student now has 20 confirmed points.
5. Mark it processed: the tracking page now says recycled.
6. As a seeded student with 100 or more points, redeem a voucher: points drop by 100 and a code appears.
7. As admin, see the totals. The default projection shows a surplus of Rs 27,800.

## 12. Not in this version

Real payments, native mobile apps, GPS tracking, smart bins, university or brand logins, printed receipts.
