import type { Metadata } from 'next'
import { Instrument_Sans, Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'

// next/font downloads the faces at build time and serves them from this site,
// so visitors never request Google Fonts (design system "Type": self-host).
const instrumentSans = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-instrument-sans',
})

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Open Book Egypt',
  description: 'Private day tours in Egypt. Every line of the price shown, dated and explained.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  )
}
