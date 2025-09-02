import React, { useState, useEffect } from 'react';
import { Search, Download, Building2, TrendingUp, Users, MapPin, Calendar, DollarSign } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Scraper = () => {
  const [selectedDomain, setSelectedDomain] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [maxCompanies, setMaxCompanies] = useState(20);
  const [isLoading, setIsLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [availableDomains, setAvailableDomains] = useState([]);
  const [searchType, setSearchType] = useState('domain'); // 'domain' or 'company'

  useEffect(() => {
    fetchAvailableDomains();
  }, []);

  const fetchAvailableDomains = async () => {
    try {
      const response = await axios.get('/api/scraper/domains');
      setAvailableDomains(response.data.domains);
    } catch (error) {
      console.error('Error fetching domains:', error);
      toast.error('Failed to fetch available domains');
    }
  };

  const handleDomainSearch = async () => {
    if (!selectedDomain) {
      toast.error('Please select a domain');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('/api/scraper/domain', {
        domain: selectedDomain,
        max_companies: maxCompanies
      });

      setCompanies(response.data);
      toast.success(`Found ${response.data.length} companies in ${selectedDomain}`);
    } catch (error) {
      console.error('Error searching domain:', error);
      toast.error('Failed to search domain');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompanySearch = async () => {
    if (!companyName.trim()) {
      toast.error('Please enter a company name');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('/api/scraper/company', {
        company_name: companyName,
        domain: selectedDomain || undefined
      });

      setCompanies([response.data]);
      toast.success(`Found information for ${response.data.name}`);
    } catch (error) {
      console.error('Error searching company:', error);
      toast.error('Failed to search company');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (format = 'csv') => {
    if (!companies || companies.length === 0) {
      toast.error('No companies to download');
      return;
    }

    try {
      const response = await axios.post(`/api/download/${format}`, {
        companies: companies,
        filename: `${searchType === 'domain' ? selectedDomain : companyName}_companies_${new Date().toISOString().split('T')[0]}`
      }, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${searchType === 'domain' ? selectedDomain : companyName}_companies_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`${format.toUpperCase()} file downloaded successfully!`);
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const getDomainIcon = (domain) => {
    const icons = {
      finance: '💼',
      healthcare: '🏥',
      technology: '💻',
      recruitment: '👥',
      retail: '🛍️',
      manufacturing: '🏭',
      energy: '⚡',
      telecommunications: '📡',
      automotive: '🚗',
      aerospace: '✈️',
      pharmaceuticals: '💊',
      real_estate: '🏢'
    };
    return icons[domain] || '🏢';
  };

  const getDomainDescription = (domain) => {
    const descriptions = {
      finance: 'Financial services, banking, investment, and insurance companies',
      healthcare: 'Healthcare, pharmaceutical, biotech, and medical companies',
      technology: 'Technology, software, hardware, and internet companies',
      recruitment: 'Recruitment, staffing, and human resources companies',
      retail: 'Retail, e-commerce, and consumer goods companies',
      manufacturing: 'Manufacturing, industrial, and automotive companies',
      energy: 'Energy, oil, gas, and renewable energy companies',
      telecommunications: 'Telecommunications and network service companies',
      automotive: 'Automotive and transportation companies',
      aerospace: 'Aerospace, defense, and aviation companies',
      pharmaceuticals: 'Pharmaceutical and drug development companies',
      real_estate: 'Real estate, property, and construction companies'
    };
    return descriptions[domain] || `Companies in the ${domain} industry`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Company Data Scraper</h1>
        <p className="text-gray-600">
          Search for companies by industry domain or specific company name. Get comprehensive data including funding, revenue, market share, and more.
        </p>
      </div>

      {/* Search Options */}
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Search Type Selection */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Type</h3>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="domain"
                  checked={searchType === 'domain'}
                  onChange={(e) => setSearchType(e.target.value)}
                  className="mr-2"
                />
                <span>Industry Domain</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="company"
                  checked={searchType === 'company'}
                  onChange={(e) => setSearchType(e.target.value)}
                  className="mr-2"
                />
                <span>Specific Company</span>
              </label>
            </div>
          </div>

          {/* Max Companies */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Companies
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={maxCompanies}
              onChange={(e) => setMaxCompanies(parseInt(e.target.value))}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Search Interface */}
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
        {searchType === 'domain' ? (
          /* Domain Search */
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Search by Industry Domain</h3>
            
            {/* Domain Selection */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {availableDomains.map((domain) => (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 text-center ${
                    selectedDomain === domain
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-2xl mb-2">{getDomainIcon(domain)}</div>
                  <div className="font-medium capitalize">{domain}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {getDomainDescription(domain).split(' ').slice(0, 4).join(' ')}...
                  </div>
                </button>
              ))}
            </div>

            {/* Search Button */}
            <div className="text-center">
              <button
                onClick={handleDomainSearch}
                disabled={!selectedDomain || isLoading}
                className="btn-primary text-lg px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
              >
                {isLoading ? (
                  <>
                    <div className="spinner w-5 h-5 mr-2"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Search {selectedDomain} Companies
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Company Search */
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Search Specific Company</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., Apple, JPMorgan Chase, Tesla"
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry (Optional)
                </label>
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="input-field"
                >
                  <option value="">Any Industry</option>
                  {availableDomains.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain.charAt(0).toUpperCase() + domain.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search Button */}
            <div className="text-center">
              <button
                onClick={handleCompanySearch}
                disabled={!companyName.trim() || isLoading}
                className="btn-primary text-lg px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
              >
                {isLoading ? (
                  <>
                    <div className="spinner w-5 h-5 mr-2"></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Search Company
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {companies.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Search Results ({companies.length} companies)
            </h3>
            
            {/* Download Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => handleDownload('csv')}
                className="btn-success inline-flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                CSV
              </button>
              <button
                onClick={() => handleDownload('json')}
                className="btn-secondary inline-flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                JSON
              </button>
              <button
                onClick={() => handleDownload('excel')}
                className="btn-primary inline-flex items-center"
              >
                <Download className="w-4 h-4 mr-2" />
                Excel
              </button>
            </div>
          </div>

          {/* Company Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company, index) => (
              <div key={index} className="company-card bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900 text-lg">{company.name}</h4>
                  <Building2 className="w-5 h-5 text-gray-400" />
                </div>
                
                {company.industry && (
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                      {company.industry}
                    </span>
                  </div>
                )}
                
                {company.description && (
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {company.description}
                  </p>
                )}
                
                <div className="space-y-2">
                  {company.revenue && (
                    <div className="flex items-center text-sm text-gray-600">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Revenue: {company.revenue}
                    </div>
                  )}
                  
                  {company.market_cap && (
                    <div className="flex items-center text-sm text-gray-600">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Market Cap: {company.market_cap}
                    </div>
                  )}
                  
                  {company.employees && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-2" />
                      Employees: {company.employees}
                    </div>
                  )}
                  
                  {company.headquarters && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      {company.headquarters}
                    </div>
                  )}
                  
                  {company.founded && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      Founded: {company.founded}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Information */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">ℹ️ How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-800">
          <div>
            <strong>1. Choose Search Type:</strong>
            <p>Select between industry domain search or specific company search.</p>
          </div>
          <div>
            <strong>2. Set Parameters:</strong>
            <p>Choose industry, company name, and maximum results as needed.</p>
          </div>
          <div>
            <strong>3. Get Results:</strong>
            <p>View comprehensive company data and download in your preferred format.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Scraper;
