import type {Metadata} from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-serif' });

export const metadata: Metadata = {
  title: 'Zug Exotic Car Resale Calculator',
  description: 'A high-precision tax calculation tool for exotic car resales in Canton Zug, Switzerland.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-neutral-950 font-sans text-neutral-200 antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
