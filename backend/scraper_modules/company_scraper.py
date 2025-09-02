import asyncio
import aiohttp
import requests
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from fake_useragent import UserAgent
import time
import re
from typing import List, Dict, Any
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class CompanyScraper:
    def __init__(self):
        self.ua = UserAgent()
        self.session = requests.Session()
        self.session.headers.update({'User-Agent': self.ua.random})
        self.chrome_options = Options()
        self.chrome_options.add_argument('--headless')
        self.chrome_options.add_argument('--no-sandbox')
        self.chrome_options.add_argument('--disable-dev-shm-usage')
        self.chrome_options.add_argument(f'--user-agent={self.ua.random}')

    async def search_companies(self, query: str, max_results: int = 10) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        tasks = [
            self.search_bloomberg(query, max_results),
            self.search_forbes(query, max_results),
            self.search_cnbc(query, max_results),
            self.search_yahoo_finance(query, max_results)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for result in results:
            if isinstance(result, list):
                companies.extend(result)
        return self._deduplicate_companies(companies)[:max_results]

    async def scrape_company(self, company_name: str) -> Dict[str, Any]:
        data: Dict[str, Any] = {
            'name': company_name,
            'industry': '',
            'website': '',
            'description': '',
            'funding': '',
            'revenue': '',
            'market_cap': '',
            'employees': '',
            'founded': '',
            'headquarters': '',
            'ceo': '',
            'news': [],
            'financial_data': {},
            'source_urls': []
        }
        tasks = [
            self.scrape_bloomberg_company(company_name),
            self.scrape_forbes_company(company_name),
            self.scrape_cnbc_company(company_name),
            self.scrape_yahoo_finance_company(company_name)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for result in results:
            if isinstance(result, dict):
                data = self._merge_company_data(data, result)
        return data

    async def search_bloomberg(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        try:
            url = f"https://www.bloomberg.com/search?query={query}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._parse_bloomberg_search(await r.text(), max_results)
        except Exception as e:
            logger.error(f"Bloomberg search error: {e}")
        return []

    async def search_forbes(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        try:
            url = f"https://www.forbes.com/search/?q={query}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._parse_forbes_search(await r.text(), max_results)
        except Exception as e:
            logger.error(f"Forbes search error: {e}")
        return []

    async def search_cnbc(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        try:
            url = f"https://www.cnbc.com/search/?query={query}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._parse_cnbc_search(await r.text(), max_results)
        except Exception as e:
            logger.error(f"CNBC search error: {e}")
        return []

    async def search_yahoo_finance(self, query: str, max_results: int) -> List[Dict[str, Any]]:
        try:
            url = f"https://finance.yahoo.com/quote/{query}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._parse_yahoo_finance_search(await r.text(), max_results)
        except Exception as e:
            logger.error(f"Yahoo search error: {e}")
        return []

    async def scrape_bloomberg_company(self, company_name: str) -> Dict[str, Any]:
        try:
            driver = webdriver.Chrome(options=self.chrome_options)
            url = f"https://www.bloomberg.com/search?query={company_name}"
            driver.get(url)
            time.sleep(3)
            links = driver.find_elements(By.CSS_SELECTOR, 'a[href*="/company/"]')
            if links:
                links[0].click()
                time.sleep(3)
                data = self._extract_bloomberg_company_data(driver.page_source)
                data.setdefault('source_urls', []).append(driver.current_url)
                driver.quit()
                return data
            driver.quit()
        except Exception as e:
            logger.error(f"Bloomberg company scrape error: {e}")
        return {}

    async def scrape_forbes_company(self, company_name: str) -> Dict[str, Any]:
        try:
            url = f"https://www.forbes.com/search/?q={company_name}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._extract_forbes_company_data(await r.text())
        except Exception as e:
            logger.error(f"Forbes company scrape error: {e}")
        return {}

    async def scrape_cnbc_company(self, company_name: str) -> Dict[str, Any]:
        try:
            url = f"https://www.cnbc.com/search/?query={company_name}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._extract_cnbc_company_data(await r.text())
        except Exception as e:
            logger.error(f"CNBC company scrape error: {e}")
        return {}

    async def scrape_yahoo_finance_company(self, company_name: str) -> Dict[str, Any]:
        try:
            url = f"https://finance.yahoo.com/quote/{company_name}"
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as r:
                    if r.status == 200:
                        return self._extract_yahoo_finance_company_data(await r.text())
        except Exception as e:
            logger.error(f"Yahoo company scrape error: {e}")
        return {}

    def _parse_bloomberg_search(self, html: str, max_results: int) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        for a in soup.find_all('a', href=re.compile(r'/company/'))[:max_results]:
            name = a.get_text(strip=True)
            if name and len(name) > 2:
                companies.append({'name': name, 'source': 'Bloomberg', 'url': f"https://www.bloomberg.com{a.get('href')}"})
        return companies

    def _parse_forbes_search(self, html: str, max_results: int) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        for a in soup.find_all('a', href=re.compile(r'/companies/'))[:max_results]:
            name = a.get_text(strip=True)
            if name and len(name) > 2:
                companies.append({'name': name, 'source': 'Forbes', 'url': f"https://www.forbes.com{a.get('href')}"})
        return companies

    def _parse_cnbc_search(self, html: str, max_results: int) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        for a in soup.find_all('a', href=re.compile(r'/quotes/'))[:max_results]:
            name = a.get_text(strip=True)
            if name and len(name) > 2:
                companies.append({'name': name, 'source': 'CNBC', 'url': f"https://www.cnbc.com{a.get('href')}"})
        return companies

    def _parse_yahoo_finance_search(self, html: str, max_results: int) -> List[Dict[str, Any]]:
        companies: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        h1 = soup.find('h1')
        if h1:
            name = h1.get_text(strip=True)
            companies.append({'name': name, 'source': 'Yahoo Finance', 'url': f"https://finance.yahoo.com/quote/{name}"})
        return companies

    def _extract_bloomberg_company_data(self, html: str) -> Dict[str, Any]:
        data: Dict[str, Any] = {}
        soup = BeautifulSoup(html, 'html.parser')
        name_elem = soup.find('h1')
        if name_elem:
            data['name'] = name_elem.get_text(strip=True)
        desc = soup.find('meta', {'name': 'description'})
        if desc:
            data['description'] = desc.get('content', '')
        for div in soup.find_all('div'):
            text = div.get_text()
            low = text.lower()
            if 'market cap' in low:
                data['market_cap'] = self._extract_number(text)
            if 'revenue' in low:
                data['revenue'] = self._extract_number(text)
        return data

    def _extract_forbes_company_data(self, html: str) -> Dict[str, Any]:
        data: Dict[str, Any] = {}
        soup = BeautifulSoup(html, 'html.parser')
        for div in soup.find_all('div'):
            t = div.get_text()
            low = t.lower()
            if 'industry' in low:
                data['industry'] = t.split(':')[-1].strip()
            if 'founded' in low:
                data['founded'] = t.split(':')[-1].strip()
        return data

    def _extract_cnbc_company_data(self, html: str) -> Dict[str, Any]:
        data: Dict[str, Any] = {}
        soup = BeautifulSoup(html, 'html.parser')
        for div in soup.find_all('div'):
            t = div.get_text()
            low = t.lower()
            if 'ceo' in low:
                data['ceo'] = t.split(':')[-1].strip()
            if 'headquarters' in low:
                data['headquarters'] = t.split(':')[-1].strip()
        return data

    def _extract_yahoo_finance_company_data(self, html: str) -> Dict[str, Any]:
        data: Dict[str, Any] = {}
        soup = BeautifulSoup(html, 'html.parser')
        for div in soup.find_all('div'):
            t = div.get_text()
            low = t.lower()
            if 'employees' in low:
                data['employees'] = t.split(':')[-1].strip()
            if 'funding' in low:
                data['funding'] = t.split(':')[-1].strip()
        return data

    def _extract_number(self, text: str) -> str:
        m = re.findall(r'[\d,]+\.?\d*[KMB]?', text)
        return m[0] if m else ''

    def _deduplicate_companies(self, companies: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        unique: List[Dict[str, Any]] = []
        seen = set()
        for c in companies:
            name = c.get('name', '').lower().strip()
            if name and name not in seen:
                seen.add(name)
                unique.append(c)
        return unique

    def _merge_company_data(self, base: Dict[str, Any], new: Dict[str, Any]) -> Dict[str, Any]:
        merged = base.copy()
        for k, v in new.items():
            if k == 'source_urls':
                merged.setdefault(k, [])
                if isinstance(v, list):
                    for u in v:
                        if u not in merged[k]:
                            merged[k].append(u)
                elif v and v not in merged[k]:
                    merged[k].append(v)
            elif k in merged and merged[k] and not v:
                continue
            elif v:
                merged[k] = v
        return merged


