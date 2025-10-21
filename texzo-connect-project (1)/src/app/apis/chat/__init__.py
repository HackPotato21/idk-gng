from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import gspread
from google.oauth2.service_account import Credentials
import databutton as db
import json
from datetime import datetime
from typing import List

router = APIRouter(prefix="/chat")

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

class ChatMessage(BaseModel):
    """Chat message model"""
    id: int | None = None
    sender_email: str
    receiver_email: str
    message: str
    timestamp: str
    is_read: bool = False

class SendMessageRequest(BaseModel):
    """Request to send a chat message"""
    sender_email: str
    receiver_email: str
    message: str

class GetMessagesRequest(BaseModel):
    """Request to get chat messages between two users"""
    user1_email: str
    user2_email: str
    limit: int = 50

@router.post("/send")
async def send_message(request: SendMessageRequest) -> dict:
    """
    Send a chat message and store it in Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        
        # Get Sheet 4 (chat) - index 3
        worksheet = spreadsheet.get_worksheet(3)
        if worksheet is None:
            raise HTTPException(status_code=500, detail="Chat sheet not found. Please create Sheet 4 named 'chat'")
        
        timestamp = datetime.utcnow().isoformat()
        
        # Append new message
        worksheet.append_row([
            request.sender_email,
            request.receiver_email,
            request.message,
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
        print(f"Error sending message: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to send message: {str(e)}")

@router.post("/get-messages")
async def get_messages(request: GetMessagesRequest) -> List[ChatMessage]:
    """
    Get chat messages between two users from Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        worksheet = spreadsheet.get_worksheet(3)
        
        if worksheet is None:
            return []
        
        # Use get_all_values to avoid header issues
        all_values = worksheet.get_all_values()
        
        # Skip header row (first row)
        if len(all_values) <= 1:
            return []
        
        # Filter messages between the two users
        messages = []
        for idx, row in enumerate(all_values[1:], start=2):
            if len(row) < 5:
                continue
                
            sender = row[0]
            receiver = row[1]
            message_text = row[2]
            timestamp = row[3]
            is_read = row[4] if len(row) > 4 else 'FALSE'
            
            # Check if message is between the two users
            if ((sender == request.user1_email and receiver == request.user2_email) or
                (sender == request.user2_email and receiver == request.user1_email)):
                
                messages.append(ChatMessage(
                    id=idx,
                    sender_email=sender,
                    receiver_email=receiver,
                    message=message_text,
                    timestamp=timestamp,
                    is_read=is_read.upper() == 'TRUE'
                ))
        
        # Sort by timestamp and limit
        messages.sort(key=lambda x: x.timestamp)
        return messages[-request.limit:]
        
    except Exception as e:
        print(f"Error getting messages: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get messages: {str(e)}")

@router.post("/mark-read")
async def mark_messages_read(user_email: str, other_email: str) -> dict:
    """
    Mark messages as read in Google Sheets
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        worksheet = spreadsheet.get_worksheet(3)
        
        if worksheet is None:
            return {"success": True}
        
        # Use get_all_values to avoid header issues
        all_values = worksheet.get_all_values()
        
        # Skip header row
        if len(all_values) <= 1:
            return {"success": True}
        
        # Update is_read status for matching messages
        for idx, row in enumerate(all_values[1:], start=2):
            if len(row) < 5:
                continue
                
            receiver_email = row[1]
            sender_email = row[0]
            is_read = row[4] if len(row) > 4 else 'FALSE'
            
            if (receiver_email == user_email and 
                sender_email == other_email and
                is_read.upper() == 'FALSE'):
                worksheet.update_cell(idx, 5, 'TRUE')
        
        return {"success": True}
    except Exception as e:
        print(f"Error marking messages as read: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to mark messages as read: {str(e)}")

@router.get("/conversations/{user_email}")
async def get_conversations(user_email: str) -> List[dict]:
    """
    Get all conversations for a user
    """
    try:
        client = get_google_sheets_client()
        spreadsheet = client.open_by_key(SPREADSHEET_ID)
        worksheet = spreadsheet.get_worksheet(3)
        
        if worksheet is None:
            return []
        
        # Use get_all_values to avoid header issues
        all_values = worksheet.get_all_values()
        
        # Skip header row
        if len(all_values) <= 1:
            return []
        
        # Find unique contacts and last message time
        contacts = {}
        for row in all_values[1:]:
            if len(row) < 4:
                continue
                
            sender = row[0]
            receiver = row[1]
            timestamp = row[3]
            
            if sender == user_email:
                contact = receiver
            elif receiver == user_email:
                contact = sender
            else:
                continue
            
            if contact not in contacts or timestamp > contacts[contact]:
                contacts[contact] = timestamp
        
        conversations = [
            {"contact_email": email, "last_message_time": timestamp}
            for email, timestamp in contacts.items()
        ]
        
        conversations.sort(key=lambda x: x['last_message_time'], reverse=True)
        return conversations
        
    except Exception as e:
        print(f"Error getting conversations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get conversations: {str(e)}")
