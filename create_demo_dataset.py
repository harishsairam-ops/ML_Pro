"""
Generate a Cancer Detection Demo Dataset
Creates a trained model (.pkl) and test data (.csv) for SecureML Guard
"""
import pandas as pd
import pickle
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler

print("Loading Breast Cancer Dataset...")
data = load_breast_cancer()
X, y = data.data, data.target

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42
)

# Train a model
print("Training Random Forest Classifier...")
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train_scaled, y_train)

# Save the model
print("Saving model to 'cancer_detection_model.pkl'...")
with open("cancer_detection_model.pkl", "wb") as f:
    pickle.dump(model, f)

# Create test CSV
print("Creating test data CSV...")
test_df = pd.DataFrame(X_test_scaled, columns=data.feature_names)
test_df['diagnosis'] = y_test  # 0 = malignant, 1 = benign

test_df.to_csv("cancer_test_data.csv", index=False)

print("\n✅ SUCCESS! Files created:")
print("   1. cancer_detection_model.pkl  <- Upload this in Step 1")
print("   2. cancer_test_data.csv        <- Upload this in Step 2")
print("\nNote: The target column is 'diagnosis' (0=malignant, 1=benign)")
