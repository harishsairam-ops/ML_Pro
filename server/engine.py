import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score
import joblib
import pickle
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class RobustnessEvaluator:
    def __init__(self, model_path: str):
        """
        Initialize with a path to a saved model.
        Supports .pkl and .joblib for now.
        """
        self.model = self._load_model(model_path)
        
    def _load_model(self, path: str):
        try:
            if path.endswith('.pkl'):
                with open(path, 'rb') as f:
                    return pickle.load(f)
            elif path.endswith('.joblib'):
                return joblib.load(path)
            # Add TF/H5 support here if needed
            else:
                raise ValueError("Unsupported file format. Use .pkl or .joblib")
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            raise e

    def predict(self, X):
        return self.model.predict(X)

    def evaluate(self, X, y):
        """
        Standard evaluation (clean data).
        """
        predictions = self.predict(X)
        return accuracy_score(y, predictions)

    def generate_noise(self, X, noise_level=0.1):
        """
        Inject Gaussian noise into the dataset.
        noise_level: Standard deviation of noise relative to feature std.
        """
        X_numeric = X.select_dtypes(include=[np.number]) # Only noise on numeric
        noise = np.random.normal(0, noise_level, X_numeric.shape)
        X_noisy = X.copy()
        X_noisy[X_numeric.columns] = X_numeric + noise
        return X_noisy

    def evaluate_robustness(self, X, y, noise_levels=[0.01, 0.05, 0.1, 0.2]):
        """
        Run simulations with varying noise levels.
        """
        results = {}
        
        # 1. Baseline
        baseline_acc = self.evaluate(X, y)
        results['baseline_accuracy'] = baseline_acc
        results['simulations'] = []

        # 2. Noise Injection Attacks
        for level in noise_levels:
            X_noisy = self.generate_noise(X, noise_level=level)
            acc = self.evaluate(X_noisy, y)
            drop = baseline_acc - acc
            results['simulations'].append({
                'type': 'noise_injection',
                'strength': level,
                'accuracy': acc,
                'drop': drop
            })

        # Calculate an overall score (0-100)
        # Simple heuristic: heavily penalize drops at low noise levels
        score = 100
        for res in results['simulations']:
            # If 5% noise causes >10% drop, penalty is high
            penalty = res['drop'] * 100 * (1 / (res['strength'] * 20)) # Weight logic
            score -= max(0, penalty)
        
        results['robustness_score'] = max(0, min(100, score))
        return results

# Example Usage
if __name__ == "__main__":
    # Mock for testing (can be run directly if sklearn is installed)
    pass
