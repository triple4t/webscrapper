from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import pandas as pd
import tempfile
from datetime import datetime
import json

router = APIRouter()

class DownloadRequest(BaseModel):
    companies: List[Dict[str, Any]]
    filename: Optional[str] = None
    format: str = "csv"

@router.post("/csv")
async def download_csv(request: DownloadRequest):
    try:
        if not request.companies:
            raise HTTPException(status_code=400, detail="No companies data provided")
        df = pd.DataFrame(request.companies)
        if not request.filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            request.filename = f"companies_data_{timestamp}.csv"
        if not request.filename.endswith('.csv'):
            request.filename += '.csv'
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.csv')
        df.to_csv(temp_file.name, index=False)
        temp_file.close()
        return FileResponse(
            path=temp_file.name,
            filename=request.filename,
            media_type='text/csv',
            headers={'Content-Disposition': f'attachment; filename="{request.filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating CSV: {str(e)}")

@router.post("/json")
async def download_json(request: DownloadRequest):
    try:
        if not request.companies:
            raise HTTPException(status_code=400, detail="No companies data provided")
        if not request.filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            request.filename = f"companies_data_{timestamp}.json"
        if not request.filename.endswith('.json'):
            request.filename += '.json'
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.json', mode='w')
        json.dump(request.companies, temp_file, indent=2, default=str)
        temp_file.close()
        return FileResponse(
            path=temp_file.name,
            filename=request.filename,
            media_type='application/json',
            headers={'Content-Disposition': f'attachment; filename="{request.filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating JSON: {str(e)}")

@router.post("/excel")
async def download_excel(request: DownloadRequest):
    try:
        if not request.companies:
            raise HTTPException(status_code=400, detail="No companies data provided")
        df = pd.DataFrame(request.companies)
        if not request.filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            request.filename = f"companies_data_{timestamp}.xlsx"
        if not request.filename.endswith('.xlsx'):
            request.filename += '.xlsx'
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.xlsx')
        with pd.ExcelWriter(temp_file.name, engine='openpyxl') as writer:
            df.to_excel(writer, sheet_name='Companies', index=False)
        temp_file.close()
        return FileResponse(
            path=temp_file.name,
            filename=request.filename,
            media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            headers={'Content-Disposition': f'attachment; filename="{request.filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating Excel file: {str(e)}")

@router.get("/formats")
async def get_available_formats():
    return {
        "formats": [
            {"format": "csv", "description": "Comma-separated values", "extension": ".csv"},
            {"format": "json", "description": "JavaScript Object Notation", "extension": ".json"},
            {"format": "excel", "description": "Microsoft Excel spreadsheet", "extension": ".xlsx"}
        ]
    }


