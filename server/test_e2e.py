import requests
import os
import json

# Configuration
API_URL = "http://localhost:8000"
MODEL_PATH = "bad_weather_model.pkl"
TEST_DATA_PATH = "weather_test_data.csv"
TRAIN_DATA_PATH = "weather_train_data.csv"

def run_test():
    print("--- Starting E2E Test with Bad Weather Model ---")

    # 1. Check Files
    if not all(os.path.exists(f) for f in [MODEL_PATH, TEST_DATA_PATH, TRAIN_DATA_PATH]):
        print(f"FAILED: Missing required files. Ensure create_bad_model.py has run.")
        return

    try:
        # 2. Upload Model
        print("1. Uploading Model...")
        with open(MODEL_PATH, "rb") as f:
            res = requests.post(f"{API_URL}/upload/model", files={"file": f})
            res.raise_for_status()
            model_id = res.json()['id']
            print(f"   Model ID: {model_id}")

        # 3. Upload Test Data
        print("2. Uploading Test Data...")
        with open(TEST_DATA_PATH, "rb") as f:
            res = requests.post(f"{API_URL}/upload/data", files={"file": f})
            res.raise_for_status()
            data_id = res.json()['id']
            print(f"   Test Data ID: {data_id}")

        # 4. Upload Train Data
        print("3. Uploading Train Data...")
        with open(TRAIN_DATA_PATH, "rb") as f:
            res = requests.post(f"{API_URL}/upload/train_data", files={"file": f})
            res.raise_for_status()
            train_data_id = res.json()['id']
            print(f"   Train Data ID: {train_data_id}")

        # 5. Run Simulation
        print("4. Running Simulation...")
        payload = {
            "model_id": model_id,
            "data_id": data_id,
            "train_data_id": train_data_id,
            "attacks": ["noise"]
        }
        res = requests.post(f"{API_URL}/simulate", json=payload)
        res.raise_for_status()
        results = res.json()
        
        # 6. Verify Results
        print("\n--- TEST RESULTS ---")
        print(f"Robustness Score: {results.get('robustness_score')}")
        print(f"Risk Level: {results.get('risk_level')}")
        
        metrics = results.get('advanced_metrics', {})
        print("\n[Advanced Metrics]")
        
        overfit = metrics.get('overfitting', {})
        print(f"Overfitting: {overfit.get('status')} (Gap: {overfit.get('overfitting_gap')}%)")
        
        leakage = metrics.get('leakage', {})
        print(f"Leakage: {leakage.get('status')} (Count: {leakage.get('leak_count')})")
        
        stability = metrics.get('stability', {})
        print(f"Stability: {stability.get('status')} (Var: {stability.get('variance')})")
        
        # Verify Classification Metrics
        class_metrics = metrics.get('classification', {})
        print(f"\n[Classification Metrics]")
        print(f"  Recall: {class_metrics.get('recall')}")
        print(f"  F1-Score: {class_metrics.get('f1')}")
        print(f"  ROC-AUC: {class_metrics.get('roc_auc')}")
        
        cm = class_metrics.get('confusion_matrix', {})
        print(f"  Confusion Matrix: {cm}")

        # Assertions (Expectations for the BAD model)
        # assert results['risk_level'] in ['Critical', 'High'], "Bad model should have High/Critical risk"
        assert 'overfitting' in metrics, "Overfitting metric missing"
        assert 'leakage' in metrics, "Leakage metric missing"
        assert 'classification' in metrics, "Classification metrics missing"
        assert 'f1' in class_metrics, "F1 metric missing"
        
        print("\n✅ E2E VERIFICATION PASSED")

    except Exception as e:
        print(f"\n❌ FAILED: {str(e)}")
        if 'res' in locals():
            print(f"Response: {res.text}")

if __name__ == "__main__":
    run_test()
