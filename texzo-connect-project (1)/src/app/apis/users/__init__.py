from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import gspread
from google.oauth2.service_account import Credentials
import databutton as db
import json
from typing import List

router = APIRouter(prefix="/users")

# Google Sheets configuration
SPREADSHEET_ID = "1Y-yWWxNNeQhGEpMyW85hnxjYTcjzUF0n-D_nsRQiJ_s"
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive"
]

def get_google_sheets_client():
    """Create and return a Google Sheets client"""
    try:
        creds_json = db.secrets.get("GOOGLE_SERVICE_ACCOUNT_CREDENTIALS")
        creds_dict = json.loads(creds_json)
        credentials = Credentials.from_service_account_info(creds_dict, scopes=SCOPES)
        client = gspread.authorize(credentials)
        return client
    except Exception as e:
        print(f"Error creating Google Sheets client: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to connect to Google Sheets")

class User(BaseModel):
    """User model"""
    email: str
    password: str
    ranking: str | None = None

class UpdateRankingRequest(BaseModel):
    """Request to update user ranking"""
    user_email: str
    ranking: str

@router.get("/all")
async def get_all_users() -> List[User]:
    """
    Get all users from Google Sheets with their rankings
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        
        # Get Sheet 1 (Users)
        users_sheet = spreadsheet.get_worksheet(0)
        if users_sheet is None:
            raise HTTPException(status_code=500, detail="Users sheet not found")
        
        # Get Sheet 3 (Rankings) - index 2
        rankings_sheet = spreadsheet.get_worksheet(2)
        
        # Get all users
        user_records = users_sheet.get_all_records()
        
        # Get all rankings if sheet exists
        rankings_dict = {}
        if rankings_sheet:
            ranking_records = rankings_sheet.get_all_records()
            for record in ranking_records:
                email = str(record.get('email', ''))
                ranking = str(record.get('ranking', ''))
                if email and ranking:
                    rankings_dict[email] = ranking
        
        # Combine users with their rankings
        users = []
        for record in user_records:
            email = str(record.get('email', ''))
            users.append(User(
                email=email,
                password=str(record.get('password', '')),
                ranking=rankings_dict.get(email)
            ))
        
        return users
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting all users: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get users: {str(e)}")

@router.post("/update-ranking")
async def update_user_ranking(request: UpdateRankingRequest) -> dict:
    """
    Update user ranking in Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        
        # Get Sheet 3 (Rankings) - index 2
        worksheet = spreadsheet.get_worksheet(2)
        if worksheet is None:
            raise HTTPException(status_code=500, detail="Rankings sheet not found. Please create Sheet 3 named 'Rankings'")
        
        # Check if user already has a ranking
        all_records = worksheet.get_all_records()
        user_row = None
        
        for idx, record in enumerate(all_records, start=2):
            if str(record.get('email', '')) == request.user_email:
                user_row = idx
                break
        
        if user_row:
            # Update existing ranking
            worksheet.update_cell(user_row, 2, request.ranking)
        else:
            # Add new ranking
            worksheet.append_row([request.user_email, request.ranking])
        
        return {"success": True}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating ranking: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update ranking: {str(e)}")
