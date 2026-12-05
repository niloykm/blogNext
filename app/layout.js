import { Roboto } from "next/font/google";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";

const roboto = Roboto({
  weight: ["400", "500", "700", "900"],
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://blog-next-kappa-five.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "Nil's Tech Blog | Engineering Notes by Niloy Kumar Mohonta",
  description:
    "Practical engineering notes on Next.js, full-stack TypeScript, serverless databases, and shipping resilient web software by Niloy Kumar Mohonta.",
  openGraph: {
    title: "Nil's Tech Blog | Engineering Notes by Niloy Kumar Mohonta",
    description:
      "Practical engineering notes on Next.js, full-stack TypeScript, serverless databases, and shipping resilient web software.",
    url: siteUrl,
    siteName: "Nil's Tech Blog",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Nil's Tech Blog — Engineering Notes by Niloy Kumar Mohonta",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nil's Tech Blog | Engineering Notes by Niloy Kumar Mohonta",
    description:
      "Practical engineering notes on Next.js, full-stack TypeScript, serverless databases, and shipping resilient web software.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      {
        url: "/favicon.png",
        sizes: "32x32",
        type: "image/png",
      },
    ],
    shortcut: "/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${roboto.className} antialiased overflow-x-hidden`}>
        {children}
      </body>
    </html>
  );
}
