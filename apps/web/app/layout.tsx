import type { Metadata } from 'next';
import { Sora, Manrope } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from './providers';
import './globals.css';

const headingFont = Sora({ subsets: ['latin'], variable: '--font-heading' });
const bodyFont = Manrope({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'FlashUSD MVP',
  description: 'FlashUSD V1 MVP surfaces',
};

export default function RootLayout(props: { children: ReactNode }): ReactNode {
  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body className="min-h-screen font-[var(--font-body)] text-textPrimary">
        <Providers>{props.children}</Providers>
      </body>
    </html>
  );
}
