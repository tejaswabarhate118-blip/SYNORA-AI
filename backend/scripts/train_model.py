#!/usr/bin/env python3
"""
SYNORA AI - Transaction Categorization Model Training Script
Trains a TF-IDF + Logistic Regression model on Indian transaction datasets.
"""
import os
import sys
import joblib
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.ml.categorizer import TRAINING_DATA, TransactionCategorizer
from app.core.config import settings

def main():
    print("=" * 60)
    print("SYNORA AI - ML Categorizer Training")
    print("=" * 60)

    texts = [x[0] for x in TRAINING_DATA]
    labels = [x[1] for x in TRAINING_DATA]

    print(f"Total training samples: {len(texts)}")
    print(f"Unique categories: {len(set(labels))}")

    # Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    print(f"Train set: {len(X_train)} samples, Test set: {len(X_test)} samples")

    categorizer = TransactionCategorizer()
    train_data = list(zip(X_train, y_train))
    categorizer.train(train_data)

    # Evaluate on test set
    preds = [categorizer.predict(t)[0] for t in X_test]
    acc = accuracy_score(y_test, preds)
    print("\nEvaluation Results on Holdout Test Set:")
    print(f"Overall Accuracy: {acc * 100:.2f}%\n")
    print(classification_report(y_test, preds, zero_division=0))

    # Re-train on full dataset for maximum production accuracy
    print("Re-training on full dataset for production...")
    categorizer.train(TRAINING_DATA)

    # Save to MODEL_PATH
    os.makedirs(os.path.dirname(settings.MODEL_PATH), exist_ok=True)
    joblib.dump(categorizer.model, settings.MODEL_PATH)
    print(f"Model successfully saved to: {settings.MODEL_PATH}")

    # Test sample predictions
    sample_queries = [
        "Swiggy lunch delivery order",
        "Uber ride to Koramangala",
        "Apollo Pharmacy paracetamol and cough syrup",
        "Tata Power monthly bill payment",
        "Netflix Premium HD subscription",
        "Decathlon running shoes",
        "Udemy Machine Learning bootcamp"
    ]
    print("\nSample Live Predictions:")
    for query in sample_queries:
        cat, conf = categorizer.predict(query)
        print(f"  '{query}' -> [{cat}] (Confidence: {conf*100:.1f}%)")

if __name__ == "__main__":
    main()
