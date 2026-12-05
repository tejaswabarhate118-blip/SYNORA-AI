#!/usr/bin/env python3
"""
SYNORA AI - Root Seed Data Script
Tagline: Spend Smart. Save More. Live Better.

Generates 6 months of realistic Indian personal finance sample transactions,
budgets, multi-tier savings goals, and subscriptions for the demo account.
"""
import os
import sys

# Ensure backend is on PYTHONPATH
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend"))

from scripts.seed_demo import seed_database

if __name__ == "__main__":
    print("Initializing SYNORA AI 6-month Indian sample dataset...")
    seed_database()
