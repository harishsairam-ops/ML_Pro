import pandas as pd
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
import joblib
import os

def generate_synthetic_data(n_samples=2000):
    """
    Generates synthetic data with STRICTER penalties.
    """
    np.random.seed(42)
    data = []
    
    for _ in range(n_samples):
        baseline = np.random.uniform(0.6, 0.99)
        
        # Simulate drops
        # Mix of robust, semi-robust, and very fragile models
        r = np.random.random()
        
        if r > 0.7: # Robust
            drop_01 = np.random.uniform(0.0, 0.01)
            drop_05 = np.random.uniform(0.00, 0.03)
            drop_10 = np.random.uniform(0.01, 0.05)
            drop_20 = np.random.uniform(0.03, 0.08)
        elif r > 0.4: # Average
            drop_01 = np.random.uniform(0.01, 0.05)
            drop_05 = np.random.uniform(0.04, 0.10)
            drop_10 = np.random.uniform(0.08, 0.15)
            drop_20 = np.random.uniform(0.12, 0.25)
        else: # Fragile / Bad
            drop_01 = np.random.uniform(0.05, 0.20) # Huge drop at low noise!
            drop_05 = np.random.uniform(0.15, 0.40)
            drop_10 = np.random.uniform(0.30, 0.60)
            drop_20 = np.random.uniform(0.50, 0.90)
            
        # Ensure consistency
        drop_05 = max(drop_01, drop_05)
        drop_10 = max(drop_05, drop_10)
        drop_20 = max(drop_10, drop_20)
        
        # --- SCORING LOGIC (STRICT) ---
        score = 100.0
        
        # 1. Exponential Penalties
        # Small noise (0.01) causing drop is FATAL.
        # Penalty = drop * weight. Weight is massive for low noise.
        score -= (drop_01 * 1000) # 1% drop -> -10 pts. 5% drop -> -50 pts!
        score -= (drop_05 * 400)  # 5% drop -> -20 pts.
        score -= (drop_10 * 100)
        score -= (drop_20 * 50)
        
        # 2. Critical Failure Logic
        # If model drops > 20% at 5% noise, it's garbage. Cap score.
        if drop_05 > 0.20:
            score = min(score, 40.0)
            
        # 3. Variance Penalty
        # If drops are erratic (not smooth), reduce trust.
        # (Simple proxy: if drop_01 is high, variance is high)
        if drop_01 > 0.10:
             score -= 20
        
        score = max(0.0, min(100.0, score))
        
        data.append({
            'baseline_accuracy': baseline,
            'drop_01': drop_01,
            'drop_05': drop_05,
            'drop_10': drop_10,
            'drop_20': drop_20,
            'robustness_score': score
        })
        
    return pd.DataFrame(data)

def train():
    print("Generating synthetic training data (STRICT MODE)...")
    df = generate_synthetic_data(3000)
    
    X = df[['baseline_accuracy', 'drop_01', 'drop_05', 'drop_10', 'drop_20']]
    y = df['robustness_score']
    
    print("Training Gradient Boosting Regressor...")
    model = GradientBoostingRegressor(n_estimators=200, learning_rate=0.1, max_depth=3, random_state=42)
    model.fit(X, y)
    
    print("Model R2 Score:", model.score(X, y))
    
    # Save
    output_path = os.path.join(os.path.dirname(__file__), "risk_assessment_model.pkl")
    joblib.dump(model, output_path)
    print(f"Model saved to {output_path}")

if __name__ == "__main__":
    train()
