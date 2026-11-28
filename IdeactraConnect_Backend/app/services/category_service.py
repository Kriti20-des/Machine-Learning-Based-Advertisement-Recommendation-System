from typing import Dict, List

CATEGORY_KEYWORDS: Dict[str, List[str]] = {
    "Technology": [
        "python", "java", "javascript", "ai", "machine learning",
        "ml", "coding", "developer", "software", "programming",
        "azure", "cloud", "data", "computer"
    ],

    "Education": [
        "college", "university", "study", "exam",
        "course", "student", "teacher", "learning"
    ],

    "Sports": [
        "football", "cricket", "badminton",
        "tennis", "gym", "fitness", "running"
    ],

    "Fashion": [
        "dress", "shirt", "shoes", "nike",
        "adidas", "fashion", "style"
    ],

    "Food": [
        "pizza", "burger", "coffee", "restaurant",
        "food", "cake", "recipe"
    ],

    "Travel": [
        "trip", "vacation", "hotel",
        "flight", "beach", "mountain"
    ],
}


def predict_category(text: str) -> str:
    text = text.lower()

    scores = {}

    for category, keywords in CATEGORY_KEYWORDS.items():
        score = 0

        for keyword in keywords:
            if keyword in text:
                score += 1

        scores[category] = score

    best_category = max(scores, key=scores.get)

    if scores[best_category] == 0:
        return "General"

    return best_category