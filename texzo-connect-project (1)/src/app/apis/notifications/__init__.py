from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import gspread
from google.oauth2.service_account import Credentials
import databutton as db
import json
from datetime import datetime
from typing import List

router = APIRouter(prefix="/notifications")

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

class CreateNotificationRequest(BaseModel):
    """Request to create a notification"""
    title: str
    content: str
    image_url: str | None = None
    sender_email: str
    target_users: str

class Notification(BaseModel):
    """Notification model"""
    id: int
    title: str
    content: str
    image_url: str | None
    sender_email: str
    target_users: str
    created_at: str
    is_read: bool | None = None

@router.post("/create")
async def create_notification(request: CreateNotificationRequest) -> dict:
    """
    Create a notification in Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        
        # Get Sheet 2 (Notifications) - index 1
        worksheet = spreadsheet.get_worksheet(1)
        if worksheet is None:
            raise HTTPException(status_code=500, detail="Notifications sheet not found. Please create Sheet 2 named 'Notifications'")
        
        timestamp = datetime.utcnow().isoformat()
        
        # Append new notification
        worksheet.append_row([
            request.title,
            request.content,
            request.image_url or "",
            request.sender_email,
            request.target_users,
            timestamp,
            "FALSE"  # is_read
        ])
        
        return {
            "success": True,
            "timestamp": timestamp
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error creating notification: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create notification: {str(e)}")

@router.get("/user/{user_email}")
async def get_user_notifications(user_email: str) -> List[Notification]:
    """
    Get all notifications for a specific user from Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        worksheet = spreadsheet.get_worksheet(1)
        
        if worksheet is None:
            return []
        
        all_records = worksheet.get_all_records()
        
        # Filter notifications for this user
        notifications = []
        for idx, record in enumerate(all_records, start=2):
            target_users = str(record.get('target_users', ''))
            
            # Check if user is targeted
            if target_users == '@everyone' or user_email in target_users:
                notifications.append(Notification(
                    id=idx,
                    title=str(record.get('title', '')),
                    content=str(record.get('content', '')),
                    image_url=str(record.get('image_url', '')) or None,
                    sender_email=str(record.get('sender_email', '')),
                    target_users=target_users,
                    created_at=str(record.get('created_at', '')),
                    is_read=str(record.get('is_read', 'FALSE')).upper() == 'TRUE'
                ))
        
        # Sort by created_at descending
        notifications.sort(key=lambda x: x.created_at, reverse=True)
        return notifications
        
    except Exception as e:
        print(f"Error getting notifications: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get notifications: {str(e)}")

@router.post("/mark-read/{notification_id}")
async def mark_notification_read(notification_id: int, user_email: str) -> dict:
    """
    Mark a notification as read in Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        worksheet = spreadsheet.get_worksheet(1)
        
        if worksheet is None:
            return {"success": True}
        
        # Update is_read status (column 7)
        worksheet.update_cell(notification_id, 7, 'TRUE')
        
        return {"success": True}
    except Exception as e:
        print(f"Error marking notification as read: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to mark notification as read: {str(e)}")

@router.get("/all")
async def get_all_notifications() -> List[Notification]:
    """
    Get all notifications (admin only)
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        worksheet = spreadsheet.get_worksheet(1)
        
        if worksheet is None:
            return []
        
        all_records = worksheet.get_all_records()
        
        notifications = [
            Notification(
                id=idx,
                title=str(record.get('title', '')),
                content=str(record.get('content', '')),
                image_url=str(record.get('image_url', '')) or None,
                sender_email=str(record.get('sender_email', '')),
                target_users=str(record.get('target_users', '')),
                created_at=str(record.get('created_at', ''))
            )
            for idx, record in enumerate(all_records, start=2)
        ]
        
        # Sort by created_at descending
        notifications.sort(key=lambda x: x.created_at, reverse=True)
        return notifications
        
    except Exception as e:
        print(f"Error getting all notifications: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get all notifications: {str(e)}")
