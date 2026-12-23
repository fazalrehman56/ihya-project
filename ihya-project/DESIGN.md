# IHYA Design Direction

Read this with IHYA_SPEC.md. The spec says WHAT to build. This file says how it must LOOK.

## 1. The idea: "Bottle label"

The whole site borrows from the printed label on a PET bottle: flat ink colours, a clear label panel, a QR code, a drop ID, a deposit stamp, wavy water ridges. It should feel like a drinks brand made by a good print studio in Karachi, not like a tech startup.

Every screen should pass this test: if you hide the logo, can you still tell it is about bottles? If not, redesign it.

## 2. Colours

Use these exact values. The design files use the same ones.

| Name | Hex | Use |
|---|---|---|
| Bottle green | #012D1D | Text, header, footer, main buttons |
| Label cream | #FBF7EE | Page background |
| Water cyan | #A5F3F5 | Journey and process sections |
| Cap pink | #F49CB8 | Points and rewards only |
| Leaf lime | #D3DC6B | Money, impact and success |

- Flat colour only. Big sections are filled edge to edge with ONE colour.
- Text on cyan, pink, lime and cream is always bottle green. Text on green is cream.
- Colour has meaning: pink always means points. Do not use it as decoration.

## 3. Type

- Headings: Eczar 700. Hero 48px on phone, up to 104px on desktop, line height about 1.0.
- Everything else: Instrument Sans 400, 500, 700. Body 17px, never below 14px.
- IDs like IHYA-D-0482: Instrument Sans with tabular numbers.
- Urdu (احیا): Noto Nastaliq Urdu, with enough line height that it is not cut.
- Sentence case everywhere. No all-caps labels.

## 4. Shape and layout

- 2px bottle green outlines on cards and inputs. Radius 14px on cards, full pill on buttons. No soft shadows.
- Left aligned text. Centre only short things such as a voucher.
- Vary the sections. Never use the same three-card grid twice.
- Spacing scale: 8, 16, 24, 40, 64, 96. Content width up to 1200px, side gutter 20px on phone.
- Design the 390px phone screen first, then widen it.

## 5. Signature elements

Build these well. They are what people will remember.

1. **The hero bottle.** A large illustrated PET bottle (inline SVG) with a pink cap and a green QR label, cropped by the edge of the screen. On load the cap closes and the water ridges draw once.
2. **The journey.** In How It Works the same bottle changes at each step: scanned, in the bin, in a bag on a scale, accepted with a stamp, turned into thread. One connected picture, not five icon cards.
3. **The voucher.** Looks like a real tear-off canteen coupon: perforated edge, value in large Eczar numbers, code below.
4. **The bottle meter.** Student progress to the next voucher on the homepage is a bottle filling with colour, 0 to 100 points. In the app it is the ring of ten bottles.
5. **The status stamp.** Deposited, Collected, Accepted, Processed and Rejected are ink-stamp marks with a word and a shape, never colour alone.

## 6. Section by section

| Section | Background | Layout |
|---|---|---|
| Hero | Green | Headline left, cropped bottle right; on phone the bottle sits below |
| Problem | Cream | Bin drawing large, two or three sentences beside it |
| How It Works | Cyan | The bottle journey, one step at a time |
| Rewards | Pink | One big voucher, points rules beside it, leaderboard as simple bars |
| Impact | Lime | Three large numbers and the honest status trail, marked "Demo data" |
| Partners | Cream | Two wide panels: University and Brand |
| FAQ | Cream | Plain list with outlines, opens on tap |
| Contact and footer | Green | Form, then a large cropped IHYA wordmark |

The homepage also has a "The problem" section after Problem: the 100-bottle chart, the sea animal chart and the Pakistan figure. Keep the numbers, wording and source links exactly as designed.

### App screens (student, collector, recycler, admin)

The approved student app design replaces sections 4 and 5 for app screens. It is softer and airier than the homepage:

- Background #F4F6F2, white cards, radius 24px, no outlines. One card per screen may use soft lime #E8F0D0.
- All text in Instrument Sans, headings 600. Eczar stays on the homepage only.
- One large chart per screen, made of small bottles (ring, grid) or simple rounded bars.
- Bottom bar with Home, a raised round scan button in the middle, and Impact.
- Main buttons: bottle green, radius 18px, 58px tall.
- The bottle ring shows progress to the next voucher: 10 bottles, one filled per 10 points.
- Collector, recycler and admin use the same cards, but with larger inputs and lists instead of charts.

## 7. Motion

- Only three moments: the hero bottle on load, the journey step change, and the stamp landing when a status changes.
- 200 to 400ms, ease-out. Animate transform and opacity only.
- Content is never hidden waiting for a scroll.
- Respect prefers-reduced-motion.

## 8. Do NOT use

- Gradients, glassmorphism, glows, blurred blobs, soft grey shadows (the app bottom bar may have one faint shadow)
- Purple or blue "tech" colours
- Emoji as icons, or an icon in a rounded square above every heading
- Rows of three identical cards
- A small pill or tag above every heading
- Fade-up on scroll for every section
- Coloured left borders on cards
- Untouched default component-library styling
- Fake testimonials, fake partner logos, fake numbers without "Demo data"
- Slogans such as "Revolutionizing recycling" or "Seamless experience"

## 9. Quality check

After each screen, take screenshots at 390px and 1280px, look at them, and fix:

- text that is cut off, overlapping or hard to read
- sideways scrolling
- uneven spacing or empty holes
- anything from section 8
- contrast under 4.5:1 for normal text
- missing hover, focus, loading, empty or error states
- tap targets under 44px
