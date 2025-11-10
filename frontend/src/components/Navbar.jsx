import { Link } from 'react-router-dom';
import { useState } from 'react';

const Navbar = ({ language, setLanguage, t }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md fixed w-full z-50 top-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-3xl font-bold text-primary-blue" style={{color: 'var(--primary-blue)'}}>Mon Eau</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-primary-blue transition-colors">
              {t.nav.home}
            </Link>
            <Link to="/products" className="text-gray-700 hover:text-primary-blue transition-colors">
              {t.nav.products}
            </Link>
            <Link to="/pricing" className="text-gray-700 hover:text-primary-blue transition-colors">
              {t.nav.pricing}
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-primary-blue transition-colors">
              {t.nav.contact}
            </Link>
            <Link 
              to="/quote" 
              className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors"
              style={{backgroundColor: 'var(--primary-blue)'}}
            >
              {t.nav.quote}
            </Link>
            
            {/* Language Switcher */}
            <div className="flex space-x-2">
              <button
                onClick={() => setLanguage('fr')}
                className={`px-3 py-1 rounded ${language === 'fr' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                style={language === 'fr' ? {backgroundColor: 'var(--primary-blue)'} : {}}
              >
                FR
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                style={language === 'en' ? {backgroundColor: 'var(--primary-blue)'} : {}}
              >
                EN
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            {/* Language Switcher Mobile */}
            <div className="flex space-x-1">
              <button
                onClick={() => setLanguage('fr')}
                className={`px-2 py-1 text-sm rounded ${language === 'fr' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                style={language === 'fr' ? {backgroundColor: 'var(--primary-blue)'} : {}}
              >
                FR
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-sm rounded ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                style={language === 'en' ? {backgroundColor: 'var(--primary-blue)'} : {}}
              >
                EN
              </button>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-700 hover:text-primary-blue"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <Link to="/" className="block py-2 text-gray-700 hover:text-primary-blue" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.home}
            </Link>
            <Link to="/products" className="block py-2 text-gray-700 hover:text-primary-blue" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.products}
            </Link>
            <Link to="/pricing" className="block py-2 text-gray-700 hover:text-primary-blue" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.pricing}
            </Link>
            <Link to="/contact" className="block py-2 text-gray-700 hover:text-primary-blue" onClick={() => setMobileMenuOpen(false)}>
              {t.nav.contact}
            </Link>
            <Link 
              to="/quote" 
              className="block py-2 px-4 bg-blue-600 text-white rounded-full text-center"
              style={{backgroundColor: 'var(--primary-blue)'}}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.quote}
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
