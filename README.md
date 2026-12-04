# காங்கேயம் ரேக்ளா பதிவு · Kangeyam Rekla Registration

A full-stack, mobile-responsive, bilingual web app built with Next.js 15 (App Router), Tailwind CSS, Lucide icons, and Supabase/PostgreSQL. It supports Razorpay and Cashfree payments and sends WhatsApp confirmations via the Meta Cloud API or AiSensy.

## Language switch (தமிழ் / English)
A **தமிழ் | English** toggle sits in the navbar on every page (desktop and mobile). The choice is stored in the `kr_lang` cookie and re-renders the whole site in **one language only** — no mixed "Tamil / English" labels anywhere.

- Server pages read the cookie with `getLang()` (`src/lib/lang.ts`); `generateMetadata()` also switches the page title.
- Every component uses the `<T ta={...} en={...} />` helper (`src/components/T.tsx`). Both strings are rendered and CSS (`html[data-lang]` rules in `globals.css`) hides the inactive one, so components work unchanged from server *and* client code.
- Paper receipts and the WhatsApp message follow the event's own language fields.

To add a language, extend `Lang` in `src/lib/lang.ts`, add a `[data-lang]` CSS rule and pass its strings to `<T>`.

## Quick start
```bash
npm install
npm run dev        # http://localhost:3000
```
It runs **with no configuration at all**: a seeded JSON store (`data/db.json`), a built-in payment simulator that supports UPI QR, Cards, Wallets and Net Banking, and WhatsApp messages that are written to a log. Demo admin login: `admin@kongurekla.in` / `admin123`.

To switch to production, copy `.env.example` to `.env.local` and fill in the keys:

| Feature | Without keys | With keys |
|---|---|---|
| Database | JSON file (on serverless hosts it lives in `/tmp` and can reset) | **Supabase**: run `supabase/schema.sql`, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` |
| Payments | Test simulator, which still goes through the signed webhook | **Razorpay** (`RAZORPAY_*`) or **Cashfree** (`CASHFREE_*`, `PAYMENT_ENV=test|live`) |
| WhatsApp | Rendered and stored in Admin → Message Log | **Meta Cloud API** (`WHATSAPP_*`) or **AiSensy** |

## Routes
**Public pages**
- `/`: events directory with search
- `/event/:id`: registration form
- `/checkout/:id`: pre-payment summary
- `/payment/callback`: payment confirmation and PNG receipt
- `/results` and `/results/:id`: results with distance tabs
- `/contact`
- `/login`: admin login, plus user login and sign-up
- `/my`: a user's own registrations

**Admin pages**
- `/admin`: overview
- `/admin/events/:id`: event details, Distance Builder and Results Publisher
- `/admin/members`
- `/admin/registrations`: verify payments, mark paid, resend WhatsApp, export CSV
- `/admin/coupons`: generate single-use or winner-tier coupon codes
- `/admin/notifications`

**API**
- Payment webhook: `POST /api/webhooks/payment`. It handles Razorpay (`x-razorpay-signature`), Cashfree (`x-webhook-signature` + timestamp) and the simulator (HMAC), and checks the signature on every request.

## Payment flow
1. The user clicks **Register & Pay**. This creates a `PENDING` registration, then opens the summary page.
2. **Pay** creates a gateway order. Razorpay opens its Checkout modal; Cashfree opens its JS SDK checkout and redirects back.
3. The registration is marked paid in either of two ways:
   - the Razorpay handler signature is verified, or the Cashfree order is confirmed on callback, or
   - the webhook arrives.

   Both call the same idempotent `markPaid()`. It:
   - allocates a receipt number (`KO26-0001`),
   - uses up the coupon,
   - sends WhatsApp to Participant 01, and to Participant 02 only if they are a different owner with a different number (duplicate numbers get one message).

In the payment dashboards, set the webhook URL to `https://<domain>/api/webhooks/payment`:
- Razorpay events: `payment.captured`, `order.paid`, `payment.failed`
- Cashfree: Payment webhooks

## WhatsApp template (create in Meta WhatsApp Manager → language **ta**, category **Utility**)
```
*ரேக்ளா போட்டி பதிவு உறுதி:*

{{1}} அன்று நடைபெறும் {{2}} போட்டியில் {{3}} பிரிவில் உங்கள் பதிவு உறுதி செய்யப்பட்டுள்ளது.

▪ ரசீது எண்: {{4}}
▪ வண்டி எண்: {{5}}
▪ பங்கேற்பாளர் பெயர்: {{6}}
▪ அலையன்ஸ் பெயர்: {{7}}

இந்தச் செய்தியைக் காட்டி நிகழ்வு நாள் காலை பதிவு மையத்தில் உங்கள் டோக்கனைப் பெற்றுக்கொள்ளவும்.
```
The variables are, in order:
1. event_date
2. event_name
3. category_and_distance
4. receipt_number
5. cart_member_id
6. participant_1_name_and_village
7. participant_2_name_or_illai: "இல்லை" when both bulls belong to the same owner

## Notes
- **Privacy:** the public member search returns **masked** phone numbers. The full number stays on the server and is used for WhatsApp. Users can enter a different number with the "மாற்று / Edit" button.
- **Posters:** uploads are resized in the browser and stored as data URLs, so they work with either database. For big catalogues, swap in Supabase Storage.
