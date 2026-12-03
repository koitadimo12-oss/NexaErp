import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Composants publics
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Fonctionalites'
import Pricing from './components/Tarifs'
import Footer from './components/Footer'
import About from './components/About'
import Advantages from './components/Advantages'
import Modules from './components/Modules'
import CTA from './components/Action'

// Protection des routes
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import Inscription from './pages/Inscription'
import Connexion from './pages/Connexion'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Fournisseurs from './pages/Fournisseurs'
import Categories from './pages/Categories'
import Products from './pages/Products'
import StockPage from './pages/Stock'
import Ventes from './pages/vente'

// Page d'accueil publique.
function Accueil() {
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#071B49]">
      <Navbar />

      <main>
        <Hero />
        <About />
        <Features />
        <Advantages />
        <Modules />
        <Pricing />
        <CTA />
      </main>

      <Footer />
    </div>
  )
}

// Configure les routes de l'application.
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/connexion" element={<Connexion />} />

        {/* Routes protégées */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/fournisseurs" element={<Fournisseurs />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/products" element={<Products />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/ventes" element={<Ventes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App