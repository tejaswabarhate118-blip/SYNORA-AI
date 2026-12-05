#!/usr/bin/env python3
"""
SYNORA AI - Production Database Seeder
Seeds realistic demo account for Indian personal finance:
- User: demo@synora.ai / Password123!
- 6 months of realistic transactions in INR (₹)
- Category budgets and overall monthly budget
- Multi-tier savings goals
- Active recurring subscriptions
- Proactive smart notifications
"""
import os
import sys
import random
from datetime import date, timedelta

# Add app parent directory to python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db.session import SessionLocal, Base, engine
from app.models.user import User
from app.models.transaction import Transaction
from app.models.budget import Budget
from app.models.goal import SavingsGoal
from app.models.subscription import Subscription
from app.models.notification import SmartNotification
from app.core.security import get_password_hash

def seed_database():
    print("=" * 60)
    print("SYNORA AI — Seeding Realistic 6-Month Indian Demo Data")
    print("=" * 60)

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Create or retrieve demo user
        demo_email = "demo@synora.ai"
        user = db.query(User).filter(User.email == demo_email).first()

        if not user:
            print(f"Creating user: {demo_email}...")
            user = User(
                email=demo_email,
                hashed_password=get_password_hash("Password123!"),
                full_name="Aarav Sharma",
                is_active=True,
                terms_accepted=True,
                marketing_accepted=False,
                currency="INR",
                monthly_salary=125000.0
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            print(f"User {demo_email} exists (ID: {user.id}). Refreshing related financial records...")
            # Clean old records for clean seed
            db.query(Transaction).filter(Transaction.user_id == user.id).delete()
            db.query(Budget).filter(Budget.user_id == user.id).delete()
            db.query(SavingsGoal).filter(SavingsGoal.user_id == user.id).delete()
            db.query(Subscription).filter(Subscription.user_id == user.id).delete()
            db.query(SmartNotification).filter(SmartNotification.user_id == user.id).delete()
            db.commit()

        # 2. Generate 6 Months of Realistic Transactions (~180 days)
        today = date.today()
        start_date = today - timedelta(days=180)
        random.seed(42)

        transactions_to_add = []

        # Merchants and recurring templates
        daily_dining = [
            ("Swiggy Lunch Box Delivery", "Food and Dining", 280, 560, "UPI"),
            ("Zomato Gourmet Dinner", "Food and Dining", 420, 1150, "UPI"),
            ("Blinkit Instant Groceries", "Food and Dining", 320, 850, "UPI"),
            ("Zepto 10 Min Daily Essentials", "Food and Dining", 220, 680, "UPI"),
            ("BigBasket Weekly Fresh Groceries", "Food and Dining", 1400, 2900, "Credit Card"),
            ("Third Wave Coffee Roasters Indiranagar", "Food and Dining", 240, 480, "UPI"),
            ("Haldiram's Sweets and Thali", "Food and Dining", 380, 750, "UPI"),
            ("Subway Footlong Sandwich", "Food and Dining", 290, 490, "UPI"),
            ("D-Mart Supermarket Monthly Staples", "Food and Dining", 2800, 4500, "Debit Card"),
            ("Chai Point Snacks and Tea", "Food and Dining", 160, 320, "UPI")
        ]

        transport_pool = [
            ("Uber Auto ride to Metro Station", "Transportation", 90, 180, "UPI"),
            ("Uber Premier ride to Office", "Transportation", 280, 540, "UPI"),
            ("Bangalore Metro Smart Card Top-up", "Transportation", 500, 500, "UPI"),
            ("Shell Petrol Station Fuel", "Transportation", 1500, 2400, "Credit Card"),
            ("Ola Cabs Airport Drop", "Transportation", 850, 1200, "Credit Card")
        ]

        shopping_pool = [
            ("Amazon India order - Tech Accessories", "Shopping", 650, 2400, "Credit Card"),
            ("Flipkart Electronics Home item", "Shopping", 1200, 4800, "Credit Card"),
            ("Myntra Casual Weekend Wear", "Shopping", 1499, 3400, "Credit Card"),
            ("Decathlon Sports Gear and Shoes", "Shopping", 999, 2800, "UPI"),
            ("Uniqlo India Linen Shirt", "Shopping", 1990, 2990, "Credit Card")
        ]

        entertainment_pool = [
            ("BookMyShow Movie Tickets PVR INOX", "Entertainment", 600, 1200, "Credit Card"),
            ("Steam Games Digital Purchase", "Entertainment", 799, 1999, "Credit Card"),
            ("Social Bar and Dining drinks with colleagues", "Entertainment", 1800, 3400, "Credit Card")
        ]

        healthcare_pool = [
            ("Apollo Pharmacy Prescription Medicines", "Healthcare", 350, 890, "UPI"),
            ("Tata 1mg Diagnostic Blood Profile", "Healthcare", 1200, 1800, "UPI"),
            ("Practo Dental Consultation & Cleaning", "Healthcare", 1500, 1500, "UPI")
        ]

        curr = start_date
        while curr <= today:
            # 1st of month: Salary credit
            if curr.day == 1:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=125000.0,
                    transaction_type="income",
                    category="Other",
                    description="Monthly Salary Credit — Tech Corp India",
                    date=curr,
                    merchant="Tech Corp India",
                    payment_mode="Net Banking",
                    notes="Direct payroll deposit",
                    confidence_score=0.99
                ))

            # 3rd of month: House Rent
            if curr.day == 3:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=26000.0,
                    transaction_type="expense",
                    category="Bills and Utilities",
                    description="Apartment Rent Transfer — Indiranagar 2BHK",
                    date=curr,
                    merchant="Landlord UPI",
                    payment_mode="UPI",
                    is_recurring=True,
                    confidence_score=0.98
                ))

            # 7th of month: Electricity
            if curr.day == 7:
                elec_amt = round(random.uniform(2100.0, 2900.0), 2)
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=elec_amt,
                    transaction_type="expense",
                    category="Bills and Utilities",
                    description="Bescom Electricity Bill Payment",
                    date=curr,
                    merchant="BESCOM",
                    payment_mode="UPI",
                    is_recurring=True,
                    confidence_score=0.97
                ))

            # 10th of month: Broadband
            if curr.day == 10:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=999.0,
                    transaction_type="expense",
                    category="Bills and Utilities",
                    description="Airtel Xstream Fiber Broadband 200Mbps",
                    date=curr,
                    merchant="Airtel",
                    payment_mode="UPI",
                    is_recurring=True,
                    confidence_score=0.98
                ))

            # 15th of month: Netflix
            if curr.day == 15:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=649.0,
                    transaction_type="expense",
                    category="Entertainment",
                    description="Netflix Premium 4K UHD Subscription",
                    date=curr,
                    merchant="Netflix India",
                    payment_mode="Credit Card",
                    is_recurring=True,
                    confidence_score=0.99
                ))

            # 18th of month: Spotify
            if curr.day == 18:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=119.0,
                    transaction_type="expense",
                    category="Entertainment",
                    description="Spotify Premium Individual Auto-debit",
                    date=curr,
                    merchant="Spotify",
                    payment_mode="Credit Card",
                    is_recurring=True,
                    confidence_score=0.99
                ))

            # 20th of month: Cult.fit
            if curr.day == 20:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=1750.0,
                    transaction_type="expense",
                    category="Healthcare",
                    description="Cult.fit Fitness & Gym Pass Monthly Auto-renew",
                    date=curr,
                    merchant="Cult.fit",
                    payment_mode="Credit Card",
                    is_recurring=True,
                    confidence_score=0.98
                ))

            # Mid-month Freelance design bonus (occurred twice)
            if curr.day == 14 and curr.month in [6, 9]:
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=25000.0,
                    transaction_type="income",
                    category="Other",
                    description="Freelance UI/UX Design Sprint Milestone Payout",
                    date=curr,
                    merchant="DesignStudio Client",
                    payment_mode="UPI",
                    notes="Consulting freelance milestone",
                    confidence_score=0.95
                ))

            # Daily / Weekly expenses simulation
            # Dining
            if random.random() < 0.65:
                desc, cat, low, high, pmode = random.choice(daily_dining)
                amt = round(random.uniform(low, high), 2)
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=amt,
                    transaction_type="expense",
                    category=cat,
                    description=desc,
                    date=curr,
                    payment_mode=pmode,
                    confidence_score=0.95
                ))

            # Commute
            if random.random() < 0.45:
                desc, cat, low, high, pmode = random.choice(transport_pool)
                amt = round(random.uniform(low, high), 2)
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=amt,
                    transaction_type="expense",
                    category=cat,
                    description=desc,
                    date=curr,
                    payment_mode=pmode,
                    confidence_score=0.95
                ))

            # Shopping
            if random.random() < 0.18:
                desc, cat, low, high, pmode = random.choice(shopping_pool)
                amt = round(random.uniform(low, high), 2)
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=amt,
                    transaction_type="expense",
                    category=cat,
                    description=desc,
                    date=curr,
                    payment_mode=pmode,
                    confidence_score=0.94
                ))

            # Entertainment / Weekend
            if curr.weekday() in [5, 6] and random.random() < 0.35:
                desc, cat, low, high, pmode = random.choice(entertainment_pool)
                amt = round(random.uniform(low, high), 2)
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=amt,
                    transaction_type="expense",
                    category=cat,
                    description=desc,
                    date=curr,
                    payment_mode=pmode,
                    confidence_score=0.92
                ))

            # Healthcare
            if random.random() < 0.08:
                desc, cat, low, high, pmode = random.choice(healthcare_pool)
                amt = round(random.uniform(low, high), 2)
                transactions_to_add.append(Transaction(
                    user_id=user.id,
                    amount=amt,
                    transaction_type="expense",
                    category=cat,
                    description=desc,
                    date=curr,
                    payment_mode=pmode,
                    confidence_score=0.96
                ))

            curr += timedelta(days=1)

        # High-ticket anomaly transactions
        transactions_to_add.append(Transaction(
            user_id=user.id,
            amount=16500.0,
            transaction_type="expense",
            category="Travel",
            description="IndiGo Flight Tickets Bangalore to Goa (Round Trip)",
            date=today - timedelta(days=45),
            merchant="IndiGo",
            payment_mode="Credit Card",
            is_anomaly=True,
            confidence_score=0.97
        ))

        transactions_to_add.append(Transaction(
            user_id=user.id,
            amount=24900.0,
            transaction_type="expense",
            category="Shopping",
            description="Apple iPad 10th Gen Purchase Croma Electronics",
            date=today - timedelta(days=22),
            merchant="Croma",
            payment_mode="Credit Card",
            is_anomaly=True,
            confidence_score=0.96
        ))

        db.add_all(transactions_to_add)
        db.commit()
        print(f"Seeded {len(transactions_to_add)} realistic transactions spanning 6 months.")

        # 3. Seed Budgets for current month and previous month
        current_mo_str = today.strftime("%Y-%m")
        prev_mo_date = (today.replace(day=1) - timedelta(days=1))
        prev_mo_str = prev_mo_date.strftime("%Y-%m")

        budgets_data = [
            ("OVERALL", 85000.0),
            ("Food and Dining", 18000.0),
            ("Shopping", 14000.0),
            ("Transportation", 7000.0),
            ("Bills and Utilities", 32000.0),
            ("Entertainment", 6000.0),
            ("Healthcare", 5000.0)
        ]

        for m_str in [current_mo_str, prev_mo_str]:
            for cat, limit in budgets_data:
                db.add(Budget(
                    user_id=user.id,
                    category=cat,
                    monthly_limit=limit,
                    month_year=m_str
                ))
        db.commit()
        print("Seeded monthly category budgets.")

        # 4. Seed Savings Goals
        goals = [
            SavingsGoal(
                user_id=user.id,
                title="Emergency Reserve Fund (6 Months Expenses)",
                target_amount=400000.0,
                current_amount=265000.0,
                deadline=date(today.year + 1, 6, 30),
                category="Safety Cushion",
                notes="High-interest liquid fund allocation"
            ),
            SavingsGoal(
                user_id=user.id,
                title="MacBook Pro M3 Max (36GB RAM)",
                target_amount=180000.0,
                current_amount=120000.0,
                deadline=date(today.year + 1, 3, 31),
                category="Gadgets",
                notes="For AI workflows and freelance design"
            ),
            SavingsGoal(
                user_id=user.id,
                title="Year-End Goa Holiday & Scuba",
                target_amount=45000.0,
                current_amount=36000.0,
                deadline=date(today.year, 12, 28),
                category="Travel",
                notes="Flight tickets already booked"
            ),
            SavingsGoal(
                user_id=user.id,
                title="Electric Scooter (Ather 450X)",
                target_amount=145000.0,
                current_amount=58000.0,
                deadline=date(today.year + 1, 9, 30),
                category="Vehicle",
                notes="Eco-friendly daily commute upgrade"
            )
        ]
        db.add_all(goals)
        db.commit()
        print("Seeded 4 multi-tier savings goals.")

        # 5. Seed Subscriptions
        subscriptions = [
            Subscription(
                user_id=user.id,
                name="Netflix Premium UHD",
                amount=649.0,
                billing_cycle="monthly",
                next_due_date=today + timedelta(days=12),
                category="Entertainment",
                merchant="Netflix India",
                is_active=True,
                detected_automatically=True
            ),
            Subscription(
                user_id=user.id,
                name="Spotify Premium Family",
                amount=179.0,
                billing_cycle="monthly",
                next_due_date=today + timedelta(days=15),
                category="Entertainment",
                merchant="Spotify",
                is_active=True,
                detected_automatically=True
            ),
            Subscription(
                user_id=user.id,
                name="Airtel Xstream Fiber 200Mbps",
                amount=999.0,
                billing_cycle="monthly",
                next_due_date=today + timedelta(days=7),
                category="Bills and Utilities",
                merchant="Airtel",
                is_active=True,
                detected_automatically=True
            ),
            Subscription(
                user_id=user.id,
                name="Cult.fit Fitness & Gym Pass",
                amount=1750.0,
                billing_cycle="monthly",
                next_due_date=today + timedelta(days=18),
                category="Healthcare",
                merchant="Cult.fit",
                is_active=True,
                detected_automatically=True
            )
        ]
        db.add_all(subscriptions)
        db.commit()
        print("Seeded active subscriptions.")

        # 6. Seed Smart Notifications
        notifications = [
            SmartNotification(
                user_id=user.id,
                title="Daily Spending Runway",
                message="You have a comfortable ₹1,420/day safe-to-spend allowance remaining for this month.",
                notification_type="info",
                is_read=False,
                action_link="/dashboard"
            ),
            SmartNotification(
                user_id=user.id,
                title="Bescom Electricity Bill Due Soon",
                message="Your Bescom bill is typically due on the 7th. Estimated amount: ~₹2,400.",
                notification_type="warning",
                is_read=False,
                action_link="/subscriptions"
            ),
            SmartNotification(
                user_id=user.id,
                title="Goal Progress Milestone!",
                message="You have crossed 80% on your Year-End Goa Holiday goal! Only ₹9,000 remaining.",
                notification_type="success",
                is_read=True,
                action_link="/goals"
            ),
            SmartNotification(
                user_id=user.id,
                title="High-Value Expense Detected",
                message="Apple iPad purchase of ₹24,900 at Croma was flagged for review.",
                notification_type="alert",
                is_read=False,
                action_link="/transactions"
            )
        ]
        db.add_all(notifications)
        db.commit()
        print("Seeded smart notifications.")

        print("=" * 60)
        print("SYNORA AI Database Seed Complete!")
        print("Demo Credentials:")
        print("  Email:    demo@synora.ai")
        print("  Password: Password123!")
        print("  Full Name: Aarav Sharma")
        print("  Monthly Salary: ₹1,25,000")
        print("=" * 60)

    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
