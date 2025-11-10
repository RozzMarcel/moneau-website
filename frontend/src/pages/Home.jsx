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
          backgroundImage: `linear-gradient(rgba(0, 119, 190, 0.7), rgba(0, 74, 124, 0.7)), url('https://moneau.info/wp-content/uploads/2023/05/cosmic-timetraveler-ALXBUzVcruQ-unsplash-scaled.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="text-center text-white px-4 max-w-4xl">
          <h1 className="text-6xl md:text-8xl font-bold mb-2 uppercase tracking-wider">MON EAU</h1>
          <p className="text-2xl md:text-3xl mb-8 font-light">Made in Monaco</p>
          
          <h2 className="text-4xl md:text-5xl font-light mb-4 lowercase">pure & enriched</h2>
          <h2 className="text-3xl md:text-4xl font-light mb-12 lowercase">water distribution systems</h2>
          
          <div className="space-y-3 mb-12">
            <p className="text-xl md:text-2xl lowercase">99.9% impurities removed</p>
            <p className="text-xl md:text-2xl lowercase">rich in magnesium</p>
            <p className="text-xl md:text-2xl lowercase">rich in nutrients & antioxidants</p>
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
              {language === 'fr' ? 'Mon Eau – Pure & Minéralisée, Made in Monaco' : 'Mon Eau – Pure & Mineralised Water, Made in Monaco'}
            </h2>
            <p className="text-2xl text-gray-600 italic">
              {language === 'fr' ? 'L\'Essence de Monaco, Raffinée en Chaque Goutte' : 'The Essence of Monaco, Refined in Every Drop'}
            </p>
          </div>

          <div className="space-y-8 text-lg text-gray-700 leading-relaxed">
            <p>
              {language === 'fr' 
                ? 'Mon Eau apporte l\'art de l\'eau pure et minéralisée aux maisons, bureaux, restaurants et événements à travers Monaco. Notre technologie de filtration développée localement transforme l\'eau ordinaire en quelque chose d\'exceptionnel — pure, équilibrée et naturellement minéralisée.'
                : 'Mon Eau brings the art of pure, mineralised water to homes, offices, restaurants, and events across Monaco. Our locally developed filtration technology transforms ordinary water into something exceptional — pure, balanced, and naturally mineralised.'}
            </p>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'Développé et Conçu à Monaco' : 'Developed and Engineered in Monaco'}
              </h3>
              <p>
                {language === 'fr'
                  ? 'Le processus de filtration Mon Eau a été conçu et perfectionné à Monaco. Nos ingénieurs ont créé un système qui reflète le cycle de purification naturel de la Terre — éliminant les particules indésirables et le chlore, tout en réintroduisant des minéraux soigneusement sélectionnés pour le goût et le bien-être. Chaque étape de filtration a un but, produisant une eau légère, fraîche et pleine de vie.'
                  : 'The Mon Eau filtration process was designed and perfected in Monaco. Our engineers created a system that mirrors the Earth\'s natural purification cycle — removing unwanted particles and chlorine, while re-introducing carefully selected minerals for taste and wellbeing. Every stage of filtration has a purpose, producing water that is light, fresh, and full of life.'}
              </p>
            </div>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'La Science, Simplifiée' : 'The Science, Simplified'}
              </h3>
              <p>
                {language === 'fr'
                  ? 'Les systèmes Mon Eau utilisent des étapes avancées de micro-filtration et d\'équilibrage ionique pour affiner la composition de l\'eau. Chaque goutte passe par une chambre de minéralisation développée localement qui restaure des éléments essentiels comme le calcium et le magnésium, recréant la sensation et la saveur de l\'eau de source naturelle — directement de votre robinet.'
                  : 'Mon Eau systems use advanced micro-filtration and ion-balancing stages to refine the water\'s composition. Each drop passes through a locally developed mineralisation chamber that restores essential elements like calcium and magnesium, recreating the feel and flavour of natural spring water — straight from your tap.'}
              </p>
            </div>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'Durable par Conception' : 'Sustainable by Design'}
              </h3>
              <p>
                {language === 'fr'
                  ? 'Mon Eau est conçu pour un Monaco plus propre. En éliminant l\'eau en bouteille, nous réduisons les déchets plastiques, les émissions de transport et les besoins de stockage. Nos systèmes sont durables, économes en énergie et entièrement entretenus par notre équipe de service Monaco.'
                  : 'Mon Eau is built for a cleaner Monaco. By eliminating bottled water, we reduce plastic waste, transport emissions, and storage needs. Our systems are long-life, energy-efficient, and fully maintained by our Monaco service team.'}
              </p>
            </div>

            <div className="mt-12">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>
                {language === 'fr' ? 'Pour Chaque Espace' : 'For Every Space'}
              </h3>
              <p>
                {language === 'fr'
                  ? 'Que ce soit à la maison, au travail ou dans l\'hôtellerie, Mon Eau s\'adapte parfaitement. Choisissez entre des options de location ou d\'achat avec installation complète et support local.'
                  : 'Whether at home, at work, or in hospitality, Mon Eau adapts seamlessly. Choose between rental or purchase options with full installation and local support.'}
              </p>
            </div>

            <div className="mt-12 text-center">
              <h3 className="text-3xl font-bold mb-4" style={{color: 'var(--primary-blue)'}}>
                {language === 'fr' ? 'Un Standard Monégasque' : 'A Monaco Standard'}
              </h3>
              <p className="text-xl font-semibold">
                {language === 'fr' 
                  ? 'Pure. Minéralisée. Made in Monaco.'
                  : 'Pure. Mineralised. Made in Monaco.'}
              </p>
              <p className="mt-4">
                {language === 'fr'
                  ? 'Découvrez l\'eau conçue, développée et perfectionnée dans la Principauté.'
                  : 'Experience water designed, developed, and perfected in the Principality.'}
              </p>
              <div className="mt-8">
                <Link 
                  to="/contact"
                  className="inline-block bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transition-colors"
                  style={{backgroundColor: 'var(--primary-blue)'}}
                >
                  {language === 'fr' ? 'Contactez-nous' : 'Contact Us'}
                </Link>
                <p className="mt-4 text-gray-600">
                  {language === 'fr' 
                    ? 'Pour les installations, le service ou les demandes de partenariat.'
                    : 'For installations, service, or partnership inquiries.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20" style={{backgroundColor: 'var(--gray-light)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 lowercase" style={{color: 'var(--primary-blue)'}}>
            {t.categories.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Domestic */}
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <div 
                className="h-96 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 119, 190, 0.7)), url('https://moneau.info/wp-content/uploads/2023/05/mali-desha-OSEMvBFAIms-unsplash-scaled.jpg')`
                }}
              >
                <div className="h-full flex flex-col justify-end p-8 text-white">
                  <h3 className="text-3xl font-bold mb-4 lowercase">{t.categories.domestic}</h3>
                  <Link 
                    to="/products?category=domestic"
                    className="inline-block bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors w-fit lowercase"
                  >
                    {t.categories.shopButton}
                  </Link>
                </div>
              </div>
            </div>

            {/* Commercial */}
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <div 
                className="h-96 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 119, 190, 0.7)), url('https://moneau.info/wp-content/uploads/2023/05/gabin-vallet-XUn7yMZH2yg-unsplash-scaled.jpg')`
                }}
              >
                <div className="h-full flex flex-col justify-end p-8 text-white">
                  <h3 className="text-3xl font-bold mb-4 lowercase">{t.categories.commercial}</h3>
                  <Link 
                    to="/products?category=commercial"
                    className="inline-block bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors w-fit lowercase"
                  >
                    {t.categories.shopButton}
                  </Link>
                </div>
              </div>
            </div>

            {/* Restaurant */}
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <div 
                className="h-96 bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 119, 190, 0.7)), url('https://moneau.info/wp-content/uploads/2023/05/rodeo-project-management-software-ONe-snuCaqQ-unsplash-scaled.jpg')`
                }}
              >
                <div className="h-full flex flex-col justify-end p-8 text-white">
                  <h3 className="text-3xl font-bold mb-4 lowercase">{t.categories.restaurant}</h3>
                  <Link 
                    to="/products?category=restaurant"
                    className="inline-block bg-white text-blue-600 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors w-fit lowercase"
                  >
                    {t.categories.shopButton}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20" style={{backgroundColor: 'var(--light-blue)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold mb-2" style={{color: 'var(--primary-blue)'}}>{stats.installations}+</div>
              <p className="text-gray-700">{t.stats.installations}</p>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2" style={{color: 'var(--primary-blue)'}}>{stats.bottles}k</div>
              <p className="text-gray-700">{t.stats.bottles}</p>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2" style={{color: 'var(--primary-blue)'}}>{stats.liters}million</div>
              <p className="text-gray-700">{t.stats.liters}</p>
            </div>
            <div>
              <div className="text-5xl font-bold mb-2" style={{color: 'var(--primary-blue)'}}>&euro;{stats.savings}k</div>
              <p className="text-gray-700">{t.stats.savings}</p>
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
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>{t.benefits.antioxidants.title}</h3>
              <p className="text-gray-600">{t.benefits.antioxidants.description}</p>
            </div>

            {/* Magnesium */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>{t.benefits.magnesium.title}</h3>
              <p className="text-gray-600">{t.benefits.magnesium.description}</p>
            </div>

            {/* Power */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>{t.benefits.power.title}</h3>
              <p className="text-gray-600">{t.benefits.power.description}</p>
            </div>

            {/* Hydration */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 3.636a1 1 0 010 1.414 7 7 0 000 9.9 1 1 0 11-1.414 1.414 9 9 0 010-12.728 1 1 0 011.414 0zm9.9 0a1 1 0 011.414 0 9 9 0 010 12.728 1 1 0 11-1.414-1.414 7 7 0 000-9.9 1 1 0 010-1.414zM7.879 6.464a1 1 0 010 1.414 3 3 0 000 4.243 1 1 0 11-1.415 1.414 5 5 0 010-7.07 1 1 0 011.415 0zm4.242 0a1 1 0 011.415 0 5 5 0 010 7.072 1 1 0 01-1.415-1.415 3 3 0 000-4.242 1 1 0 010-1.415zM10 9a1 1 0 011 1v.01a1 1 0 11-2 0V10a1 1 0 011-1z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>{t.benefits.hydration.title}</h3>
              <p className="text-gray-600">{t.benefits.hydration.description}</p>
            </div>

            {/* Filtered */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>{t.benefits.filtered.title}</h3>
              <p className="text-gray-600">{t.benefits.filtered.description}</p>
            </div>

            {/* Maintenance */}
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{backgroundColor: 'var(--light-blue)'}}>
                <svg className="w-10 h-10" style={{color: 'var(--primary-blue)'}} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4" style={{color: 'var(--dark-blue)'}}>{t.benefits.maintenance.title}</h3>
              <p className="text-gray-600">{t.benefits.maintenance.description}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20" style={{backgroundColor: 'var(--gray-light)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 lowercase" style={{color: 'var(--primary-blue)'}}>
            {t.process.title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                1
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>{t.process.step1.title}</h3>
              <p className="text-gray-600 lowercase">{t.process.step1.description}</p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                2
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>{t.process.step2.title}</h3>
              <p className="text-gray-600 lowercase">{t.process.step2.description}</p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                3
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>{t.process.step3.title}</h3>
              <p className="text-gray-600 lowercase">{t.process.step3.description}</p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{backgroundColor: 'var(--primary-blue)'}}>
                4
              </div>
              <h3 className="text-2xl font-bold mb-3 lowercase" style={{color: 'var(--dark-blue)'}}>{t.process.step4.title}</h3>
              <p className="text-gray-600 lowercase">{t.process.step4.description}</p>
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
