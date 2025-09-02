import asyncio
import aiohttp
from bs4 import BeautifulSoup
import re
from typing import List, Dict, Any, Optional
import logging
from .company_scraper import CompanyScraper

logger = logging.getLogger(__name__)

class DomainAnalyzer:
    def __init__(self):
        self.company_scraper = CompanyScraper()
        self.domain_sources = {
            'finance': {
                'keywords': ['banking', 'financial services', 'investment', 'insurance', 'fintech'],
                'sources': [
                    'https://www.forbes.com/lists/financial-services/',
                    'https://www.bloomberg.com/markets/financial',
                    'https://www.cnbc.com/finance/',
                    'https://finance.yahoo.com/sector/financial'
                ],
                'known_companies': [
                    'JPMorgan Chase', 'Bank of America', 'Wells Fargo', 'Goldman Sachs',
                    'Morgan Stanley', 'Citigroup', 'BlackRock', 'Visa', 'Mastercard',
                    'American Express', 'PayPal', 'Square', 'Stripe', 'Robinhood'
                ]
            },
            'healthcare': {
                'keywords': ['healthcare', 'medical', 'pharmaceutical', 'biotech', 'health insurance'],
                'sources': [
                    'https://www.forbes.com/lists/healthcare/',
                    'https://www.bloomberg.com/healthcare',
                    'https://www.cnbc.com/healthcare/',
                    'https://finance.yahoo.com/sector/healthcare'
                ],
                'known_companies': [
                    'Johnson & Johnson', 'Pfizer', 'UnitedHealth Group', 'Anthem',
                    'CVS Health', 'McKesson', 'AmerisourceBergen', 'Cardinal Health',
                    'Moderna', 'BioNTech', 'Gilead Sciences', 'Amgen'
                ]
            },
            'technology': {
                'keywords': ['technology', 'software', 'hardware', 'internet', 'AI', 'cloud'],
                'sources': [
                    'https://www.forbes.com/lists/technology/',
                    'https://www.bloomberg.com/technology',
                    'https://www.cnbc.com/technology/',
                    'https://finance.yahoo.com/sector/technology'
                ],
                'known_companies': [
                    'Apple', 'Microsoft', 'Google', 'Amazon', 'Meta', 'Tesla',
                    'NVIDIA', 'Netflix', 'Salesforce', 'Oracle', 'Adobe', 'Intel'
                ]
            },
            'recruitment': {
                'keywords': ['recruitment', 'staffing', 'HR', 'human resources', 'talent acquisition'],
                'sources': [
                    'https://www.forbes.com/lists/staffing/',
                    'https://www.bloomberg.com/recruitment',
                    'https://www.cnbc.com/recruitment/'
                ],
                'known_companies': [
                    'Robert Half', 'Adecco', 'ManpowerGroup', 'Randstad',
                    'Kelly Services', 'Korn Ferry', 'Heidrick & Struggles',
                    'Spencer Stuart', 'Russell Reynolds', 'Egon Zehnder'
                ]
            },
            'retail': {
                'keywords': ['retail', 'e-commerce', 'consumer goods', 'shopping'],
                'sources': [
                    'https://www.forbes.com/lists/retail/',
                    'https://www.bloomberg.com/retail',
                    'https://www.cnbc.com/retail/',
                    'https://finance.yahoo.com/sector/consumer-discretionary'
                ],
                'known_companies': [
                    'Walmart', 'Amazon', 'Target', 'Costco', 'Home Depot',
                    'Lowe\'s', 'Best Buy', 'Macy\'s', 'Kohl\'s', 'Nordstrom'
                ]
            },
            'manufacturing': {
                'keywords': ['manufacturing', 'industrial', 'automotive', 'aerospace'],
                'sources': [
                    'https://www.forbes.com/lists/manufacturing/',
                    'https://www.bloomberg.com/manufacturing',
                    'https://www.cnbc.com/manufacturing/',
                    'https://finance.yahoo.com/sector/industrials'
                ],
                'known_companies': [
                    'General Electric', 'Boeing', 'General Motors', 'Ford',
                    'Toyota', 'Volkswagen', 'Siemens', '3M', 'Caterpillar',
                    'Deere & Company', 'Lockheed Martin', 'Raytheon'
                ]
            }
        }

    async def get_companies_by_domain(self, domain: str, max_companies: int = 50) -> List[Dict[str, Any]]:
        domain = domain.lower().strip()
        if domain not in self.domain_sources:
            domain = self._find_similar_domain(domain)
            if not domain:
                return []
        info = self.domain_sources[domain]
        known = info['known_companies'][:max_companies//2]
        scraped = await self._scrape_domain_companies(domain, info, max_companies//2)
        names = known + [c['name'] for c in scraped if c.get('name')]
        detailed = await self._get_detailed_company_info(names[:max_companies])
        return detailed

    async def _scrape_domain_companies(self, domain: str, info: Dict[str, Any], max_companies: int) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        tasks = [self._scrape_source_for_companies(src, info['keywords'], max_companies//3) for src in info['sources'][:3]]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for r in results:
            if isinstance(r, list):
                companies.extend(r)
        return companies[:max_companies]

    async def _scrape_source_for_companies(self, url: str, keywords: List[str], max_companies: int) -> List[Dict[str, Any]]:
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': 'Mozilla/5.0'}) as resp:
                    if resp.status == 200:
                        return self._extract_companies_from_html(await resp.text(), keywords, max_companies)
        except Exception as e:
            logger.error(f"Source scrape error {url}: {e}")
        return []

    def _extract_companies_from_html(self, html: str, keywords: List[str], max_companies: int) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        elems = soup.find_all(['a', 'div', 'span'], class_=re.compile(r'company|business|firm|corp|inc|llc', re.I))
        for el in elems:
            if len(companies) >= max_companies:
                break
            t = el.get_text(strip=True)
            if self._is_valid_company_name(t, keywords):
                companies.append({'name': t, 'source': 'domain_scraping', 'confidence': self._calculate_confidence(t, keywords)})
        companies.sort(key=lambda x: x.get('confidence', 0), reverse=True)
        return companies[:max_companies]

    def _is_valid_company_name(self, text: str, keywords: List[str]) -> bool:
        if not text or len(text) < 3 or len(text) > 100:
            return False
        suffixes = ['Inc', 'Corp', 'LLC', 'Ltd', 'Company', 'Co', 'Group', 'Holdings']
        has_suffix = any(s.lower() in text.lower() for s in suffixes)
        has_keywords = any(k.lower() in text.lower() for k in keywords)
        is_company_like = text[0].isupper() and not text.isupper() and not text.islower() and len(text.split()) <= 5
        return (has_suffix or has_keywords) and is_company_like

    def _calculate_confidence(self, text: str, keywords: List[str]) -> float:
        conf = 0.0
        if text[0].isupper():
            conf += 0.3
        suffixes = ['Inc', 'Corp', 'LLC', 'Ltd', 'Company', 'Co', 'Group', 'Holdings']
        if any(s.lower() in text.lower() for s in suffixes):
            conf += 0.4
        conf += min(0.3, sum(1 for k in keywords if k.lower() in text.lower()) * 0.1)
        if len(text) > 50:
            conf -= 0.2
        return min(1.0, max(0.0, conf))

    def _find_similar_domain(self, query: str) -> Optional[str]:
        q = query.lower()
        if q in self.domain_sources:
            return q
        for d in self.domain_sources:
            if d in q or q in d:
                return d
        best = None
        best_score = 0
        for d, info in self.domain_sources.items():
            score = sum(1 for k in info['keywords'] if k.lower() in q)
            if score > best_score:
                best_score = score
                best = d
        return best if best_score > 0 else None

    async def _get_detailed_company_info(self, names: List[str]) -> List[Dict[str, Any]]:
        detailed: List[Dict[str, Any]] = []
        batch = 5
        for i in range(0, len(names), batch):
            tasks = [self.company_scraper.scrape_company(n) for n in names[i:i+batch]]
            results = await asyncio.gather(*tasks, return_exceptions=True)
            for r in results:
                if isinstance(r, dict) and r.get('name'):
                    detailed.append(r)
            await asyncio.sleep(1)
        return detailed

    def get_domain_statistics(self, domain: str) -> Dict[str, Any]:
        d = domain.lower().strip()
        if d not in self.domain_sources:
            return {}
        info = self.domain_sources[d]
        return {
            'domain': d,
            'total_known_companies': len(info['known_companies']),
            'keywords': info['keywords'],
            'sources': info['sources']
        }


