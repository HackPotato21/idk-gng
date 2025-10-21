from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import gspread
from google.oauth2.service_account import Credentials
import databutton as db
import json

router = APIRouter(prefix="/auth")

# Request and response models for authentication
class LoginRequest(BaseModel):
    """Login request with email and password"""
    email: str
    password: str

class LoginResponse(BaseModel):
    """Login response with user data"""
    success: bool
    message: str
    user: dict | None = None
    is_admin: bool = False

# Google Sheets configuration
SPREADSHEET_ID = "1Y-yWWxNNeQhGEpMyW85hnxjYTcjzUF0n-D_nsRQiJ_s"
SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive"
]

def get_google_sheets_client():
    """
    Create and return a Google Sheets client using service account credentials.
    """
    try:
        # Get credentials from secrets
        creds_json = db.secrets.get("GOOGLE_SERVICE_ACCOUNT_CREDENTIALS")
        creds_dict = json.loads(creds_json)
        
        # Create credentials object
        credentials = Credentials.from_service_account_info(
            creds_dict,
            scopes=SCOPES
        )
        
        # Create and return the client
        client = gspread.authorize(credentials)
        return client
    except Exception as e:
        print(f"Error creating Google Sheets client: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to connect to Google Sheets")

def validate_texzo_email(email: str) -> bool:
    """
    Validate that the email ends with @texzo.com
    """
    return email.lower().endswith("@texzo.com")

def authenticate_user(email: str, password: str):
    """
    Authenticate user against Google Sheets data.
    Returns user data if authentication succeeds, None otherwise.
    """
    try:
        # Check if email is valid texzo.com email
        if not validate_texzo_email(email):
            return None
        
        # Get Google Sheets client
        client = get_google_sheets_client()
        
        # Open the spreadsheet
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        
        # Get the Users worksheet
        worksheet = spreadsheet.worksheet("Users")
        
        # Get all records
        all_records = worksheet.get_all_records()
        
        print(f"Found {len(all_records)} records in Users spreadsheet")
        
        # Search for matching user
        for record in all_records:
            # Check if email and password match (case-insensitive email)
            stored_email = str(record.get('email', '')).lower()
            stored_password = str(record.get('password', ''))
            
            print(f"Comparing: '{stored_email}' == '{email.lower()}' and '{stored_password}' == '{password}'")
            
            if stored_email == email.lower() and stored_password == password:
                # User found and authenticated
                return {
                    "email": stored_email,
                    "ranking": record.get('ranking', 'Member'),
                    "name": record.get('name', email.split('@')[0])
                }
        
        # No matching user found
        print(f"No matching user found for {email}")
        return None
        
    except Exception as e:
        print(f"Error authenticating user: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Authentication error: {str(e)}")

@router.post("/login")
def login(request: LoginRequest) -> LoginResponse:
    """
    Authenticate a user with email and password.
    Checks against Google Sheets for regular users and hardcoded admin credentials.
    """
    try:
        email = request.email.lower()
        password = request.password
        
        # Check for admin login
        if email == "admin123@texzo.com" and password == "texzo1234567890":
            return LoginResponse(
                success=True,
                message="Admin login successful",
                user={
                    "email": email,
                    "name": "Admin",
                    "ranking": "Administrator"
                },
                is_admin=True
            )
        
        # Validate email format
        if not validate_texzo_email(email):
            return LoginResponse(
                success=False,
                message="Invalid email. Only @texzo.com emails are allowed.",
                user=None
            )
        
        # Authenticate against Google Sheets
        user_data = authenticate_user(email, password)
        
        if user_data:
            return LoginResponse(
                success=True,
                message="Login successful",
                user=user_data,
                is_admin=False
            )
        else:
            return LoginResponse(
                success=False,
                message="Invalid email or password",
                user=None
            )
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail="An error occurred during login")
