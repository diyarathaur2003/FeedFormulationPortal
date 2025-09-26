import React, { useRef } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { useNavigate } from 'react-router';
import logo from '../assets/images/logo.png';
import fishImage from '../assets/images/marine.jpg';
import nusealab from '../assets/images/nusealab.png';

const Home = () => {
  const navigate = useNavigate();
  const aboutRef = useRef(null);
  
  const scrollToSection = (ref) => {
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="home-page" style={{ background: 'linear-gradient(to bottom, #f5f9fc 0%, #e0f2fb 100%)' }}>
      {/* Hero Section */}
      <div className="hero-section" style={{ 
        background: 'linear-gradient(135deg, #0a4d6b 0%, #1a86b3 100%)',
        borderRadius: '0 0 2rem 2rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Wave decoration */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '100px',
          backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1440 320\'%3E%3Cpath fill=\'%23e0f2fb\' fill-opacity=\'1\' d=\'M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z\'%3E%3C/path%3E%3C/svg%3E")',
          backgroundRepeat: 'repeat-x',
          backgroundSize: '1440px 100px'
        }}></div>
        
        <div className="container px-5">
          <div className='flex align-items-center justify-content-between'>
            <div className="flex flex-column align-items-start my-5">
              <span className="text-2xl sm:text-2xl md:text-4xl lg:text-5xl font-medium text-white">
                Feed Formulation Portal
              </span>
              <span className="text-base sm:text-sm md:text-base text-white mt-3">
                Optimize your aquaculture nutrition with our advanced feed formulation platform
              </span>
              <div className="flex justify-content-center lg:justify-content-start mt-5">
                <Button 
                  label="Get Started" 
                  icon="pi pi-arrow-right" 
                  className="p-button-rounded mr-3"
                  onClick={() => navigate('/sign-up')}
                  style={{ background: 'white', color: '#0a4d6b', border: 'none' }}
                  iconPos="right" 
                />
                <Button 
                  label="Learn More" 
                  className="p-button-rounded p-button-outlined"
                  onClick={() => scrollToSection(aboutRef)}
                  style={{ borderColor: 'white', color: 'white' }}
                  iconPos="right" 
                />
              </div>
            </div>
            <div className='flex justify-content-end'>
              <img 
                src={logo} alt="Logo" 
                style={{
                  maxWidth: '180px',
                  width: '100%',
                  height: 'auto',
                  filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))'
                }} 
              />
            </div>
          </div>
        </div>
        <img src={fishImage} alt='Hero' className="w-full h-auto block" style={{ borderBottom: '4px solid #0a4d6b' }} />
      </div>

      {/* About Section */}
      <div ref={aboutRef} className="about-section pt-8 pb-6" id="about">
        <div className="mx-auto border-round-lg text-center px-6 py-5 w-11" style={{ 
          backgroundColor: '#e0f2fb',
          border: '2px solid #1a86b3',
          boxShadow: '0 4px 12px rgba(26, 134, 179, 0.2)'
        }}>
            <div>
              <h2 className="text-xl sm:text-xl md:text-3xl lg:text-4xl font-semibold mb-5" style={{ color: '#0a4d6b' }}>About Feed Formulation Portal</h2>
              <p className="text-gray-700 line-height-3 mb-4 text-base sm:text-sm md:text-base lg:text-lg">
                The Feed Formulation Portal is a comprehensive tool designed for aquaculture nutritionists, 
                feed manufacturers, and researchers. Our platform helps optimize feed formulations for various 
                aquaculture species based on nutritional requirements, ingredient availability, and cost considerations.
              </p>
              <p className="text-gray-700 line-height-3 mb-4 text-base sm:text-sm md:text-base lg:text-lg">
                Developed by industry experts and nutritional scientists, our portal combines advanced algorithms 
                with a user-friendly interface to simplify the complex process of feed formulation.
              </p>
            </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section pt-3 pb-5" id="features">
        <div className="container mx-auto">
          <h2 className="text-xl sm:text-xl md:text-3xl lg:text-4xl font-semibold mb-5 text-center" style={{ color: '#0a4d6b' }}>Key Features</h2>
          <div className="grid grid-nogutter">
            <div className="col-12 md:col-6 lg:col-3 p-3">
              <Card className="h-full shadow-2 hover:shadow-4 transition-duration-300 cursor-pointer" style={{ borderTop: '4px solid #1a86b3' }}>
                <div className="text-center">
                  <i className="pi pi-fish text-5xl mb-3" style={{ color: '#1a86b3' }}></i>
                  <h3 className="text-xl sm:text-base md:text-md lg:text-xl font-semibold mb-2">Feed Formulation</h3>
                  <p className="text-gray-600 line-height-3">
                    Create optimal feed formulations for different species with precise nutritional balance.
                  </p>
                </div>
              </Card>
            </div>
            <div className="col-12 md:col-6 lg:col-3 p-3">
              <Card className="h-full shadow-2 hover:shadow-4 transition-duration-300 cursor-pointer" style={{ borderTop: '4px solid #1a86b3' }}>
                <div className="text-center">
                  <i className="pi pi-list text-5xl mb-3" style={{ color: '#1a86b3' }}></i>
                  <h3 className="text-xl sm:text-base md:text-md lg:text-xl font-semibold mb-2">Ingredient Library</h3>
                  <p className="text-gray-600 line-height-3">
                    Access a comprehensive database of ingredients with detailed nutritional profiles.
                  </p>
                </div>
              </Card>
            </div>
            <div className="col-12 md:col-6 lg:col-3 p-3">
              <Card className="h-full shadow-2 hover:shadow-4 transition-duration-300 cursor-pointer" style={{ borderTop: '4px solid #1a86b3' }}>
                <div className="text-center">
                  <i className="pi pi-chart-line text-5xl mb-3" style={{ color: '#1a86b3' }}></i>
                  <h3 className="text-xl sm:text-base md:text-md lg:text-xl font-semibold mb-2">Analysis Tools</h3>
                  <p className="text-gray-600 line-height-3">
                    Analyze nutritional content, cost efficiency, and optimization opportunities.
                  </p>
                </div>
              </Card>
            </div>
            <div className="col-12 md:col-6 lg:col-3 p-3">
              <Card className="h-full shadow-2 hover:shadow-4 transition-duration-300 cursor-pointer" style={{ borderTop: '4px solid #1a86b3' }}>
                <div className="text-center">
                  <i className="pi pi-file-pdf text-5xl mb-3" style={{ color: '#1a86b3' }}></i>
                  <h3 className="text-xl sm:text-base md:text-md lg:text-xl font-semibold mb-2">Export & Reports</h3>
                  <p className="text-gray-600 line-height-3">
                    Generate and export comprehensive reports in multiple formats for your records.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-content-center mt-5 mb-8 mx-7">
        <img src={nusealab} alt="Nusealab" className="w-full max-w-full h-auto border-round-3xl" style={{ border: '4px solid #1a86b3' }} />
      </div>

      {/* Call-to-Action Section */}
      <div className="cta-section py-8 px-4 text-center" style={{ 
        background: 'linear-gradient(135deg, #0a4d6b 0%, #1a86b3 100%)',
        padding: '4rem 2rem',
        color: 'white',
        borderRadius: '2rem 2rem 0 0',
        marginTop: '2rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Bubble decorations */}
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          animation: 'float 6s ease-in-out infinite'
        }}></div>
        <div style={{
          position: 'absolute',
          top: '60%',
          right: '15%',
          width: '30px',
          height: '30px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          animation: 'float 8s ease-in-out infinite'
        }}></div>
        
        <div className="container mx-auto" style={{ position: 'relative', zIndex: 1 }}>
          <h2 className="text-4xl font-bold mb-4">Ready to Optimize Your Feed Formulations?</h2>
          <p className="text-xl mb-6 line-height-3">
            Join today and take your aquaculture nutrition to the next level
          </p>
          <div className="flex justify-content-center">
            <Button 
              label="Sign Up" 
              icon="pi pi-user-plus" 
              className="p-button-rounded font-bold mr-3"
              onClick={() => navigate('/sign-up')}
              style={{ background: 'white', color: '#0a4d6b', border: 'none' }}
            />
            <Button 
              label="Login" 
              icon="pi pi-sign-in" 
              className="p-button-rounded p-button-outlined font-bold"
              onClick={() => navigate('/sign-in')}
              style={{ borderColor: 'white', color: 'white' }}
            />
          </div>
        </div>
      </div>

      {/* Add CSS for bubble animation */}
      <style>
        {`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
            100% { transform: translateY(0px); }
          }
        `}
      </style>
    </div>
  );
};

export default Home;
