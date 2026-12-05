"""Readable names and general treatment advice for the 38 PlantVillage classes.

This is general guidance only. A real agricultural officer should confirm
the diagnosis and recommend products and doses for your area.
"""

HEALTHY_ADVICE = (
    "The plant looks healthy. Keep up regular watering, balanced fertilizer "
    "and routine scouting for pests and disease."
)

ADVICE = {
    "Apple___Apple_scab": "Remove and destroy fallen leaves. Prune for airflow. Apply a recommended fungicide from bud break, especially in wet weather.",
    "Apple___Black_rot": "Prune out cankers and dead wood, remove mummified fruit, and apply a recommended fungicide during the growing season.",
    "Apple___Cedar_apple_rust": "Remove nearby juniper or cedar hosts if possible. Apply a recommended fungicide from pink bud through petal fall.",
    "Cherry_(including_sour)___Powdery_mildew": "Prune for airflow, avoid overhead watering, and apply sulfur or another recommended fungicide at the first signs.",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": "Rotate crops, bury or remove crop residue, choose resistant hybrids, and apply a fungicide if infection is early and severe.",
    "Corn_(maize)___Common_rust_": "Plant resistant hybrids. Apply a recommended fungicide if pustules appear early on many leaves.",
    "Corn_(maize)___Northern_Leaf_Blight": "Use resistant hybrids, rotate crops, manage residue, and apply a fungicide if lesions spread before tasseling.",
    "Grape___Black_rot": "Remove mummified berries and infected canes, improve canopy airflow, and apply a recommended fungicide from early shoot growth.",
    "Grape___Esca_(Black_Measles)": "No cure. Prune out and destroy affected wood in dry weather, disinfect tools, and avoid large pruning wounds.",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": "Remove infected leaves, improve airflow, and apply a recommended fungicide if the spots keep spreading.",
    "Orange___Haunglongbing_(Citrus_greening)": "No cure. Remove infected trees, control the Asian citrus psyllid insect, and use disease-free planting material. Contact your agriculture office.",
    "Peach___Bacterial_spot": "Plant tolerant varieties, avoid overhead irrigation, and apply a recommended copper-based spray during the dormant and early season.",
    "Pepper,_bell___Bacterial_spot": "Use clean seed, rotate crops, avoid working in wet fields, and apply a recommended copper-based bactericide early.",
    "Potato___Early_blight": "Rotate crops, remove infected leaves, keep plants well fed and watered, and apply a recommended fungicide such as chlorothalonil or mancozeb.",
    "Potato___Late_blight": "Act quickly. Remove and destroy infected plants, avoid overhead watering, and apply a recommended fungicide. Do not store infected tubers.",
    "Squash___Powdery_mildew": "Improve airflow, avoid overhead watering, remove badly infected leaves, and apply sulfur or another recommended fungicide.",
    "Strawberry___Leaf_scorch": "Remove infected leaves after harvest, avoid overhead watering, space plants for airflow, and use a recommended fungicide if severe.",
    "Tomato___Bacterial_spot": "Use clean seed, rotate crops, avoid handling wet plants, and apply a recommended copper-based spray early.",
    "Tomato___Early_blight": "Remove lower infected leaves, mulch to stop soil splash, rotate crops, and apply a recommended fungicide.",
    "Tomato___Late_blight": "Act quickly. Remove and destroy infected plants, avoid overhead watering, and apply a recommended fungicide. It spreads fast in cool, wet weather.",
    "Tomato___Leaf_Mold": "Reduce humidity with ventilation and wider spacing, avoid wetting leaves, remove infected leaves, and apply a recommended fungicide.",
    "Tomato___Septoria_leaf_spot": "Remove infected lower leaves, mulch, avoid overhead watering, rotate crops, and apply a recommended fungicide.",
    "Tomato___Spider_mites Two-spotted_spider_mite": "Spray plants with water to wash mites off, use insecticidal soap or a recommended miticide, and avoid dusty, drought-stressed conditions.",
    "Tomato___Target_Spot": "Remove infected leaves, improve airflow, avoid overhead watering, rotate crops, and apply a recommended fungicide.",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": "No cure. Remove infected plants, control whiteflies (the carrier) with nets or recommended insecticides, and use resistant varieties.",
    "Tomato___Tomato_mosaic_virus": "No cure. Remove infected plants, wash hands and disinfect tools, do not use tobacco near plants, and use resistant varieties.",
}


def describe(class_name: str) -> dict:
    """Turn a raw class name into plant, condition and advice."""
    plant_raw, _, condition_raw = class_name.partition("___")
    plant = plant_raw.replace("_", " ").replace("(including sour)", "").strip()
    plant = plant.replace(",", "").strip()
    condition = condition_raw.replace("_", " ").strip()
    healthy = condition.lower() == "healthy"
    return {
        "plant": plant,
        "condition": "Healthy" if healthy else condition,
        "is_healthy": healthy,
        "advice": HEALTHY_ADVICE if healthy else ADVICE.get(
            class_name, "Ask an agricultural officer for treatment advice."
        ),
    }