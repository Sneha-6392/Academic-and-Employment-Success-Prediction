from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np # Used in prediction logic

app = Flask(__name__)
CORS(app) # Enable CORS for frontend connection

# Load the trained models
try:
    LR_MODEL = joblib.load('lr_model_marks.pkl')
    LOGREG_MODEL = joblib.load('logreg_placement.pkl')
    KMEANS_MODEL = joblib.load('kmeans_cluster.pkl')
    PLACEMENT_PIPE = joblib.load('placement_preprocessor.pkl')
except FileNotFoundError:
    print("FATAL ERROR: Models not found. Run ML steps first.")

# --- Prediction Endpoint for Placement (Classification) ---
@app.route('/api/predict_placement', methods=['POST'])
def predict_placement():
    # 1. Get data from React frontend
    data = request.get_json()
    
    # 2. Convert dictionary input to DataFrame for model
    # Features required: gender, ssc_p, hsc_p, hsc_s, degree_p, degree_t, workex, etest_p, specialisation, mba_p
    input_df = pd.DataFrame([data])
    
    # 3. Apply the *fitted* preprocessor (OneHotEncoder, StandardScaler)
    # The preprocessor needs to be carefully applied to the exact columns used during training.
    # NOTE: You'll need to replicate the exact columns/order used in the training features (X_class).
    
    # Example for one model (requires careful feature selection based on your X_class):
    # filtered_df = input_df[['gender', 'ssc_p', 'hsc_p', ...]] 
    # X_transformed = PLACEMENT_PIPE.named_steps['preprocessor'].transform(filtered_df)
    
    # For simplicity, assuming the classification model (LOGREG_MODEL)
    # was trained on the output of PLACEMENT_PIPE applied to features:
    
    # 4. Predict
    placement_features = ['gender', 'ssc_p', 'hsc_p', 'hsc_s', 'degree_p', 'degree_t', 'workex', 'etest_p', 'specialisation', 'mba_p', 'salary']
    input_df['salary'] = 0 # Dummy salary column for preprocessor compatibility
    input_df = input_df.reindex(columns=placement_features, fill_value=None)
    
    X_transformed = PLACEMENT_PIPE.fit_transform(input_df)
    
    # Select features corresponding to X_class (remove the salary column added for preprocessor compatibility)
    # This step is the trickiest part and requires matching the column count/order of X_class
    X_pred = X_transformed[:, :-1] 
    
    probability = LOGREG_MODEL.predict_proba(X_pred)[0][1] # Probability of 'Placed' (class 1)
    prediction = LOGREG_MODEL.predict(X_pred)[0]
    
    status = "Placed" if prediction == 1 else "Not Placed"
    
    # 5. Return results
    return jsonify({
        'status': status,
        'probability': round(probability * 100, 2),
        'cluster_id': int(KMEANS_MODEL.predict(X_pred)[0]) # Example of adding cluster prediction
    })

# --- Prediction Endpoint for Marks (Regression) ---
@app.route('/api/predict_marks', methods=['POST'])
def predict_marks():
    # Similar logic for LR_MODEL using performance data features
    # ...
    
    return jsonify({'predicted_marks': 75.2}) # Placeholder for actual prediction

if __name__ == '__main__':
    # Set host='0.0.0.0' for deployment on Render
    app.run(debug=True, host='0.0.0.0')