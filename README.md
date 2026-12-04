# 🪔 Diya: Keep the diya lit. Together.

A one-line diary you keep with your best friend. Your shared flame grows only on days you **both** write, and nobody can read anyone else's diary.

- `apps/mobile`: the Android + iOS app (Expo)
- `apps/web`: website (landing + invite links) (Next.js)
- `packages/core`: shared streak logic, types, brand colours
- `supabase`: database, security rules, server functions
- `docs/ARCHITECTURE.md`: how it all fits together

## Run the app on your phone (5 minutes)

Requirements: [Node.js 22 LTS](https://nodejs.org) and the **Expo Go** app on your phone (Play Store / App Store).

```bash
cd diya-app
npm install
cd apps/mobile && npx expo install --fix && cd ../..   # aligns versions with Expo SDK 58
npm run mobile                             # starts Expo; scan the QR code with Expo Go
```

The app works **fully offline** out of the box. To try the friend features alone, open **Jodi → Invite → "Try with a demo friend"**.

## Run the website

```bash
npm run web          # http://localhost:3000   (invite page: /i/DIYA-TEST)
```

## Turn on the backend (when you're ready to pair real friends)

1. Create a free project at [supabase.com](https://supabase.com) and enable **Anonymous sign-ins** (Auth → Providers).
2. Install the CLI and push the schema + functions:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   npx supabase functions deploy invite-create invite-accept nudge
   ```
3. Copy `apps/mobile/.env.example` to `apps/mobile/.env` and fill in your project URL + anon key.

## Build for the stores

```bash
cd apps/mobile
npx eas-cli@latest build --platform android   # .aab for Play Store
npx eas-cli@latest build --platform ios       # needs an Apple Developer account
```

## Checks

```bash
npm run typecheck
node --experimental-strip-types packages/core/src/streak.test.ts
```
