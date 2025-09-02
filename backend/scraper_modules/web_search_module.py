import asyncio
import aiohttp
import requests
from bs4 import BeautifulSoup
import pandas as pd
from datetime import datetime
import os
from typing import List, Dict, Any
import logging
from fake_useragent import UserAgent
import re

logger = logging.getLogger(__name__)

class WebSearchModule:
    def __init__(self):
        self.ua = UserAgent()
        self.session = requests.Session()
        self.session.headers.update({'User-Agent': self.ua.random})
        self.data_dir = "scraped_data"
        os.makedirs(self.data_dir, exist_ok=True)

    async def search_latest_company_data(self, company_name: str, max_results: int = 20) -> Dict[str, Any]:
        data: Dict[str, Any] = {
            'company_name': company_name,
            'search_timestamp': datetime.now().isoformat(),
            'news_articles': [],
            'financial_updates': [],
            'market_data': {},
            'funding_news': [],
            'startup_info': {},
            'source_urls': []
        }
        tasks = [
            self.search_company_news(company_name, max_results),
            self.search_financial_data(company_name),
            self.search_funding_info(company_name)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        if len(results) >= 3:
            data['news_articles'] = results[0] if isinstance(results[0], list) else []
            data['financial_updates'] = results[1] if isinstance(results[1], list) else []
            data['funding_news'] = results[2] if isinstance(results[2], list) else []
        return data

    async def search_company_news(self, company_name: str, max_results: int) -> List[Dict[str, Any]]:
        articles: List[Dict[str, Any]] = []
        tasks = [
            self._search_simple(f"https://www.reuters.com/search/news?blob={company_name}", 'Reuters', max_results//3),
            self._search_simple(f"https://www.bloomberg.com/search?query={company_name}", 'Bloomberg', max_results//3),
            self._search_simple(f"https://www.cnbc.com/search/?query={company_name}", 'CNBC', max_results//3)
        ]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for r in results:
            if isinstance(r, list):
                articles.extend(r)
        return self._deduplicate_news(articles)[:max_results]

    async def _search_simple(self, url: str, source: str, max_results: int) -> List[Dict[str, Any]]:
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, headers={'User-Agent': self.ua.random}) as resp:
                    if resp.status == 200:
                        return self._extract_generic_news(await resp.text(), source, max_results)
        except Exception as e:
            logger.error(f"Search error {source}: {e}")
        return []

    def _extract_generic_news(self, html: str, source: str, max_results: int) -> List[Dict[str, Any]]:
        items: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        for el in soup.find_all(['article', 'div'], class_=re.compile(r'article|story|news'))[:max_results]:
            title = el.find(['h1', 'h2', 'h3', 'h4'])
            link = el.find('a')
            if title and link:
                items.append({'title': title.get_text(strip=True), 'url': link.get('href', ''), 'source': source, 'timestamp': datetime.now().isoformat()})
        return items

    async def search_financial_data(self, company_name: str) -> List[Dict[str, Any]]:
        updates: List[Dict[str, Any]] = []
        try:
            for url, source in [
                (f"https://finance.yahoo.com/quote/{company_name}", 'Yahoo Finance'),
                (f"https://www.marketwatch.com/investing/stock/{company_name}", 'MarketWatch'),
            ]:
                async with aiohttp.ClientSession() as session:
                    async with session.get(url, headers={'User-Agent': self.ua.random}) as resp:
                        if resp.status == 200:
                            updates.extend(self._extract_financial_metrics(await resp.text(), source))
        except Exception as e:
            logger.error(f"Financial search error: {e}")
        return updates

    async def search_funding_info(self, company_name: str) -> List[Dict[str, Any]]:
        news: List[Dict[str, Any]] = []
        try:
            for url, source in [
                (f"https://www.crunchbase.com/organization/{company_name.lower().replace(' ', '-')}", 'Crunchbase'),
                (f"https://techcrunch.com/search/{company_name}", 'TechCrunch'),
            ]:
                async with aiohttp.ClientSession() as session:
                    async with session.get(url, headers={'User-Agent': self.ua.random}) as resp:
                        if resp.status == 200:
                            news.extend(self._extract_funding(await resp.text(), source))
        except Exception as e:
            logger.error(f"Funding search error: {e}")
        return news

    def _extract_financial_metrics(self, html: str, source: str) -> List[Dict[str, Any]]:
        items: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        for div in soup.find_all('div'):
            t = div.get_text(strip=True)
            if any(k in t.lower() for k in ['revenue', 'market cap', 'pe ratio', 'eps']):
                items.append({'metric': t, 'source': source, 'timestamp': datetime.now().isoformat()})
        return items

    def _extract_funding(self, html: str, source: str) -> List[Dict[str, Any]]:
        items: List[Dict[str, Any]] = []
        soup = BeautifulSoup(html, 'html.parser')
        for el in soup.find_all(['div', 'span']):
            t = el.get_text(strip=True)
            if any(k in t.lower() for k in ['funding', 'investment', 'series', 'round']):
                items.append({'funding_info': t, 'source': source, 'timestamp': datetime.now().isoformat()})
        return items

    def _deduplicate_news(self, articles: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        seen = set()
        unique: List[Dict[str, Any]] = []
        for a in articles:
            title = a.get('title', '').lower().strip()
            if title and title not in seen:
                seen.add(title)
                unique.append(a)
        return unique


