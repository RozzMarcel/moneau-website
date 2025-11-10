import { Link } from 'react-router-dom';
import { useState } from 'react';

const Navbar = ({ language, setLanguage, t }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md fixed w-full z-50 top-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" height="40" viewBox="0 0 94.51 138.03" width="40">
              <g>
                <path d="m23.73,132.4s.08.04.13.07c.54.28,1.09.54,1.65.79.14.07.28.14.43.2.54.24,1.08.47,1.62.69.15.06.31.13.46.19.58.23,1.16.45,1.74.66.11.04.22.08.34.12.63.22,1.26.43,1.9.62.06.02.13.04.19.06.68.2,1.36.4,2.05.57.03,0,.05.01.08.02.71.18,1.42.35,2.13.5.02,0,.03,0,.05.01.71.15,1.43.28,2.15.41.04,0,.07.01.11.02.68.11,1.37.21,2.06.3.09.01.19.02.28.03.62.07,1.25.14,1.88.19.18.01.36.03.54.04.53.04,1.07.07,1.61.09.29.01.59.02.88.03.42.01.84.02,1.26.02s.84,0,1.26-.02c.29,0,.59-.02.88-.03.54-.02,1.07-.05,1.61-.09.18-.01.36-.03.54-.04.63-.05,1.25-.11,1.88-.19.09-.01.19-.02.28-.03.69-.09,1.38-.18,2.06-.3.04,0,.07-.01.11-.02.72-.12,1.44-.26,2.15-.41.02,0,.03,0,.05-.01.72-.15,1.43-.32,2.13-.5.03,0,.05-.01.08-.02.69-.18,1.37-.37,2.05-.57.06-.02.12-.04.18-.06.64-.2,1.28-.4,1.91-.62.11-.04.22-.08.34-.12.58-.21,1.17-.43,1.74-.66.15-.06.31-.13.46-.19.54-.22,1.09-.45,1.62-.69.14-.07.28-.13.43-.2.55-.26,1.1-.52,1.65-.79.04-.02.08-.04.12-.07,7.86-4.04,14.51-10.14,18.82-17.97l.41-.74c5.9-11.27,6.24-24.74-.38-36.77L47.25,0,4.89,76.92c-6.62,12.03-6.28,25.5-.39,36.77l.41.74c4.31,7.83,10.96,13.93,18.82,17.97" style={{fill: '#009fe3'}} />
              </g>
            </svg>
            <span className="text-3xl font-bold" style={{color: '#009fe3'}}>Mon Eau</span>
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
