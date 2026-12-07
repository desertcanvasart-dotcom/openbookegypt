import localFont from 'next/font/local'

// Instrument Sans v4 and Inter v20, the files Google Fonts serves, kept in this
// folder so a build never depends on Google (licences: the OFL.txt files).
//
// Each family is split in two: `latin` covers English and is preloaded, and
// `latin-ext` (ā, š, ł…) is fetched only by pages that use those letters.
// globals.css lists latin-ext first. It has no fallback face of its own, so
// every other letter passes on to latin. next/font needs plain literals here,
// which is why the unicode ranges are repeated.

const instrumentSans = localFont({
  src: [
    { path: './instrument-sans-latin.woff2', weight: '500 600', style: 'normal' },
    { path: './instrument-sans-italic-latin.woff2', weight: '500 600', style: 'italic' },
  ],
  display: 'swap',
  variable: '--font-instrument-sans',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
    },
  ],
})

const instrumentSansExt = localFont({
  src: [
    { path: './instrument-sans-latin-ext.woff2', weight: '500 600', style: 'normal' },
    { path: './instrument-sans-italic-latin-ext.woff2', weight: '500 600', style: 'italic' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-instrument-sans-ext',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
})

const inter = localFont({
  src: [
    { path: './inter-latin.woff2', weight: '400 600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-inter',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
    },
  ],
})

const interExt = localFont({
  src: [
    { path: './inter-latin-ext.woff2', weight: '400 600', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  variable: '--font-inter-ext',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
    },
  ],
})

/** Goes on <html>: defines the font variables used in globals.css. */
export const fontVariables = [instrumentSans, instrumentSansExt, inter, interExt].map((f) => f.variable).join(' ')
