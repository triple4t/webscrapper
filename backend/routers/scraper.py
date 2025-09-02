from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from scraper_modules.company_scraper import CompanyScraper
from scraper_modules.domain_analyzer import DomainAnalyzer

router = APIRouter()

class ScrapeRequest(BaseModel):
    domain: str
    company_name: Optional[str] = None
    max_companies: int = 50

class CompanyData(BaseModel):
    name: str
    industry: str
    website: str
    description: str
    funding: Optional[str] = None
    revenue: Optional[str] = None
    market_cap: Optional[str] = None
    employees: Optional[str] = None
    founded: Optional[str] = None
    headquarters: Optional[str] = None
    ceo: Optional[str] = None
    news: List[str] = []
    financial_data: Dict[str, Any] = {}
    source_urls: List[str] = []

@router.post("/domain", response_model=List[CompanyData])
async def scrape_domain_companies(request: ScrapeRequest):
    try:
        domain_analyzer = DomainAnalyzer()
        companies = await domain_analyzer.get_companies_by_domain(
            request.domain,
            max_companies=request.max_companies
        )
        return companies
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error scraping domain: {str(e)}")

@router.post("/company", response_model=CompanyData)
async def scrape_specific_company(request: ScrapeRequest):
    if not request.company_name:
        raise HTTPException(status_code=400, detail="Company name is required")

    try:
        scraper = CompanyScraper()
        company_data = await scraper.scrape_company(request.company_name)
        return company_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error scraping company: {str(e)}")

@router.get("/domains")
async def get_available_domains():
    domains = [
        "healthcare", "finance", "recruitment", "technology",
        "retail", "manufacturing", "energy", "telecommunications",
        "automotive", "aerospace", "pharmaceuticals", "real_estate"
    ]
    return {"domains": domains}

@router.get("/status/{task_id}")
async def get_scraping_status(task_id: str):
    return {"task_id": task_id, "status": "completed", "progress": 100}


