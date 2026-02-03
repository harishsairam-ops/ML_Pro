import requests
import pickle
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
import os

# 1. Create Dummy Model & Data
print("Creating dummy model...")
data = load_iris()
X, y = data.data, data.target
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

model = LogisticRegression(max_iter=200)
model.fit(X_train, y_train)

with open("test_model.pkl", "wb") as f:
    pickle.dump(model, f)

test_df = pd.DataFrame(X_test, columns=data.feature_names)
test_df['target'] = y_test
test_df.to_csv("test_data.csv", index=False)

API_URL = "http://localhost:8000"

try:
    # 2. Upload Model
    print("Uploading Model...")
    with open("test_model.pkl", "rb") as f:
        res = requests.post(f"{API_URL}/upload/model", files={"file": f})
        res.raise_for_status()
        model_id = res.json()['id']
        print(f"Model Uploaded: {model_id}")

    # 3. Upload Data
    print("Uploading Data...")
    with open("test_data.csv", "rb") as f:
        res = requests.post(f"{API_URL}/upload/data", files={"file": f})
        res.raise_for_status()
        data_id = res.json()['id']
        print(f"Data Uploaded: {data_id}")

    # 4. Simulate
    print("Running Simulation...")
    res = requests.post(f"{API_URL}/simulate", json={
        "model_id": model_id,
        "data_id": data_id,
        "attacks": ["noise"]
    })
    res.raise_for_status()
    results = res.json()
    
    print("\n--- Simulation Results ---")
    print(f"Robustness Score: {results['robustness_score']}")
    print(f"Baseline Accuracy: {results['baseline_accuracy']}")
    print(f"Simulations: {len(results['simulations'])}")
    print("SUCCESS: End-to-end flow verified.")
    
except Exception as e:
    print(f"FAILED: {e}")
finally:
    # Cleanup
    if os.path.exists("test_model.pkl"): os.remove("test_model.pkl")
    if os.path.exists("test_data.csv"): os.remove("test_data.csv")
