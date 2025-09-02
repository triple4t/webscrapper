from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import json
import google.generativeai as genai
from scraper_modules.company_scraper import CompanyScraper
from scraper_modules.domain_analyzer import DomainAnalyzer

router = APIRouter()

# Initialize Gemini client
_GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if _GOOGLE_API_KEY:
    genai.configure(api_key=_GOOGLE_API_KEY)
_GEMINI_MODEL = "gemini-2.0-flash"

class ChatMessage(BaseModel):
    message: str
    user_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    companies: List[Dict[str, Any]] = []
    suggestions: List[str] = []

class CompanyQuery(BaseModel):
    query: str
    max_results: int = 10

@router.post("/chat", response_model=ChatResponse)
async def chat_with_system(message: ChatMessage):
    try:
        intent = await analyze_intent(message.message)

        if intent["type"] == "company_search":
            companies = await search_companies(intent.get("query", message.message), intent.get("max_results", 10))
            response = await generate_chat_response(message.message, companies, intent)
        elif intent["type"] == "domain_search":
            companies = await search_domain_companies(intent.get("domain", ""), intent.get("max_results", 10))
            response = await generate_chat_response(message.message, companies, intent)
        elif intent["type"] == "general_question":
            response = await handle_general_question(message.message)
            companies = []
        else:
            response = (
                "I'm not sure how to help with that. Try asking about specific companies, industries, or business topics."
            )
            companies = []

        return ChatResponse(
            response=response,
            companies=companies,
            suggestions=generate_suggestions(intent)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")

@router.post("/query", response_model=ChatResponse)
async def query_companies(query: CompanyQuery):
    try:
        intent = await analyze_intent(query.query)
        companies = await search_companies(query.query, query.max_results)
        response = await generate_chat_response(query.query, companies, intent)

        return ChatResponse(
            response=response,
            companies=companies,
            suggestions=generate_suggestions(intent)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

async def analyze_intent(message: str) -> Dict[str, Any]:
    try:
        model = genai.GenerativeModel(_GEMINI_MODEL)
        prompt = (
            "You are a business data analyst. Read the user's message and respond ONLY with a compact JSON object "
            "containing: type (one of: domain_search, company_search, general_question), "
            "domain (if domain_search), query (original user message), and max_results (default 10).\n\n"
            f"User: {message}\n"
        )
        resp = await model.generate_content_async(prompt)
        content = resp.text or "{}"
        try:
            parsed = json.loads(content)
            if "type" in parsed:
                return parsed
        except Exception:
            pass

        message_lower = message.lower()
        if any(word in message_lower for word in ["top", "best", "leading", "largest"]):
            if any(word in message_lower for word in ["finance", "financial", "banking"]):
                return {"type": "domain_search", "domain": "finance", "max_results": 10}
            if any(word in message_lower for word in ["healthcare", "health", "medical"]):
                return {"type": "domain_search", "domain": "healthcare", "max_results": 10}
            if any(word in message_lower for word in ["tech", "technology", "software"]):
                return {"type": "domain_search", "domain": "technology", "max_results": 10}
            return {"type": "company_search", "query": message, "max_results": 10}

        if any(word in message_lower for word in ["company", "business", "firm"]):
            return {"type": "company_search", "query": message, "max_results": 10}
        return {"type": "general_question", "query": message}
    except Exception:
        message_lower = message.lower()
        if any(word in message_lower for word in ["finance", "healthcare", "tech", "recruitment"]):
            return {"type": "domain_search", "domain": message_lower, "max_results": 10}
        return {"type": "company_search", "query": message, "max_results": 10}

async def search_companies(query: str, max_results: int) -> List[Dict[str, Any]]:
    scraper = CompanyScraper()
    companies = await scraper.search_companies(query, max_results)
    return companies

async def search_domain_companies(domain: str, max_results: int) -> List[Dict[str, Any]]:
    analyzer = DomainAnalyzer()
    companies = await analyzer.get_companies_by_domain(domain, max_results)
    return companies

async def generate_chat_response(message: str, companies: List[Dict[str, Any]], intent: Dict[str, Any]) -> str:
    if not companies:
        return (
            f"I couldn't find any companies matching your query: '{message}'. Try being more specific or asking about a different industry."
        )

    company_names = [company.get("name", "Unknown") for company in companies[:5]]

    if intent["type"] == "domain_search":
        return (
            f"I found {len(companies)} companies in the {intent['domain']} industry. Here are some notable ones: "
            + ", ".join(company_names)
            + ". Would you like me to provide more details about any specific company?"
        )
    if intent["type"] == "company_search":
        return (
            f"I found {len(companies)} companies matching your search. Here are some relevant results: "
            + ", ".join(company_names)
            + ". Would you like detailed information about any of these companies?"
        )
    return (
        f"Based on your query, I found {len(companies)} relevant companies: "
        + ", ".join(company_names)
        + ". How can I help you further?"
    )

async def handle_general_question(message: str) -> str:
    try:
        model = genai.GenerativeModel(_GEMINI_MODEL)
        prompt = (
            "You are a helpful business analyst. Provide a concise, factual answer (3-6 sentences). "
            "If relevant, suggest one follow-up question.\n\nQuestion: " + message
        )
        resp = await model.generate_content_async(prompt)
        return resp.text or ""
    except Exception:
        return (
            "I'm here to help with company research and business data. Try asking about specific companies, "
            "industries, or business topics."
        )

def generate_suggestions(intent: Dict[str, Any]) -> List[str]:
    suggestions: List[str] = []
    if intent["type"] == "domain_search":
        suggestions.extend([
            f"Show me the top 10 companies in {intent['domain']}",
            f"What are the latest news in {intent['domain']}?",
            f"Compare companies in {intent['domain']}"
        ])
    elif intent["type"] == "company_search":
        suggestions.extend([
            "Get detailed financial information",
            "Show recent news and updates",
            "Compare with competitors"
        ])
    suggestions.extend([
        "Download results as CSV",
        "Get market analysis",
        "Find funding information"
    ])
    return suggestions


