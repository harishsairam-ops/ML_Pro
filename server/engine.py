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
            if path.endswith('.pkl') or path.endswith('.joblib'):
                return joblib.load(path)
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

    # --- ADVANCED METRICS ---
    def check_overfitting(self, model, train_X, train_y, test_acc):
        """Checks if model performs significantly better on training data."""
        try:
            train_acc = model.score(train_X, train_y)
            overfitting_score = train_acc - test_acc
            
            status = "Low"
            if overfitting_score > 0.15: status = "High"
            elif overfitting_score > 0.05: status = "Medium"
            
            return {
                "train_acc": round(train_acc * 100, 2),
                "test_acc": round(test_acc * 100, 2),
                "overfitting_gap": round(overfitting_score * 100, 2),
                "status": status,
                "desc": "Train accuracy is much higher than test accuracy." if status == "High" else "Model generalizes well."
            }
        except Exception as e:
            print(f"Overfitting check failed: {e}")
            return None

    def check_leakage(self, train_df, test_df):
        """Checks for exact row matches between train and test sets."""
        try:
            # Simple intersection check based on feature columns
            # Assuming dataframes are passed with targets
            common = pd.merge(train_df, test_df, how='inner')
            leak_count = len(common)
            is_leaked = leak_count > 0
            
            return {
                "detected": is_leaked,
                "leak_count": leak_count,
                "status": "CRITICAL" if is_leaked else "Clean",
                "desc": f"Found {leak_count} overlapping rows between Train and Test." if is_leaked else "No data leakage detected."
            }
        except Exception as e:
            print(f"Leakage check failed: {e}")
            return None

    def check_stability(self, model, X, y):
        """Bootstrap stability check: variations in accuracy on subsets."""
        try:
            scores = []
            n_iterations = 5
            n_samples = len(X)
            
            for _ in range(n_iterations):
                # Bootstrap sample
                indices = np.random.choice(n_samples, int(n_samples * 0.8), replace=True)
                X_sample = X.iloc[indices]
                y_sample = y.iloc[indices]
                scores.append(model.score(X_sample, y_sample))
            
            stability_variance = np.var(scores)
            
            
            return {
                "variance": round(stability_variance, 5),
                "status": "Stable" if stability_variance < 0.005 else "Unstable",
                "desc": "Performance is consistent across data splits." if stability_variance < 0.005 else "High variance in model performance."
            }
        except Exception as e:
            print(f"Stability check failed: {e}")
            return None

    def check_classification_metrics(self, model, X, y):
        """Calculates F1, Recall, ROC-AUC, and Confusion Matrix."""
        try:
            from sklearn.metrics import recall_score, f1_score, confusion_matrix, roc_auc_score
            
            y_pred = model.predict(X)
            
            # Weighted average for multi-class support
            recall = recall_score(y, y_pred, average='weighted', zero_division=0)
            f1 = f1_score(y, y_pred, average='weighted', zero_division=0)
            
            # Confusion Matrix
            cm = confusion_matrix(y, y_pred)
            # Flatten if binary (TN, FP, FN, TP) - or keep simplistic for UI
            # For this MVP, let's extract binary values if 2x2, else just summary
            cm_dict = {}
            if cm.shape == (2, 2):
                tn, fp, fn, tp = cm.ravel()
                cm_dict = {"TN": int(tn), "FP": int(fp), "FN": int(fn), "TP": int(tp)}
            else:
                cm_dict = {"info": "Multi-class matrix available in console"}

            # ROC-AUC (Requires probabilities)
            auc = "N/A"
            try:
                if hasattr(model, "predict_proba"):
                    y_prob = model.predict_proba(X)
                    # Handle binary vs multi-class
                    if len(np.unique(y)) == 2:
                        auc = round(roc_auc_score(y, y_prob[:, 1]), 3)
                    else:
                        auc = round(roc_auc_score(y, y_prob, multi_class='ovr'), 3)
            except Exception as auc_err:
                print(f"AUC Check skipped: {auc_err}")

            return {
                "recall": round(recall, 3),
                "f1": round(f1, 3),
                "confusion_matrix": cm_dict,
                "roc_auc": auc
            }
        except Exception as e:
            print(f"Classification metrics failed: {e}")
            return None

    def evaluate_robustness(self, X, y, noise_levels=[0.01, 0.05, 0.1, 0.2], risk_model=None, train_df=None):
        baseline_acc = self.model.score(X, y)
        results = {
            "baseline_accuracy": round(baseline_acc * 100, 2),
            "robustness_score": None,
            "drops": [],
            "advanced_metrics": {}
        }

        # 1. Noise Simulation
        drops_map = {}
        for noise in noise_levels:
            X_noisy = self.generate_noise(X, noise_level=noise)
            noisy_acc = self.model.score(X_noisy, y)
            drop = baseline_acc - noisy_acc
            drops_map[noise] = drop
            results["drops"].append({
                "noise_level": noise,
                "accuracy": round(noisy_acc * 100, 2),
                "drop": round(drop * 100, 2) if drop > 0 else 0
            })

        # 2. Risk Calculation 
        if risk_model:
            features = pd.DataFrame([{
                'baseline_accuracy': baseline_acc,
                'drop_01': drops_map.get(0.01, 0.0),
                'drop_05': drops_map.get(0.05, 0.0),
                'drop_10': drops_map.get(0.1, 0.0),
                'drop_20': drops_map.get(0.2, 0.0)
            }])
            predicted_score = float(risk_model.predict(features)[0])
            results['robustness_score'] = max(0, min(100, predicted_score))
            results['calculation_method'] = 'ai_risk_model'
            
            score = results['robustness_score']
            if score < 50: results['risk_level'] = 'Critical'
            elif score < 70: results['risk_level'] = 'High'
            elif score < 85: results['risk_level'] = 'Medium'
            else: results['risk_level'] = 'Low'
        else:
            # Fallback Heuristic
            max_drop = max(d['drop'] for d in results['drops'])
            results['robustness_score'] = max(0, 100 - (max_drop * 1.5))
            results['calculation_method'] = 'heuristic'
            results['risk_level'] = 'Medium' # Placeholder

        # 3. Advanced Metrics Check (if train data provided)
        if train_df is not None:
            # Assuming last column is target for simple parsing, or passed separately
            # Ideally main.py parses this. For now let's assume usage pattern:
            # We need train_X and train_y. 
            # Let's handle separation in function args or assume train_df has 'target'
            # For this demo, we assume the user uploaded clean CSVs with 'target' or last col
            
            target_col = 'target' if 'target' in train_df.columns else train_df.columns[-1]
            train_X = train_df.drop(target_col, axis=1)
            train_y = train_df[target_col]
            
            # Overfitting
            results['advanced_metrics']['overfitting'] = self.check_overfitting(self.model, train_X, train_y, baseline_acc)
            
            # Leakage (Compare full DFs)
            # Reconstruct Test DF for comparison (assuming X doesn't have target, we add y)
            test_df = X.copy()
            test_df['target'] = y
            results['advanced_metrics']['leakage'] = self.check_leakage(train_df, test_df)
        
        # Stability (Always run on Test Data)
        results['advanced_metrics']['stability'] = self.check_stability(self.model, X, y)
        
        # Classification Metrics (Always run on Test Data)
        results['advanced_metrics']['classification'] = self.check_classification_metrics(self.model, X, y)

        return results

# Example Usage
if __name__ == "__main__":
    # Mock for testing (can be run directly if sklearn is installed)
    pass
