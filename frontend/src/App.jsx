import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './AppStyles.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import QuoteRequest from './pages/QuoteRequest';
import { translations } from './translations';

function App() {
  const [language, setLanguage] = useState('fr');
  const t = translations[language];

  return (
    <div className="App">
      <BrowserRouter>
        <Navbar language={language} setLanguage={setLanguage} t={t} />
        <Routes>
          <Route path="/" element={<Home t={t} language={language} />} />
          <Route path="/products" element={<Products t={t} language={language} />} />
          <Route path="/pricing" element={<Pricing t={t} language={language} />} />
          <Route path="/contact" element={<Contact t={t} language={language} />} />
          <Route path="/quote" element={<QuoteRequest t={t} language={language} />} />
        </Routes>
        <Footer t={t} language={language} />
      </BrowserRouter>
    </div>
  );
}

export default App;
