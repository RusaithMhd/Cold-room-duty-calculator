import type { Metadata } from 'next';
import './globals.css';
import ToastContainer from '@/components/ui/ToastContainer';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

export const metadata: Metadata = {
  title: 'Coldco Group Group Landed Cost Estimator | Commercial Cold Room Configurator',
  description: 'Estimate import duty, VAT, shipping, and total landed costs for Cold Rooms, Freezer Rooms, and refrigeration units into the United Kingdom.',
  keywords: 'cold room, freezer room, commercial refrigeration, UK import duty, HMRC commodity codes, import VAT, shipping, landed cost calculator',
  openGraph: {
    title: 'Coldco Group Group Landed Cost Estimator',
    description: 'Intelligent quotation and landed cost estimation platform for Cold Rooms and refrigeration equipment.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-[#0b0f19] text-[#f8fafc]">
        {children}
        <ToastContainer />
        <ConfirmDialog />
      </body>
    </html>
  );
}
