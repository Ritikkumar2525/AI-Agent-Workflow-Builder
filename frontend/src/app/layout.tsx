import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'FlowForge AI — AI Agent Workflow Builder',
  description: 'Build, execute, and monitor AI agent workflows with visual tools',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className="min-h-screen bg-black text-white antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
