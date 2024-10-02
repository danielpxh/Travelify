import NavigationBar from '@/components/header/Header'
import Footer from '@/components/footer/Footer'
import Hero from '@/components/hero/Hero'


export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <NavigationBar />
      <main className="flex-grow">
        <Hero />
        <Footer />
      </main>
    </div>
  )
}