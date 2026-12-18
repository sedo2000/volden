# VOLDEN — The Underground Archive

A mobile-first bilingual Arabic/English archive storefront for rare thrift and dark streetwear. Based in Basra, shipping across Iraq.

## Stack
- Vite + vanilla JavaScript
- Supabase Auth, Postgres, Storage and Row Level Security
- WhatsApp reservations: +964 782 596 0418
- Vercel static deployment

## Local development
1. Use Node.js 20.19+ or 22.12+.
2. Copy `.env.example` to `.env`.
3. Create a Supabase project and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Run `supabase/schema.sql` in the Supabase SQL Editor.
5. Create an admin user in Supabase Authentication and assign the trusted `app_metadata.role = admin` claim. Never use `user_metadata` for authorization.
6. Run `npm install`, `npm run dev`; production build: `npm run build`.

## Vercel
Framework: Vite. Build command: `npm run build`. Output directory: `dist`. Add the two VITE Supabase environment variables, then redeploy.

## Operations
- Products are one-of-one archive records. The catalogue without Supabase is illustrative demo content only.
- Public checkout writes a pending reservation request, then opens WhatsApp. It does not automatically lock stock; VOLDEN admin confirms availability.
- Admin can create/edit/delete products, upload images, update reservation statuses and set the next drop countdown.
- Delivery fees and card payments are not processed. Publish privacy, delivery and returns policies before collecting real customer details.

## Security
Only the Supabase publishable key belongs in browser environment variables. Never expose a service-role key. RLS admin access checks the JWT `app_metadata` role.
