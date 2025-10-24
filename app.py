import math

from flask import Flask, render_template, jsonify, request
import requests
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configuration for Microburbs API
API_BASE_URL = 'https://www.microburbs.com.au/report_generator/api/'
HEADER = headers = {
            'Authorization': f'Bearer test',
            'Content-Type': 'application/json'
        }
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/property_search', methods=['GET'])
def property_search():
    return render_template('property.html')

@app.route('/property/details')
def property_details():
    return render_template('property_details.html')

##################


@app.route('/api/search', methods=['GET'])
def search_properties():
    suburb = request.args.get('suburb')
    property_type = request.args.get('property_type')

    if not suburb:
        return jsonify({'error': 'Suburb is required'}), 400

    # Build parameters for the API call
    params = {}
    if property_type:
        params['property_type'] = property_type
    params['suburb'] = suburb

    print(f"Making request to: {API_BASE_URL} - Query params: {params}")
    url = f"{API_BASE_URL}suburb/properties"
    response = requests.get(url, headers=HEADER, params=params)
    response.raise_for_status()
    print(response.json())
    cleaned_data = clean_json_data(response.json())

    return jsonify({
        'data': cleaned_data,
        'status_code': response.status_code
    })

def clean_json_data(obj):
    """Recursively clean NaN values from JSON data"""
    if isinstance(obj, dict):
        return {k: clean_json_data(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [clean_json_data(item) for item in obj]
    elif isinstance(obj, float) and math.isnan(obj):
        return None
    else:
        return obj




if __name__ == '__main__':
    print("Starting Microburbs API Interface...")
    print(f"API Base URL: {API_BASE_URL}")
    print("Open http://localhost:5000 in your browser")
    app.run(debug=True, host='0.0.0.0', port=5000)