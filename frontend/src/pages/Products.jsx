import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';

const API = '/api';

const Products = ({ t, language }) => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const fetchProducts = async () => {
    try {
      const url = selectedCategory === 'all' 
        ? `${API}/products` 
        : `${API}/products?category=${selectedCategory}`;
      const response = await axios.get(url);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProductImage = (category) => {
    const images = {
      domestic: 'https://moneau.info/wp-content/uploads/2023/05/mali-desha-OSEMvBFAIms-unsplash-scaled.jpg',
      commercial: 'https://moneau.info/wp-content/uploads/2023/05/gabin-vallet-XUn7yMZH2yg-unsplash-scaled.jpg',
      restaurant: 'https://moneau.info/wp-content/uploads/2023/05/rodeo-project-management-software-ONe-snuCaqQ-unsplash-scaled.jpg'
    };
    return images[category] || images.domestic;
  };

  const getCategoryName = (category) => {
    const names = {
      domestic: t.categories.domestic,
      commercial: t.categories.commercial,
      restaurant: t.categories.restaurant
    };
    return names[category] || category;
  };

  return (
    <div className="pt-20">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 py-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4 lowercase">{t.nav.products}</h1>
          <p className="text-xl lowercase">{t.categories.title}</p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="bg-white py-8 shadow-md sticky top-20 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-6 py-2 rounded-full font-semibold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              style={selectedCategory === 'all' ? {backgroundColor: 'var(--primary-blue)'} : {}}
            >
              {language === 'fr' ? 'Tous' : 'All'}
            </button>
            <button
              onClick={() => setSelectedCategory('domestic')}
              className={`px-6 py-2 rounded-full font-semibold transition-colors lowercase ${
                selectedCategory === 'domestic'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              style={selectedCategory === 'domestic' ? {backgroundColor: 'var(--primary-blue)'} : {}}
            >
              {t.categories.domestic}
            </button>
            <button
              onClick={() => setSelectedCategory('commercial')}
              className={`px-6 py-2 rounded-full font-semibold transition-colors lowercase ${
                selectedCategory === 'commercial'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              style={selectedCategory === 'commercial' ? {backgroundColor: 'var(--primary-blue)'} : {}}
            >
              {t.categories.commercial}
            </button>
            <button
              onClick={() => setSelectedCategory('restaurant')}
              className={`px-6 py-2 rounded-full font-semibold transition-colors lowercase ${
                selectedCategory === 'restaurant'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              style={selectedCategory === 'restaurant' ? {backgroundColor: 'var(--primary-blue)'} : {}}
            >
              {t.categories.restaurant}
            </button>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-gray-600">{language === 'fr' ? 'Aucun produit trouvé' : 'No products found'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow">
                  <div 
                    className="h-64 bg-cover bg-center"
                    style={{
                      backgroundImage: `url('${product.image_url || getProductImage(product.category)}')`
                    }}
                  />
                  <div className="p-6">
                    <div className="text-sm text-blue-600 font-semibold mb-2 uppercase">
                      {getCategoryName(product.category)}
                    </div>
                    <h3 className="text-2xl font-bold mb-3" style={{color: 'var(--dark-blue)'}}>
                      {product.name}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {product.description}
                    </p>
                    <div className="mb-4">
                      <h4 className="font-semibold mb-2" style={{color: 'var(--primary-blue)'}}>
                        {language === 'fr' ? 'Caractéristiques:' : 'Features:'}
                      </h4>
                      <ul className="space-y-1">
                        {product.features.slice(0, 3).map((feature, idx) => (
                          <li key={idx} className="text-sm text-gray-600 flex items-start">
                            <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                            </svg>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link
                      to="/quote"
                      className="block w-full text-center bg-blue-600 text-white py-3 rounded-full font-semibold hover:bg-blue-700 transition-colors"
                      style={{backgroundColor: 'var(--primary-blue)'}}
                    >
                      {t.nav.quote}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            {language === 'fr' ? 'Prêt à commencer?' : 'Ready to get started?'}
          </h2>
          <p className="text-xl mb-8">
            {language === 'fr' 
              ? 'Contactez-nous dès aujourd\'hui pour obtenir un devis personnalisé'
              : 'Contact us today to get a personalized quote'}
          </p>
          <Link
            to="/quote"
            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            {t.nav.quote}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Products;
