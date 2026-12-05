import os
import joblib
import numpy as np
from typing import Tuple, List, Optional
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from app.core.config import settings

STANDARD_CATEGORIES = [
    "Food and Dining",
    "Shopping",
    "Transportation",
    "Education",
    "Entertainment",
    "Healthcare",
    "Bills and Utilities",
    "Travel",
    "Other"
]

# High quality realistic Indian merchant and narrative training data
TRAINING_DATA = [
    # Food and Dining
    ("Swiggy Order #9283 Bangalore", "Food and Dining"),
    ("Zomato Limited delivery Mumbai", "Food and Dining"),
    ("Blinkit Instant Groceries Gurgaon", "Food and Dining"),
    ("Zepto Quick Commerce 10 min delivery", "Food and Dining"),
    ("BigBasket Supermarket fruits vegetables", "Food and Dining"),
    ("Haldirams Sweets and Snacks Delhi", "Food and Dining"),
    ("Starbucks Coffee Bandra", "Food and Dining"),
    ("McDonalds burgers and fries", "Food and Dining"),
    ("Dominos Pizza India delivery", "Food and Dining"),
    ("KFC Chicken Connaught Place", "Food and Dining"),
    ("Chai Point tea and snacks", "Food and Dining"),
    ("Third Wave Coffee Roasters Indiranagar", "Food and Dining"),
    ("Biryani Blues order", "Food and Dining"),
    ("Mainland China fine dining dinner", "Food and Dining"),
    ("Subway sandwich meal", "Food and Dining"),
    ("Nature Basket gourmet foods", "Food and Dining"),
    ("D-Mart Supermarket groceries and snacks", "Food and Dining"),
    ("Local vegetable vendor UPI payout", "Food and Dining"),
    ("Blue Tokai Coffee order", "Food and Dining"),
    ("Behrouz Biryani lunch", "Food and Dining"),
    ("Social Pub and restaurant drinks food", "Food and Dining"),
    ("Cafe Coffee Day outlet", "Food and Dining"),

    # Shopping
    ("Amazon India Marketplace order", "Shopping"),
    ("Flipkart Internet Pvt Ltd electronics", "Shopping"),
    ("Myntra Designs clothes fashion", "Shopping"),
    ("Nykaa E-Retail cosmetics beauty", "Shopping"),
    ("Ajio Reliance Trends online shopping", "Shopping"),
    ("Tata CLiQ luxury watch order", "Shopping"),
    ("Zara India clothing retail", "Shopping"),
    ("H&M Hennes & Mauritz apparel", "Shopping"),
    ("Uniqlo India clothing store", "Shopping"),
    ("Decathlon sports gear shoes", "Shopping"),
    ("Croma Electronics laptop purchase", "Shopping"),
    ("Reliance Digital headphones", "Shopping"),
    ("Ikea India home furniture decor", "Shopping"),
    ("Lifestyle Stores clothing mall", "Shopping"),
    ("Shoppers Stop retail fashion", "Shopping"),
    ("Lenskart eyewear spectacles", "Shopping"),
    ("Boat audio wireless earphone", "Shopping"),
    ("Titan Eyeplus sunglasses", "Shopping"),
    ("Urban Company salon home cleaning", "Shopping"),

    # Transportation
    ("Uber India ride to airport Bangalore", "Transportation"),
    ("Ola Cabs auto fare Chennai", "Transportation"),
    ("Rapido Bike taxi ride Hyderabad", "Transportation"),
    ("Indian Oil Petrol Pump fuel", "Transportation"),
    ("Bharat Petroleum BPCL CNG gas refill", "Transportation"),
    ("Hindustan Petroleum HPCL diesel", "Transportation"),
    ("Shell India fuel station", "Transportation"),
    ("FASTag toll plaza debit NH48", "Transportation"),
    ("Namma Metro card recharge Bangalore", "Transportation"),
    ("Delhi Metro DMRC smartcard reload", "Transportation"),
    ("Mumbai Local railway season pass", "Transportation"),
    ("BluSmart Electric Mobility cab", "Transportation"),
    ("Parking ticket payment Phoenix Mall", "Transportation"),
    ("Zoomcar self drive car rental", "Transportation"),
    ("Car service oil change Honda workshop", "Transportation"),

    # Education
    ("Udemy online course Python full stack", "Education"),
    ("Coursera monthly subscription certificate", "Education"),
    ("IIT Madras continuing education fee", "Education"),
    ("Bits Pilani degree semester fee", "Education"),
    ("Crossword Bookstore paperback books", "Education"),
    ("Amazon Kindle book purchase", "Education"),
    ("Duolingo Super language subscription", "Education"),
    ("Unacademy subscription UPSC prep", "Education"),
    ("PhysicsWallah online batch fee", "Education"),
    ("Simplilearn data science certification", "Education"),
    ("College tuition hostel fees", "Education"),
    ("Cambridge English IELTS exam registration", "Education"),
    ("School textbook and stationery store", "Education"),

    # Entertainment
    ("Netflix India monthly streaming plan", "Entertainment"),
    ("Spotify Premium individual music", "Entertainment"),
    ("BookMyShow cinema tickets IMAX 3D", "Entertainment"),
    ("PVR Inox Cinemas movie ticket popcorn", "Entertainment"),
    ("Disney+ Hotstar annual subscription", "Entertainment"),
    ("Amazon Prime Video membership", "Entertainment"),
    ("SonyLIV subscription pack", "Entertainment"),
    ("YouTube Premium family music video", "Entertainment"),
    ("Steam games purchase counter strike", "Entertainment"),
    ("PlayStation Network PS Plus subscription", "Entertainment"),
    ("Apple Music family plan", "Entertainment"),
    ("Smaaash bowling and arcade games", "Entertainment"),
    ("Standup comedy show tickets Gurgaon", "Entertainment"),

    # Healthcare
    ("Apollo Pharmacy medicines prescription", "Healthcare"),
    ("Tata 1mg online pharmacy medicine delivery", "Healthcare"),
    ("Practo consultation Dr Sharma physician", "Healthcare"),
    ("Max Super Speciality Hospital checkup", "Healthcare"),
    ("Fortis Hospital OPD consultation", "Healthcare"),
    ("Dr Lal PathLabs blood tests diagnostic", "Healthcare"),
    ("SRL Diagnostics health package full body", "Healthcare"),
    ("Cult.fit gym membership annual pass", "Healthcare"),
    ("Gold Gym personal trainer fee", "Healthcare"),
    ("Dental clinic root canal cleaning", "Healthcare"),
    ("MedPlus pharmacy vitamin tablets", "Healthcare"),
    ("Health insurance Star Health premium", "Healthcare"),
    ("Care Health Insurance policy payment", "Healthcare"),

    # Bills and Utilities
    ("BESCOM Bangalore Electricity bill payment", "Bills and Utilities"),
    ("Tata Power electricity Mumbai bill", "Bills and Utilities"),
    ("Torrent Power electric utility payment", "Bills and Utilities"),
    ("Adani Electricity bill payment", "Bills and Utilities"),
    ("Airtel Fiber Broadband Wi-Fi recharge", "Bills and Utilities"),
    ("Jio Infocomm 5G postpaid plan", "Bills and Utilities"),
    ("Vodafone Idea Vi mobile postpaid bill", "Bills and Utilities"),
    ("Mahanagar Gas piped PNG gas cooking", "Bills and Utilities"),
    ("Indane LPG cylinder refill Bharat Gas", "Bills and Utilities"),
    ("BWSSB water supply sewage utility bill", "Bills and Utilities"),
    ("Municipal property tax online payment", "Bills and Utilities"),
    ("Tata Play DTH satellite dish recharge", "Bills and Utilities"),
    ("Apartment society monthly maintenance fee", "Bills and Utilities"),

    # Travel
    ("MakeMyTrip Flight ticket New Delhi to Goa", "Travel"),
    ("IRCTC Indian Railways ticket booking", "Travel"),
    ("Indigo Airlines 6E flight booking web checkin", "Travel"),
    ("Air India flight tickets Mumbai Kochi", "Travel"),
    ("Oyo Rooms hotel stay booking", "Travel"),
    ("Goibibo bus ticket reservation", "Travel"),
    ("Cleartrip resort weekend holiday", "Travel"),
    ("Airbnb homestay staycation Himachal", "Travel"),
    ("Taj Hotels luxury weekend stay", "Travel"),
    ("RedBus intercity AC sleeper bus ticket", "Travel"),
    ("Vistara Airlines flight reservation", "Travel"),

    # Other
    ("Monthly Salary credit ACME Technologies Ltd", "Other"),
    ("Freelance client payment wire transfer", "Other"),
    ("ATM Cash withdrawal SBI branch", "Other"),
    ("Zerodha Broking equity dividend credit", "Other"),
    ("Groww Mutual fund SIP debit", "Other"),
    ("HDFC Bank interest credited savings account", "Other"),
    ("Personal transfer to brother UPI", "Other"),
    ("Charity donation PM CARES Cry India", "Other"),
    ("Tax refund Income Tax Department India", "Other"),
    ("Government treasury cashback credit", "Other"),
]

