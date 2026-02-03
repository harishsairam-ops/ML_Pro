import pandas as pd
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import numpy as np

def create_cancer_model():
    print("Loading Breast Cancer Dataset...")
    data = load_breast_cancer()
    X = pd.DataFrame(data.data, columns=data.feature_names)
    y = pd.Series(data.target, name='target')
    
    # Combine for easy splitting
    df = pd.concat([X, y], axis=1)
    
    # Split Data (80% Train, 20% Test)
    print("Splitting Data (80/20)...")
    train_df, test_df = train_test_split(df, test_size=0.2, random_state=42)
    
    # Save Datasets
    print("Saving Datasets...")
    train_df.to_csv("cancer_train_data.csv", index=False)
    test_df.to_csv("cancer_test_data.csv", index=False)
    print(f"✓ Saved cancer_train_data.csv ({len(train_df)} rows)")
    print(f"✓ Saved cancer_test_data.csv ({len(test_df)} rows)")
    
    # Train Model
    print("Training Random Forest Classifier...")
    X_train = train_df.drop('target', axis=1)
    y_train = train_df['target']
    
    model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate
    train_acc = model.score(X_train, y_train)
    test_acc = model.score(test_df.drop('target', axis=1), test_df['target'])
    
    print(f"\nModel Performance:")
    print(f"  Training Accuracy: {train_acc:.3f}")
    print(f"  Test Accuracy:     {test_acc:.3f}")
    
    # Save Model
    joblib.dump(model, "cancer_model.pkl")
    print("✓ Saved cancer_model.pkl")

if __name__ == "__main__":
    create_cancer_model()
