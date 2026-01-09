from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import os

# Initialize Flask App
app = Flask(__name__)
CORS(app)  # Allow React to talk to this backend

# Load the Model and Scaler
# We use absolute paths to ensure it works regardless of where you run the command
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'model', 'pcos_model.pkl')
SCALER_PATH = os.path.join(BASE_DIR, 'model', 'scaler.pkl')

try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    print("✅ Model and Scaler loaded successfully!")
except Exception as e:
    print(f"❌ Error loading model/scaler: {e}")
    model = None
    scaler = None

@app.route('/')
def home():
    return "PCOS API is Running!"

@app.route('/api/predict', methods=['POST'])
def predict():
    if not model or not scaler:
        return jsonify({'error': 'Model not loaded'}), 500

    try:
        # 1. Get data from React
        data = request.json
        
        # 2. Prepare the features 
        # CRITICAL: This list matches your training columns (minus the target 'PCOS')
        features = [
            float(data.get('age', 0)),
            float(data.get('weight', 0)),
            float(data.get('height', 0)),
            float(data.get('bmi', 0)),
            float(data.get('cycle_length', 0)),
            float(data.get('fsh', 0)),
            float(data.get('lh', 0)),
            float(data.get('lh_fsh_ratio', 0)),
            float(data.get('tsh', 0)),
            float(data.get('amh', 0)),
            float(data.get('prolactin', 0)),
            float(data.get('vitamin_d', 0)),
            # Handling Dropdowns (Convert 'yes'/'no' to 1/0)
            1 if str(data.get('irregular_cycle', '')).lower() == 'yes' else 0,
            1 if str(data.get('hair_growth', '')).lower() == 'excessive' else 0,
            1 if str(data.get('skin_darkening', '')).lower() == 'yes' else 0,
            1 if str(data.get('acne', '')).lower() == 'yes' else 0,
            # REMOVED: 'pcos' (This is the target, not an input feature)
        ]
        
        # 3. Reshape and Scale
        # We need a 2D array for the scaler/model
        features_2d = [features] 
        
        # FIXED: Uncommented this line so your data is scaled correctly
        final_features = scaler.transform(features_2d)

        # 4. Make Prediction
        prediction = model.predict(final_features)
        probability = model.predict_proba(final_features)[0][1] # Probability of "Yes"

        # 5. Send result back
        result = "High Risk" if prediction[0] == 1 else "Low Risk"
        
        return jsonify({
            'prediction': result,
            'score': float(probability)
        })

    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    # FIXED: Uses the PORT environment variable if available (for Render),
    # otherwise defaults to 5000 (for Local).
    port = int(os.environ.get("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)