import { useState } from 'preact/hooks'
import { Correspondence } from './components/Correspondence'
import { Demands } from './components/Demands'
import { Evidence } from './components/Evidence'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Membership } from './components/Membership'
import { Shift } from './components/Shift'
import { Strip } from './components/Strip'
import { Symbols } from './components/Symbols'
import { Training } from './components/Training'
import { Dialogs, type DialogName } from './lib/dialogs'
import { Analytics } from '@vercel/analytics/react'

export function App() {
  const [open, show] = useState<DialogName | null>(null)
  return (
    <Dialogs.Provider value={{ open, show }}>
      <Symbols />
      <a class="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Strip />
        <Evidence />
        <Demands />
        <Training />
      </main>
      <Footer />
      <Correspondence />
      <Membership />
      <Shift />
      <Analytics />
    </Dialogs.Provider>
  )
}
