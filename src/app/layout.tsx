
import "./globals.css";

export const metadata = {
  title: "Kenil S. Bhungani | AI Engineer & AI Product Builder",
  description:
    "Personal portfolio of Kenil S. Bhungani, AI Engineer and AI Product Builder based in Paris, France.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/vendor/fonts/fonts.css" />
        <link rel="icon" href="/icon-32.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
