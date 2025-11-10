import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Home = ({ t, language }) => {
  const [stats, setStats] = useState({
    installations: 0,
    bottles: 0,
    liters: 0,
    savings: 0
  });

  // Animate counters
  useEffect(() => {
    const targets = {
      installations: 500,
      bottles: 250,
      liters: 5,
      savings: 100
    };

    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      setStats({
        installations: Math.floor(targets.installations * progress),
        bottles: Math.floor(targets.bottles * progress),
        liters: Math.floor(targets.liters * progress),
        savings: Math.floor(targets.savings * progress)
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        setStats(targets);
      }
    }, interval);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section 
        className="relative h-screen flex items-center justify-center bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 119, 190, 0.3), rgba(0, 74, 124, 0.3)), url('https://moneau.info/wp-content/uploads/2023/05/cosmic-timetraveler-ALXBUzVcruQ-unsplash-scaled.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="text-center text-white px-4 max-w-4xl">
          <h2 className="text-4xl md:text-5xl font-light mb-4 lowercase">pure & mineralised water</h2>
          <h2 className="text-2xl md:text-3xl font-light mb-12 lowercase">designed and made in monaco</h2>
          
          <div className="space-y-3 mb-12">
            <p className="text-xl md:text-2xl">99.9% of impurities removed</p>
            <p className="text-xl md:text-2xl">naturally rich in magnesium</p>
            <p className="text-xl md:text-2xl">enhanced with essential minerals</p>
          </div>

          <Link 
            to="/quote" 
            className="inline-block bg-white text-blue-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Request Quote
          </Link>
        </div>
      </section>

      {/* About Mon Eau Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{color: 'var(--primary-blue)'}}>
              Mon Eau – Pure & Mineralised Water, Made in Monaco
            </h2>
            <p className="text-2xl text-gray-600 italic">
              The Essence of Monaco, Refined in Every Drop
            </p>
          </div>

          <div className="space-y-8 text-lg text-gray-700 leading-relaxed">
            <p>
              Mon Eau delivers the art of pure, mineralised water to homes, offices, restaurants, and events throughout Monaco.
              Our filtration technology — designed, developed, and perfected locally — transforms ordinary tap water into something extraordinary: pure, balanced, and naturally enriched.
            </p>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                Developed and Engineered in Monaco
              </h3>
              <p>
                The Mon Eau system was created entirely in Monaco by engineers who studied nature's own purification cycle.
                Our process removes unwanted particles, chlorine, and contaminants, then reintroduces carefully selected minerals for optimal taste and wellness.
                Every filtration stage serves a purpose — delivering water that is light, fresh, and alive with natural goodness.
              </p>
            </div>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                The Science, Simplified
              </h3>
              <p>
                Mon Eau systems combine advanced micro-filtration with precision ion-balancing technology.
                Each drop passes through our locally developed mineralisation chamber, where essential elements like calcium and magnesium are restored — recreating the purity and flavour of natural spring water, delivered straight from your tap.
              </p>
            </div>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                Sustainable by Design
              </h3>
              <p>
                Mon Eau is built for a cleaner Monaco.
                By eliminating bottled water, we reduce plastic waste, transport emissions, and storage needs.
                Our systems are long-life, energy-efficient, and fully maintained by our Monaco service team.
              </p>
            </div>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                For Every Space
              </h3>
              <p>
                Whether at home, at work, or in hospitality, Mon Eau adapts seamlessly.
                Choose between rental or purchase options with full installation and local support.
              </p>
            </div>

            <div className="mt-12 text-center">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--primary-blue)'}}>
                A Monaco Standard
              </h3>
              <p className="text-xl font-semibold">
                Pure. Mineralised. Engineered in Monaco.
              </p>
              <p className="mt-4">
                Experience water designed, developed, and perfected in the Principality — for those who value wellness, quality, and local excellence.
              </p>
              <div className="mt-8">
                <Link 
                  to="/contact"
                  className="inline-block bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transition-colors"
                  style={{backgroundColor: 'var(--primary-blue)'}}
                >
                  Contact Us
                </Link>
                <p className="mt-4 text-gray-600">
                  For installations, service, or partnership inquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Water Purification Process Section */}
      <section className="py-20" style={{backgroundColor: 'var(--light-blue)'}}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12" style={{color: 'var(--primary-blue)'}}>
            Our Purification & Mineralisation Process
          </h2>
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            <img 
              src="/moneau-process.png" 
              alt="Mon Eau Purification Process" 
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20" style={{backgroundColor: 'var(--gray-light)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 lowercase" style={{color: 'var(--primary-blue)'}}>
            water distribution systems
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Domestic */}
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <div 
                className="h-96 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 119, 190, 0.3)), url('https://moneau.info/wp-content/uploads/2023/05/mali-desha-OSEMvBFAIms-unsplash-scaled.jpg')`
                }}
              >
                <div className="h-full flex flex-col justify-end p-8 text-white">
                  <h3 className="text-3xl font-bold mb-4 lowercase">domestic systems</h3>
                  <Link 
                    to="/products?category=domestic"
                    className="inline-block bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors w-fit lowercase"
                  >
                    shop
                  </Link>
                </div>
              </div>
            </div>

            {/* Commercial */}
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <div 
                className="h-96 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 119, 190, 0.3)), url('https://moneau.info/wp-content/uploads/2023/05/gabin-vallet-XUn7yMZH2yg-unsplash-scaled.jpg')`
                }}
              >
                <div className="h-full flex flex-col justify-end p-8 text-white">
                  <h3 className="text-3xl font-bold mb-4 lowercase">commercial systems</h3>
                  <Link 
                    to="/products?category=commercial"
                    className="inline-block bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors w-fit lowercase"
                  >
                    shop
                  </Link>
                </div>
              </div>
            </div>

            {/* Restaurant */}
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <div 
                className="h-96 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 119, 190, 0.3)), url('https://moneau.info/wp-content/uploads/2023/05/rodeo-project-management-software-ONe-snuCaqQ-unsplash-scaled.jpg')`
                }}
              >
                <div className="h-full flex flex-col justify-end p-8 text-white">
                  <h3 className="text-3xl font-bold mb-4 lowercase">restaurant systems</h3>
                  <Link 
                    to="/products?category=restaurant"
                    className="inline-block bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors w-fit lowercase"
                  >
                    shop
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {/* Antioxidants */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>Full of Natural Antioxidants</h3>
              <p className="text-gray-600">Mon Eau's Monaco-developed filtration system doesn't just purify water — it enhances it. Our process ionises and mineralises each drop, creating naturally antioxidant-rich water that supports balance and wellbeing every day.</p>
            </div>

            {/* Magnesium */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>Magnesium-Rich Taste</h3>
              <p className="text-gray-600">Love great coffee? So do we. Our magnesium-balanced water extracts the finest aromas and textures from your coffee beans, giving every cup a smoother, richer flavour — right from your tap.</p>
            </div>

            {/* Power */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>Engineered for Everyday Wellness</h3>
              <p className="text-gray-600">Designed and perfected in Monaco, the Mon Eau system delivers the ideal balance of purity and minerals for natural hydration and comfort. Clean, refreshing, and perfectly balanced — for work, home, and hospitality.</p>
            </div>

            {/* Hydration */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 3.636a1 1 0 010 1.414 7 7 0 000 9.9 1 1 0 11-1.414 1.414 9 9 0 010-12.728 1 1 0 011.414 0zm9.9 0a1 1 0 011.414 0 9 9 0 010 12.728 1 1 0 11-1.414-1.414 7 7 0 000-9.9 1 1 0 010-1.414zM7.879 6.464a1 1 0 010 1.414 3 3 0 000 4.243 1 1 0 11-1.415 1.414 5 5 0 010-7.07 1 1 0 011.415 0zm4.242 0a1 1 0 011.415 0 5 5 0 010 7.072 1 1 0 01-1.415-1.415 3 3 0 000-4.242 1 1 0 010-1.415zM10 9a1 1 0 011 1v.01a1 1 0 11-2 0V10a1 1 0 011-1z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>Naturally Alkaline Hydration</h3>
              <p className="text-gray-600">Mon Eau water maintains an ideal alkaline pH, improving absorption and hydration efficiency. Each litre hydrates more effectively than regular tap water, helping you feel revitalised and refreshed.</p>
            </div>

            {/* Filtered */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>Filtered — and Enriched</h3>
              <p className="text-gray-600">We remove impurities, not goodness. Our Monaco-engineered process retains essential minerals like calcium and magnesium, then gently re-mineralises the water for perfect balance and taste.</p>
            </div>

            {/* Maintenance */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>Maintained by Our Monaco Team</h3>
              <p className="text-gray-600">Join Mon Eau and enjoy effortless service. We install, test, and maintain every system locally — keeping your water as pure and efficient as the day it was installed.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20" style={{backgroundColor: 'var(--gray-light)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 lowercase" style={{color: 'var(--primary-blue)'}}>
            process to filter and enrich tap water without waste
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                1
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>Step 1</h3>
              <p className="text-gray-600 lowercase">choose your system for work or home</p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                2
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>Step 2</h3>
              <p className="text-gray-600 lowercase">we will provide you with a quote and installation date</p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                3
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>Step 3</h3>
              <p className="text-gray-600 lowercase">Our team will install your system</p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                4
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>Step 4</h3>
              <p className="text-gray-600 lowercase">Cheers!</p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link 
              to="/quote"
              className="inline-block bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transition-colors"
              style={{backgroundColor: 'var(--primary-blue)'}}
            >
              {t.nav.quote}
            </Link>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="aspect-video rounded-2xl overflow-hidden shadow-2xl">
            <iframe 
              className="w-full h-full"
              src="https://www.youtube.com/embed/FeXP7SxCKKE?controls=0&rel=0" 
              title="Mon Eau Water" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
