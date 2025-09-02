import React from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageCircle, Database, Download, TrendingUp, Globe, Shield, Zap } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: Search,
      title: 'Multi-Source Scraping',
      description: 'Scrape company data from Bloomberg, Forbes, CNBC, Yahoo Finance, and more business websites.',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: MessageCircle,
      title: 'AI-Powered Chat',
      description: 'Interact with the system naturally. Ask for top companies, industry analysis, or specific company details.',
      color: 'from-green-500 to-green-600'
    },
    {
      icon: Database,
      title: 'Structured Data',
      description: 'Get organized company information including funding, revenue, market share, and startup details.',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: Download,
      title: 'Export Results',
      description: 'Download your results in CSV, JSON, or Excel format for further analysis.',
      color: 'from-orange-500 to-orange-600'
    },
    {
      icon: TrendingUp,
      title: 'Real-Time Updates',
      description: 'Access the latest company information and market data from multiple sources.',
      color: 'from-red-500 to-red-600'
    },
    {
      icon: Globe,
      title: 'Industry Coverage',
      description: 'Cover multiple industries: Finance, Healthcare, Technology, Recruitment, Retail, and Manufacturing.',
      color: 'from-indigo-500 to-indigo-600'
    }
  ];

  const supportedDomains = [
    { name: 'Finance', companies: 'JPMorgan, Goldman Sachs, Visa, PayPal' },
    { name: 'Healthcare', companies: 'Johnson & Johnson, Pfizer, Moderna, UnitedHealth' },
    { name: 'Technology', companies: 'Apple, Microsoft, Google, Amazon, Tesla' },
    { name: 'Recruitment', companies: 'Robert Half, Adecco, ManpowerGroup' },
    { name: 'Retail', companies: 'Walmart, Target, Costco, Home Depot' },
    { name: 'Manufacturing', companies: 'General Electric, Boeing, Toyota, Siemens' }
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
          Company Data
          <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Scraper Pro
          </span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Discover comprehensive company information from multiple business sources. 
          Get funding details, revenue data, market share, and startup insights all in one place.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/scraper"
            className="btn-primary text-lg px-8 py-3 inline-flex items-center"
          >
            <Search className="w-5 h-5 mr-2" />
            Start Scraping
          </Link>
          <Link
            to="/chat"
            className="btn-secondary text-lg px-8 py-3 inline-flex items-center"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Chat with AI
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="space-y-8">
        <h2 className="text-3xl font-bold text-center text-gray-900">
          Powerful Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="card hover:shadow-lg transition-shadow duration-300">
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4 mx-auto`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Supported Domains */}
      <div className="space-y-8">
        <h2 className="text-3xl font-bold text-center text-gray-900">
          Supported Industries
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {supportedDomains.map((domain, index) => (
            <div key={index} className="card hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">{domain.name}</h3>
              <p className="text-gray-600 text-sm">{domain.companies}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div className="space-y-8">
        <h2 className="text-3xl font-bold text-center text-gray-900">
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-blue-600">1</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Choose Domain</h3>
            <p className="text-gray-600">Select an industry or enter a specific company name to search for.</p>
          </div>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-green-600">2</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900">AI Scraping</h3>
            <p className="text-gray-600">Our system scrapes multiple business websites and aggregates the data.</p>
          </div>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-purple-600">3</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Get Results</h3>
            <p className="text-gray-600">Download structured data in your preferred format for analysis.</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white">
        <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
        <p className="text-xl mb-6 opacity-90">
          Start scraping company data or chat with our AI assistant to discover insights.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/scraper"
            className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-6 rounded-lg transition-colors duration-200 inline-flex items-center"
          >
            <Search className="w-5 h-5 mr-2" />
            Try Scraper
          </Link>
          <Link
            to="/chat"
            className="border-2 border-white text-white hover:bg-white hover:text-blue-600 font-bold py-3 px-6 rounded-lg transition-colors duration-200 inline-flex items-center"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Start Chat
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
