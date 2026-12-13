import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Digital Wedding Invitation Cards",
  description:
    "Create and share beautiful digital wedding and engagement cards with interactive guest lists and live RSVP tracking.",
  openGraph: {
    title: "Digital Wedding & Engagement Cards",
    description:
      "Create, personalize, and share digital invitation cards with live guest tracking.",
    images: [
      {
        url: "https://res.cloudinary.com/dliahmplq/image/upload/v1797188664/Pastel_Graduation_Engagement_Invitation_Template_yzqyuh.png",
        width: 576,
        height: 1024,
        alt: "Wedding Invitation Card Preview",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Wedding & Engagement Cards",
    description:
      "Create, personalize, and share digital invitation cards with live guest tracking.",
    images: [
      "https://res.cloudinary.com/dliahmplq/image/upload/v1797188664/Pastel_Graduation_Engagement_Invitation_Template_yzqyuh.png",
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Allura&family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Great+Vibes&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
