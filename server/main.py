from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
import uuid
import pandas as pd
from engine import RobustnessEvaluator

app = FastAPI(title="SecureML Guard API")

# Setup Directories
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SimulationRequest(BaseModel):
    model_id: str
    data_id: str
    attacks: list[str] = ["noise"]

@app.get("/")
def read_root():
    return {"message": "SecureML Guard API is running"}

@app.post("/upload/model")
async def upload_model(file: UploadFile = File(...)):
    try:
        file_ext = os.path.splitext(file.filename)[1]
        if file_ext not in ['.pkl', '.joblib']:
            raise HTTPException(status_code=400, detail="Only .pkl and .joblib supported")
        
        file_id = str(uuid.uuid4())
        file_path = os.path.join(UPLOAD_DIR, f"{file_id}{file_ext}")
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        return {"id": file_id, "filename": file.filename, "path": file_path}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload/data")
async def upload_data(file: UploadFile = File(...)):
    try:
        file_ext = os.path.splitext(file.filename)[1]
        if file_ext not in ['.csv']:
            raise HTTPException(status_code=400, detail="Only .csv supported")
            
        file_id = str(uuid.uuid4())
        file_path = os.path.join(UPLOAD_DIR, f"{file_id}{file_ext}")
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        return {"id": file_id, "filename": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/simulate")
async def run_simulation(req: SimulationRequest):
    try:
        # Resolve paths (Naive implementation)
        # In a real app, store metadata in DB. Here we look for files with matching ID prefix
        model_files = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(req.model_id)]
        data_files = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(req.data_id)]
        
        if not model_files or not data_files:
            raise HTTPException(status_code=404, detail="Model or Data file not found")
            
        model_path = os.path.join(UPLOAD_DIR, model_files[0])
        data_path = os.path.join(UPLOAD_DIR, data_files[0])
        
        # Load Data
        df = pd.read_csv(data_path)
        # Assume last column is target for simplicity, or user must specify. 
        # For prototype: assume 'target' or 'label' column, else last column.
        if 'target' in df.columns:
            y = df['target']
            X = df.drop(columns=['target'])
        elif 'label' in df.columns:
            y = df['label']
            X = df.drop(columns=['label'])
        else:
            y = df.iloc[:, -1]
            X = df.iloc[:, :-1]
            
        # Run Evaluation
        evaluator = RobustnessEvaluator(model_path)
        results = evaluator.evaluate_robustness(X, y)
        
        return results
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
