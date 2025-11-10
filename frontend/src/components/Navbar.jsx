import { Link } from 'react-router-dom';
import { useState } from 'react';

const Navbar = ({ language, setLanguage, t }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="shadow-md fixed w-full z-50 top-0" style={{
      backgroundImage: 'url(/moneau-logo-banner.png)',
      backgroundSize: 'cover',
      backgroundPosition: 'center'
    }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img 
              src="https://customer-assets.emergentagent.com/job_moneau-products/artifacts/my9sf93n_image.png" 
              alt="Mon Eau" 
              className="h-12 md:h-14"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-white hover:text-blue-400 transition-colors">
              Home
            </Link>
            <Link to="/products" className="text-white hover:text-blue-400 transition-colors">
              Products
            </Link>
            <Link to="/pricing" className="text-white hover:text-blue-400 transition-colors">
              Pricing
            </Link>
            <Link to="/contact" className="text-white hover:text-blue-400 transition-colors">
              Contact
            </Link>
            <Link 
              to="/quote" 
              className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors"
              style={{backgroundColor: 'var(--primary-blue)'}}
            >
              Request Quote
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white hover:text-blue-400"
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
        <div className="md:hidden bg-gray-800 border-t border-gray-700">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <Link to="/" className="block py-2 text-white hover:text-blue-400" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>
            <Link to="/products" className="block py-2 text-white hover:text-blue-400" onClick={() => setMobileMenuOpen(false)}>
              Products
            </Link>
            <Link to="/pricing" className="block py-2 text-white hover:text-blue-400" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </Link>
            <Link to="/contact" className="block py-2 text-white hover:text-blue-400" onClick={() => setMobileMenuOpen(false)}>
              Contact
            </Link>
            <Link 
              to="/quote" 
              className="block py-2 px-4 bg-blue-600 text-white rounded-full text-center"
              style={{backgroundColor: 'var(--primary-blue)'}}
              onClick={() => setMobileMenuOpen(false)}
            >
              Request Quote
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
