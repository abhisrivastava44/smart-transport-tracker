import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Route, Smartphone, Wifi, Users } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: MapPin,
      title: 'Real-Time Tracking',
      description: 'Track buses live on the map with GPS precision'
    },
    {
      icon: Clock,
      title: 'Accurate ETAs',
      description: 'Get reliable arrival time predictions'
    },
    {
      icon: Route,
      title: 'Route Information',
      description: 'Complete bus routes with all stops listed'
    },
    {
      icon: Smartphone,
      title: 'Mobile Friendly',
      description: 'Optimized for mobile devices and low-end phones'
    },
    {
      icon: Wifi,
      title: 'Works Offline',
      description: 'Access cached data even without internet'
    },
    {
      icon: Users,
      title: 'For Everyone',
      description: 'Designed for small cities and tier-2 towns'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Smart Public Transport
              <span className="block text-primary-200">for Small Cities</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto">
              Never miss your bus again. Track public transport in real-time, 
              get accurate ETAs, and travel smarter in your city.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/tracker" className="bg-white text-primary-600 hover:bg-gray-50 font-bold py-3 px-8 rounded-lg text-lg transition-colors">
                Start Tracking
              </Link>
              <Link to="/register" className="border-2 border-white hover:bg-white hover:text-primary-600 font-bold py-3 px-8 rounded-lg text-lg transition-colors">
                Sign Up Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose SmartTransit?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Built specifically for the unique needs of small cities and tier-2 towns
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 text-primary-600 rounded-lg mb-4">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">60%</div>
              <div className="text-gray-600">Commuters face delays without real-time info</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">25min</div>
              <div className="text-gray-600">Average waiting time reduced</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 mb-2">100+</div>
              <div className="text-gray-600">Cities can benefit from this solution</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Commute?
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of commuters already using SmartTransit
          </p>
          <Link to="/tracker" className="bg-white text-primary-600 hover:bg-gray-50 font-bold py-3 px-8 rounded-lg text-lg transition-colors inline-block">
            Try Live Tracker Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;