from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
import os
import zipfile
import io
from pathlib import Path

router = APIRouter(prefix="/download")

@router.get("/all-files")
async def download_all_files():
    """
    Download all project files as a zip file (admin only)
    """
    try:
        # Create a BytesIO object to hold the zip file in memory
        zip_buffer = io.BytesIO()
        
        # Define the project root and directories to include
        project_root = Path("/app")
        directories_to_include = [
            "src/app/apis",
            "src/app/libs",
            "ui/src/pages",
            "ui/src/components",
            "ui/src/utils",
            "ui/src/brain"
        ]
        
        # Additional files to include
        additional_files = [
            "src/main.py",
            "src/requirements.txt",
            "ui/package.json",
            "ui/tailwind.config.js",
            "ui/tsconfig.json",
            "ui/vite.config.ts",
            "ui/index.html"
        ]
        
        # Create zip file
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            # Add directories
            for directory in directories_to_include:
                dir_path = project_root / directory
                if dir_path.exists():
                    for file_path in dir_path.rglob('*'):
                        if file_path.is_file():
                            # Get relative path from project root
                            relative_path = file_path.relative_to(project_root)
                            zip_file.write(file_path, relative_path)
            
            # Add additional files
            for file_path_str in additional_files:
                file_path = project_root / file_path_str
                if file_path.exists() and file_path.is_file():
                    zip_file.write(file_path, file_path_str)
        
        # Get the zip file content
        zip_content = zip_buffer.getvalue()
        
        # Return the zip file as a response
        return Response(
            content=zip_content,
            media_type="application/zip",
            headers={
                "Content-Disposition": "attachment; filename=texzo-connect-project.zip"
            }
        )
    
    except Exception as e:
        print(f"Error creating zip file: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create zip file: {str(e)}")
