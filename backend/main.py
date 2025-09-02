from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import scraper, chat, download
import uvicorn
from dotenv import load_dotenv

# Load environment variables from .env (project root or backend folder)
load_dotenv()
from pathlib import Path

app = FastAPI(
    title="Company Data Scraper",
    description="A comprehensive web scraper for company information from multiple business sources",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(scraper.router, prefix="/api/scraper", tags=["scraper"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(download.router, prefix="/api/download", tags=["download"])

# Mount static files if directory exists
static_dir = Path(__file__).parent / "static"
if static_dir.is_dir():
    app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

@app.get("/")
async def root():
    return {"message": "Company Data Scraper API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)


