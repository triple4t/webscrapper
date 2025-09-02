# Company Data Scraper

A comprehensive web scraper application that extracts company information from multiple business websites and provides it in a structured format. Built with FastAPI backend and React frontend.

## Features

- **Multi-Source Scraping**: Scrapes data from Bloomberg, Forbes, CNBC, Yahoo Finance, and more
- **AI-Powered Chat Interface**: Natural language queries for company information
- **Domain-Based Search**: Search companies by industry (Finance, Healthcare, Technology, etc.)
- **Comprehensive Data**: Funding, revenue, market share, startup info, and more
- **Multiple Export Formats**: CSV, JSON, and Excel downloads
- **Real-Time Updates**: Latest company information from multiple sources
- **Responsive UI**: Modern, mobile-friendly interface

## Supported Industries

- **Finance**: Banking, investment, insurance, fintech
- **Healthcare**: Pharmaceutical, biotech, medical devices
- **Technology**: Software, hardware, internet, AI
- **Recruitment**: Staffing, HR, talent acquisition
- **Retail**: E-commerce, consumer goods
- **Manufacturing**: Industrial, automotive, aerospace
- **Energy**: Oil, gas, renewable energy
- **Telecommunications**: Network services, communications

## Architecture

```
├── backend/                 # FastAPI backend
│   ├── main.py             # Main application entry point
│   ├── routers/            # API route handlers
│   │   ├── scraper.py      # Scraping endpoints
│   │   ├── chat.py         # AI chat endpoints
│   │   └── download.py     # File download endpoints
│   └── scraper_modules/    # Core scraping logic
│       ├── company_scraper.py      # Company data extraction
│       ├── domain_analyzer.py     # Industry analysis
│       └── web_search_module.py   # Latest data fetching
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   └── App.js          # Main application component
│   └── package.json        # Frontend dependencies
└── requirements.txt         # Python dependencies
```

## Prerequisites

- Python 3.8+
- Node.js 16+
- Chrome/Chromium browser (for Selenium)
- Google Generative AI API key (for AI chat features)

## Installation

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd company-scraper
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set environment variables**
   ```bash
   export GOOGLE_API_KEY="your-google-generative-ai-api-key"
   ```

5. **Install Chrome WebDriver**
   ```bash
   # The webdriver-manager will handle this automatically
   # Or install manually if needed
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

## Usage

### Starting the Backend

1. **Activate virtual environment**
   ```bash
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Run FastAPI server**
   ```bash
   uvicorn backend.main:app --reload
   ```

   The API will be available at `http://localhost:8000`

### Starting the Frontend

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Start React development server**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

## API Endpoints

### Scraper Endpoints

- `POST /api/scraper/domain` - Search companies by industry domain
- `POST /api/scraper/company` - Search specific company
- `GET /api/scraper/domains` - Get available domains

### Chat Endpoints

- `POST /api/chat/chat` - AI-powered chat interface
- `POST /api/chat/query` - Direct company queries

### Download Endpoints

- `POST /api/download/csv` - Download as CSV
- `POST /api/download/json` - Download as JSON
- `POST /api/download/excel` - Download as Excel

## Usage Examples

### 1. Domain-Based Search

Search for companies in the finance industry:

```bash
curl -X POST "http://localhost:8000/api/scraper/domain" \
  -H "Content-Type: application/json" \
  -d '{"domain": "finance", "max_companies": 20}'
```

### 2. Company-Specific Search

Search for information about Apple:

```bash
curl -X POST "http://localhost:8000/api/scraper/company" \
  -H "Content-Type: application/json" \
  -d '{"company_name": "Apple"}'
```

### 3. AI Chat Interface

Ask about top finance companies:

```bash
curl -X POST "http://localhost:8000/api/chat/chat" \
  -H "Content-Type: application/json" \
  -d '{"message": "Show me the top 10 finance companies"}'
```

## Configuration

### Environment Variables

