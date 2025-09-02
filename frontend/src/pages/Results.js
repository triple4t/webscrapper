import React, { useState, useEffect } from 'react';
import { Download, Filter, Search, RefreshCw, Eye, FileText, BarChart3 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Results = () => {
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'

  // Sample data for demonstration (in real app, this would come from API)
  const sampleCompanies = [
    {
      id: 1,
      name: 'Apple Inc.',
      industry: 'Technology',
      revenue: '$394.33B',
      market_cap: '$2.8T',
      employees: '164,000',
      headquarters: 'Cupertino, CA',
      founded: '1976',
      ceo: 'Tim Cook',
      description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.',
      funding: 'N/A',
      website: 'www.apple.com'
    },
    {
      id: 2,
      name: 'JPMorgan Chase & Co.',
      industry: 'Finance',
      revenue: '$158.1B',
      market_cap: '$470.2B',
      employees: '255,105',
      headquarters: 'New York, NY',
      founded: '1799',
      ceo: 'Jamie Dimon',
      description: 'JPMorgan Chase & Co. is an American multinational investment bank and financial services holding company.',
      funding: 'N/A',
      website: 'www.jpmorganchase.com'
    },
    {
      id: 3,
      name: 'Tesla, Inc.',
      industry: 'Automotive',
      revenue: '$81.5B',
      market_cap: '$800.2B',
      employees: '127,855',
      headquarters: 'Austin, TX',
      founded: '2003',
      ceo: 'Elon Musk',
      description: 'Tesla, Inc. designs, develops, manufactures, leases, and sells electric vehicles, and energy generation and storage systems.',
      funding: 'N/A',
      website: 'www.tesla.com'
    },
    {
      id: 4,
      name: 'Microsoft Corporation',
      industry: 'Technology',
      revenue: '$198.3B',
      market_cap: '$2.9T',
      employees: '221,000',
      headquarters: 'Redmond, WA',
      founded: '1975',
      ceo: 'Satya Nadella',
      description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.',
      funding: 'N/A',
      website: 'www.microsoft.com'
    },
    {
      id: 5,
      name: 'Johnson & Johnson',
      industry: 'Healthcare',
      revenue: '$95.0B',
      market_cap: '$430.1B',
      employees: '134,000',
      headquarters: 'New Brunswick, NJ',
      founded: '1886',
      ceo: 'Joaquin Duato',
      description: 'Johnson & Johnson researches, develops, manufactures, and sells various products in the healthcare field worldwide.',
      funding: 'N/A',
      website: 'www.jnj.com'
    }
  ];

  useEffect(() => {
    // Load sample data (in real app, fetch from API)
    setCompanies(sampleCompanies);
    setFilteredCompanies(sampleCompanies);
  }, []);

  useEffect(() => {
    filterAndSortCompanies();
  }, [companies, searchTerm, selectedIndustry, sortBy, sortOrder]);

  const filterAndSortCompanies = () => {
    let filtered = [...companies];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(company =>
        company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply industry filter
    if (selectedIndustry) {
      filtered = filtered.filter(company => company.industry === selectedIndustry);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Handle numeric values
      if (sortBy === 'revenue' || sortBy === 'market_cap') {
        aValue = parseFloat(aValue?.replace(/[^0-9.]/g, '') || '0');
        bValue = parseFloat(bValue?.replace(/[^0-9.]/g, '') || '0');
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredCompanies(filtered);
  };

  const handleCompanySelect = (companyId) => {
    setSelectedCompanies(prev => {
      if (prev.includes(companyId)) {
        return prev.filter(id => id !== companyId);
      } else {
        return [...prev, companyId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedCompanies.length === filteredCompanies.length) {
      setSelectedCompanies([]);
    } else {
      setSelectedCompanies(filteredCompanies.map(company => company.id));
    }
  };

  const handleDownload = async (format = 'csv') => {
    const companiesToDownload = selectedCompanies.length > 0 
      ? companies.filter(company => selectedCompanies.includes(company.id))
      : filteredCompanies;

    if (companiesToDownload.length === 0) {
      toast.error('No companies to download');
      return;
    }

    try {
      const response = await axios.post(`/api/download/${format}`, {
        companies: companiesToDownload,
        filename: `companies_${format}_${new Date().toISOString().split('T')[0]}`
      }, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `companies_${format}_${new Date().toISOString().split('T')[0]}.${format}`);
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

  const getIndustries = () => {
    const industries = [...new Set(companies.map(company => company.industry))];
    return industries.sort();
  };

  const getStatistics = () => {
    const total = companies.length;
    const byIndustry = companies.reduce((acc, company) => {
      acc[company.industry] = (acc[company.industry] || 0) + 1;
      return acc;
    }, {});

    return { total, byIndustry };
  };

  const stats = getStatistics();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Company Results</h1>
          <p className="text-gray-600">
            View and manage your scraped company data with advanced filtering and export options.
          </p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
            className="btn-secondary inline-flex items-center"
          >
            {viewMode === 'cards' ? <BarChart3 className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            {viewMode === 'cards' ? 'Table View' : 'Card View'}
          </button>
          
          <button
            onClick={() => window.location.reload()}
            className="btn-secondary inline-flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-sm text-gray-600">Total Companies</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{filteredCompanies.length}</div>
          <div className="text-sm text-gray-600">Filtered Results</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="text-2xl font-bold text-purple-600">{selectedCompanies.length}</div>
          <div className="text-sm text-gray-600">Selected</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 border border-gray-200">
          <div className="text-2xl font-bold text-orange-600">{getIndustries().length}</div>
          <div className="text-sm text-gray-600">Industries</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 inline mr-1" />
              Search
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search companies..."
              className="input-field"
            />
          </div>

          {/* Industry Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter className="w-4 h-4 inline mr-1" />
              Industry
            </label>
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="input-field"
            >
              <option value="">All Industries</option>
              {getIndustries().map((industry) => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field"
            >
              <option value="name">Name</option>
              <option value="industry">Industry</option>
              <option value="revenue">Revenue</option>
              <option value="market_cap">Market Cap</option>
              <option value="employees">Employees</option>
              <option value="founded">Founded</option>
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="input-field"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={selectedCompanies.length === filteredCompanies.length && filteredCompanies.length > 0}
                onChange={handleSelectAll}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">
                Select All ({selectedCompanies.length} of {filteredCompanies.length})
              </span>
            </label>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={() => handleDownload('csv')}
              disabled={filteredCompanies.length === 0}
              className="btn-success inline-flex items-center disabled:opacity-50"
            >
              <Download className="w-4 h-4 mr-2" />
              CSV
            </button>
            <button
              onClick={() => handleDownload('json')}
              disabled={filteredCompanies.length === 0}
              className="btn-secondary inline-flex items-center disabled:opacity-50"
            >
              <Download className="w-4 h-4 mr-2" />
              JSON
            </button>
            <button
              onClick={() => handleDownload('excel')}
              disabled={filteredCompanies.length === 0}
              className="btn-primary inline-flex items-center disabled:opacity-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {viewMode === 'cards' ? (
        /* Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCompanies.map((company) => (
            <div key={company.id} className="company-card bg-white rounded-lg shadow-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedCompanies.includes(company.id)}
                    onChange={() => handleCompanySelect(company.id)}
                    className="mr-2"
                  />
                  <h3 className="text-xl font-semibold text-gray-900">{company.name}</h3>
                </div>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                  {company.industry}
                </span>
              </div>
              
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{company.description}</p>
              
              <div className="space-y-2 text-sm">
                {company.revenue && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Revenue:</span>
                    <span className="font-medium">{company.revenue}</span>
                  </div>
                )}
                {company.market_cap && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Market Cap:</span>
                    <span className="font-medium">{company.market_cap}</span>
                  </div>
                )}
                {company.employees && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Employees:</span>
                    <span className="font-medium">{company.employees}</span>
                  </div>
                )}
                {company.headquarters && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">HQ:</span>
                    <span className="font-medium">{company.headquarters}</span>
                  </div>
                )}
                {company.founded && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Founded:</span>
                    <span className="font-medium">{company.founded}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedCompanies.length === filteredCompanies.length && filteredCompanies.length > 0}
                      onChange={handleSelectAll}
                      className="mr-2"
                    />
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Market Cap</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employees</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedCompanies.includes(company.id)}
                          onChange={() => handleCompanySelect(company.id)}
                          className="mr-3"
                        />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{company.name}</div>
                          <div className="text-sm text-gray-500">{company.headquarters}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                        {company.industry}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.revenue}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.market_cap}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.employees}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <FileText className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* No Results */}
      {filteredCompanies.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No companies found</h3>
          <p className="text-gray-500">
            Try adjusting your search criteria or filters to find more results.
          </p>
        </div>
      )}
    </div>
  );
};

export default Results;
