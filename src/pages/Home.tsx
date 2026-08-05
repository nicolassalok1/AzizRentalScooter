import { Hero } from '../components/Hero'
import { Marquee } from '../components/Marquee'
import { Services } from '../components/Services'
import { Advantages } from '../components/Advantages'
import { Fleet } from '../components/Fleet'
import { Reviews } from '../components/Reviews'
import { About } from '../components/About'
import { Location } from '../components/Location'
import { CtaBanner } from '../components/CtaBanner'

export function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <Services />
      <Advantages />
      <Fleet />
      <Reviews />
      <About />
      <Location />
      <CtaBanner />
    </>
  )
}