- `GOOGLE_API_KEY`: Your Google Generative AI key for Gemini 2.0 Flash
- `CHROME_DRIVER_PATH`: Custom Chrome WebDriver path (optional)
- `MAX_CONCURRENT_REQUESTS`: Maximum concurrent scraping requests (default: 5)

### Scraping Settings

- **Rate Limiting**: Built-in delays between requests to respect website policies
- **User Agents**: Random user agent rotation to avoid detection
- **Timeout Settings**: Configurable request timeouts
- **Retry Logic**: Automatic retry for failed requests

## Data Sources

The scraper extracts data from:

- **Bloomberg**: Company profiles, financial data, market information
- **Forbes**: Company lists, industry rankings, business insights
- **CNBC**: Market data, company news, financial updates
- **Yahoo Finance**: Stock information, financial metrics, company details
- **Reuters**: Business news, company updates
- **MarketWatch**: Market data, financial analysis
- **Seeking Alpha**: Investment research, company analysis
- **TechCrunch**: Startup information, funding news
- **Crunchbase**: Company data, funding information

## Data Structure

Each company record includes:

```json
{
  "name": "Company Name",
  "industry": "Industry Category",
  "website": "Company Website",
  "description": "Company Description",
  "funding": "Funding Information",
  "revenue": "Revenue Data",
  "market_cap": "Market Capitalization",
  "employees": "Employee Count",
  "founded": "Founded Year",
  "headquarters": "HQ Location",
  "ceo": "CEO Name",
  "news": ["Recent News Articles"],
  "financial_data": {"Additional Financial Metrics"},
  "source_urls": ["Source URLs"]
}
```

## Features

### 1. Intelligent Domain Detection

The system automatically detects and maps user queries to appropriate industry domains:

- "finance companies" → Finance industry
- "healthcare startups" → Healthcare industry
- "tech firms" → Technology industry

### 2. Multi-Source Aggregation

Data is collected from multiple sources and intelligently merged:

- **Deduplication**: Removes duplicate company entries
- **Data Enrichment**: Combines information from multiple sources
- **Confidence Scoring**: Rates data quality and reliability

### 3. Real-Time Updates

The web search module fetches the latest information:

- **News Articles**: Recent company news and updates
- **Financial Data**: Latest revenue and market data
- **Market Analysis**: Current market position and trends

### 4. Export Options

Multiple export formats for different use cases:

- **CSV**: For spreadsheet analysis and data processing
- **JSON**: For API integration and data pipelines
- **Excel**: For business presentations and reports

## Troubleshooting

### Common Issues

1. **Chrome WebDriver Errors**
   - Ensure Chrome browser is installed
   - Check Chrome version compatibility
   - Update webdriver-manager: `pip install --upgrade webdriver-manager`

2. **Rate Limiting Issues**
   - Increase delays between requests
   - Use proxy rotation (advanced)
   - Respect website robots.txt

3. **Data Extraction Issues**
   - Websites may change their HTML structure
   - Update CSS selectors in scraper modules
   - Check for CAPTCHA or anti-bot measures

### Performance Optimization

1. **Concurrent Scraping**
   - Adjust `MAX_CONCURRENT_REQUESTS` based on target websites
   - Monitor response times and error rates
   - Implement exponential backoff for failed requests

2. **Data Caching**
   - Implement Redis or database caching
   - Cache frequently requested company data
   - Set appropriate TTL for cached data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This tool is for educational and research purposes. Please:

- Respect website terms of service
- Implement appropriate rate limiting
- Follow robots.txt guidelines
- Use responsibly and ethically

## Support

For questions and support:

- Create an issue on GitHub
- Check the documentation
- Review the troubleshooting section

## Roadmap

- [ ] Additional data sources
- [ ] Advanced filtering and search
- [ ] Data visualization dashboard
- [ ] API rate limiting and authentication
- [ ] Scheduled scraping jobs
- [ ] Machine learning data validation
- [ ] Multi-language support
- [ ] Mobile app version
