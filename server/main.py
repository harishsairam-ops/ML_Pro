from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
import uuid
import pandas as pd
import joblib
from engine import RobustnessEvaluator

app = FastAPI(title="SecureML Guard API")

# Setup Directories
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Load Risk Assessment Model
risk_model_path = os.path.join(os.path.dirname(__file__), "risk_assessment_model.pkl")
risk_model = None
if os.path.exists(risk_model_path):
    print(f"Loading Risk Model from {risk_model_path}")
    risk_model = joblib.load(risk_model_path)
else:
    print("WARNING: Risk Model not found. Running in heuristic mode.")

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
    train_data_id: str = None # Optional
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

@app.post("/upload/train_data")
async def upload_train_data(file: UploadFile = File(...)):
    # Reuse upload logic but distinct endpoint
    return await upload_data(file)

@app.post("/simulate")
async def run_simulation(req: SimulationRequest):
    try:
        # Resolve paths
        model_files = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(req.model_id)]
        data_files = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(req.data_id)]
        
        if not model_files or not data_files:
            raise HTTPException(status_code=404, detail="Model or Data file not found")
            
        model_path = os.path.join(UPLOAD_DIR, model_files[0])
        data_path = os.path.join(UPLOAD_DIR, data_files[0])
        
        # Load Risk Model globally
        global risk_model

        # Load Test Data
        df = pd.read_csv(data_path)
        # Naive target detection
        target_col = 'target' if 'target' in df.columns else ('label' if 'label' in df.columns else df.columns[-1])
        y = df[target_col]
        X = df.drop(columns=[target_col])
        
        # Load Train Data (Optional)
        train_df = None
        if req.train_data_id:
            train_files = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(req.train_data_id)]
            if train_files:
                train_path = os.path.join(UPLOAD_DIR, train_files[0])
                train_df = pd.read_csv(train_path)

        # Run Evaluation
        evaluator = RobustnessEvaluator(model_path)
        # Pass both risk model and training data
        results = evaluator.evaluate_robustness(X, y, risk_model=risk_model, train_df=train_df)
        
        return results
    except Exception as e:
        import traceback
        traceback.print_exc()
        # Return generic error details for debugging
        raise HTTPException(status_code=500, detail=f"Simulation Failed: {str(e)}")
