import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Fonctionalites'
import Pricing from './components/Tarifs'
import Footer from './components/Footer'

function App() {
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#071B49]">
      <Navbar />

      <main>
        <Hero />
        <Features />
        <Pricing />
      </main>

      <Footer />
    </div>
  )
}

export default App