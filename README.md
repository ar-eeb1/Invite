This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
To access the app from another device on your network, open `http://<LAN-IP>:3000` using this computer's IPv4 address. Both devices must be on the same network, and the firewall must allow connections on port 3000.

## Accounts and guest privacy

The dashboard and guest-management APIs require an account. Set `AUTH_SETUP_KEY` in `.env.local` before the first registration. Generate a strong value with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Enter that value as the initial setup key at `/register`. The first account owns existing invitations; later accounts can sign up and only see their own invitations and guests. Passwords are hashed with bcryptjs, and login sessions use HttpOnly cookies.

Guest share links use unique random tokens. Removing the `guest` parameter shows only the generic invitation, never the guest list. Use HTTPS when exposing the app beyond a trusted local network; the development IP URL uses plain HTTP.

You can start editing the dashboard by modifying `components/InvitationDashboard.jsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
