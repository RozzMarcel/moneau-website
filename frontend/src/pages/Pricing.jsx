import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Pricing = ({ t, language }) => {
  const [plans, setPlans] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [plansRes, productsRes] = await Promise.all([
        axios.get(`${API}/rental-plans`),
        axios.get(`${API}/products`)
      ]);
      setPlans(plansRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : '';
  };

  const groupPlansByProduct = () => {
    const grouped = {};
    plans.forEach(plan => {
      if (!grouped[plan.product_id]) {
        grouped[plan.product_id] = [];
      }
      grouped[plan.product_id].push(plan);
    });
    return grouped;
  };

  const groupedPlans = groupPlansByProduct();

  return (
    <div className="pt-20">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 py-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">{t.pricing.title}</h1>
          <p className="text-xl">{t.pricing.subtitle}</p>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          ) : (
            <div className="space-y-16">
              {Object.entries(groupedPlans).map(([productId, productPlans]) => (
                <div key={productId}>
                  <h2 className="text-3xl font-bold text-center mb-8" style={{color: 'var(--primary-blue)'}}>
                    {getProductName(productId)}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {productPlans.map((plan) => (
                      <div 
                        key={plan.id} 
                        className={`bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all ${
                          plan.name.includes('Premium') ? 'border-4 border-blue-600 transform md:-translate-y-2' : ''
                        }`}
                      >
                        {plan.name.includes('Premium') && (
                          <div className="bg-blue-600 text-white text-center py-2 font-semibold">
                            {language === 'fr' ? 'Le plus populaire' : 'Most Popular'}
                          </div>
                        )}
                        <div className="p-8">
                          <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                            {plan.name}
                          </h3>
                          <div className="mb-6">
                            <span className="text-5xl font-bold" style={{color: 'var(--primary-blue)'}}>
                              {plan.monthly_price}
                            </span>
                            <span className="text-xl text-gray-600">{t.pricing.perMonth}</span>
                          </div>
                          {plan.setup_fee > 0 && (
                            <p className="text-gray-600 mb-6">
                              {t.pricing.setupFee}: <span className="font-semibold">&euro;{plan.setup_fee}</span>
                            </p>
                          )}
                          <div className="mb-8">
                            <h4 className="font-semibold mb-3" style={{color: 'var(--primary-blue)'}}>
                              {t.pricing.features}:
                            </h4>
                            <ul className="space-y-2">
                              {plan.features_included.map((feature, idx) => (
                                <li key={idx} className="flex items-start text-gray-600">
                                  <svg className="w-6 h-6 mr-2 flex-shrink-0 mt-0.5" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                                  </svg>
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <Link
                            to="/quote"
                            className={`block w-full text-center py-3 rounded-full font-semibold transition-colors ${
                              plan.name.includes('Premium')
                                ? 'bg-blue-600 text-white hover:bg-blue-700'
                                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                            }`}
                            style={plan.name.includes('Premium') ? {backgroundColor: 'var(--primary-blue)'} : {}}
                          >
                            {t.pricing.selectPlan}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-12" style={{color: 'var(--primary-blue)'}}>
            {language === 'fr' ? 'Pourquoi choisir Mon Eau?' : 'Why choose Mon Eau?'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-8 h-8" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'Installation professionnelle' : 'Professional installation'}
              </h3>
              <p className="text-gray-600">
                {language === 'fr' 
                  ? 'Notre équipe expérimentée installe votre système rapidement et efficacement'
                  : 'Our experienced team installs your system quickly and efficiently'}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-8 h-8" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'Maintenance régulière' : 'Regular maintenance'}
              </h3>
              <p className="text-gray-600">
                {language === 'fr'
                  ? 'Entretien et remplacement des filtres inclus dans tous nos plans'
                  : 'Maintenance and filter replacement included in all our plans'}
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-8 h-8" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'Support dédié' : 'Dedicated support'}
              </h3>
              <p className="text-gray-600">
                {language === 'fr'
                  ? 'Notre équipe est toujours disponible pour répondre à vos questions'
                  : 'Our team is always available to answer your questions'}
              </p>
            </div>
          </div>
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
              ? 'Demandez votre devis personnalisé dès aujourd\'hui'
              : 'Request your personalized quote today'}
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

export default Pricing;
