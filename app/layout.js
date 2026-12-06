import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-newsreader",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://blog-next-kappa-five.vercel.app";

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem("theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (saved === "dark" || (!saved && prefersDark)) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
`;

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "blogger — Engineering Notes by Niloy Kumar Mohonta",
    template: "%s | blogger",
  },
  description:
    "Practical engineering notes on Next.js, serverless persistence, security architecture, and building resilient web software.",
  openGraph: {
    title: "blogger — Engineering Notes by Niloy Kumar Mohonta",
    description:
      "Practical engineering notes on Next.js, serverless persistence, security architecture, and building resilient web software.",
    url: siteUrl,
    siteName: "blogger",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "blogger — Engineering Notes by Niloy Kumar Mohonta",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "blogger — Engineering Notes by Niloy Kumar Mohonta",
    description:
      "Practical engineering notes on Next.js, serverless persistence, security architecture, and building resilient web software.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [{ url: "/favicon.png", sizes: "32x32", type: "image/png" }],
    shortcut: "/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-bg text-ink font-sans antialiased overflow-x-hidden selection:bg-accent-soft selection:text-ink">
        {children}
      </body>
    </html>
  );
}