class TransactionCategorizer:
    _instance: Optional['TransactionCategorizer'] = None

    def __init__(self):
        self.model: Optional[Pipeline] = None
        self.load_or_train()

    @classmethod
    def get_instance(cls) -> 'TransactionCategorizer':
        if cls._instance is None:
            cls._instance = TransactionCategorizer()
        return cls._instance

    def load_or_train(self):
        model_path = settings.MODEL_PATH
        if os.path.exists(model_path):
            try:
                self.model = joblib.load(model_path)
                return
            except Exception as e:
                print(f"Failed to load cached model from {model_path}: {e}")

        # Train new model
        self.train(TRAINING_DATA)

    def train(self, data: List[Tuple[str, str]]):
        texts = [x[0] for x in data]
        labels = [x[1] for x in data]

        pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(ngram_range=(1, 2), lowercase=True, max_features=5000)),
            ('clf', LogisticRegression(C=1.0, max_iter=200, random_state=42))
        ])

        pipeline.fit(texts, labels)
        self.model = pipeline

        # Save to disk
        os.makedirs(os.path.dirname(settings.MODEL_PATH), exist_ok=True)
        try:
            joblib.dump(pipeline, settings.MODEL_PATH)
        except Exception as e:
            print(f"Warning: could not save model to {settings.MODEL_PATH}: {e}")

    def predict(self, description: str) -> Tuple[str, float]:
        if not description or not description.strip():
            return ("Other", 0.50)

        # Quick keyword heuristics for 100% confidence common terms
        desc_lower = description.lower()
        if any(w in desc_lower for w in ["salary", "payroll", "dividend"]):
            return ("Other", 0.98)
        if any(w in desc_lower for w in ["swiggy", "zomato", "blinkit", "zepto", "restaurant", "cafe", "coffee", "food", "dining", "pizza", "burger", "biryani", "dhaba"]):
            return ("Food and Dining", 0.96)
        if any(w in desc_lower for w in ["uber", "ola", "rapido", "petrol", "diesel", "fuel", "fastag", "metro", "parking"]):
            return ("Transportation", 0.95)
        if any(w in desc_lower for w in ["netflix", "spotify", "bookmyshow", "hotstar", "prime video", "movie", "cinema", "theatre", "arcade"]):
            return ("Entertainment", 0.95)
        if any(w in desc_lower for w in ["electricity", "power", "water bill", "gas", "png", "lpg", "broadband", "wifi", "airtel", "jio", "vi bill"]):
            return ("Bills and Utilities", 0.95)
        if any(w in desc_lower for w in ["pharmacy", "medicine", "hospital", "clinic", "doctor", "diagnostic", "lab test", "gym", "cult.fit"]):
            return ("Healthcare", 0.95)
        if any(w in desc_lower for w in ["flight", "irctc", "train ticket", "hotel", "yatra", "makemytrip", "staycation", "resort"]):
            return ("Travel", 0.95)
        if any(w in desc_lower for w in ["course", "tuition", "udemy", "coursera", "college", "school fee", "book"]):
            return ("Education", 0.94)
        if any(w in desc_lower for w in ["amazon", "flipkart", "myntra", "nykaa", "ajio", "zara", "h&m", "croma", "shopping", "shoes", "clothes", "apparel", "store", "mall", "decathlon", "ikea", "lenskart"]):
            return ("Shopping", 0.95)

        if not self.model:
            return ("Other", 0.5)

        try:
            probs = self.model.predict_proba([description])[0]
            classes = self.model.classes_
            max_idx = np.argmax(probs)
            predicted_class = classes[max_idx]
            confidence = float(probs[max_idx])

            # If confidence is too low, default to Other or keep class with real confidence
            if confidence < 0.25:
                return ("Other", round(confidence, 2))
            return (predicted_class, round(confidence, 2))
        except Exception:
            return ("Other", 0.5)

    def predict_batch(self, descriptions: List[str]) -> List[Tuple[str, float]]:
        return [self.predict(d) for d in descriptions]

categorizer = TransactionCategorizer.get_instance()
