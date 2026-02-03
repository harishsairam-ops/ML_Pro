import pandas as pd
import numpy as np
from sklearn.tree import DecisionTreeClassifier
import joblib

def create_bad_model():
    print("Generating synthetic weather data...")
    
    np.random.seed(42)
    n_samples = 500
    
    # Generate weather features
    temp = np.random.normal(25, 8, n_samples)
    humidity = np.random.normal(65, 20, n_samples)
    wind = np.random.normal(12, 6, n_samples)
    pressure = np.random.normal(1013, 12, n_samples)
    
    # Create target with some logic
    rain_prob = ((humidity > 70).astype(float) * 0.5 + 
                  (pressure < 1010).astype(float) * 0.3 +
                  (temp < 20).astype(float) * 0.2)
    y = (np.random.random(n_samples) < rain_prob).astype(int)
    
    X = pd.DataFrame({
        'temperature': temp,
        'humidity': humidity,
        'wind_speed': wind,
        'pressure': pressure
    })
    
    # Train an intentionally BAD model (depth=1 = decision stump)
    print("Training 'Bad' Decision Tree (max_depth=1)...")
    model = DecisionTreeClassifier(max_depth=1, random_state=42)
    model.fit(X, y)
    
    # Save Model
    joblib.dump(model, "bad_weather_model.pkl")
    print("✓ Saved bad_weather_model.pkl")

    # Add target for saving CSV (after training to avoid leakage)
    X['target'] = y
    # Save TRAIN data for overfitting check
    X.to_csv("weather_train_data.csv", index=False)
    print("✓ Saved weather_train_data.csv")
    
    # Create TEST data (separate from training)
    print("Generating test dataset...")
    np.random.seed(123)  # Different seed for test data
    n_test = 200
    
    test_temp = np.random.normal(25, 8, n_test)
    test_humidity = np.random.normal(65, 20, n_test)
    test_wind = np.random.normal(12, 6, n_test)
    test_pressure = np.random.normal(1013, 12, n_test)
    
    test_rain_prob = ((test_humidity > 70).astype(float) * 0.5 + 
                      (test_pressure < 1010).astype(float) * 0.3 +
                      (test_temp < 20).astype(float) * 0.2)
    test_y = (np.random.random(n_test) < test_rain_prob).astype(int)
    
    test_df = pd.DataFrame({
        'temperature': test_temp,
        'humidity': test_humidity,
        'wind_speed': test_wind,
        'pressure': test_pressure,
        'target': test_y
    })
    
    test_df.to_csv("weather_test_data.csv", index=False)
    print("✓ Saved weather_test_data.csv")
    
    # Show why it's bad
    train_acc = model.score(X, y)
    test_acc = model.score(test_df[['temperature', 'humidity', 'wind_speed', 'pressure']], test_df['target'])
    print(f"\nModel Performance:")
    print(f"  Training Accuracy: {train_acc:.3f}")
    print(f"  Test Accuracy: {test_acc:.3f}")
    print(f"  → This model is bad because max_depth=1 means it can only learn ONE simple rule!")

if __name__ == "__main__":
    create_bad_model()
