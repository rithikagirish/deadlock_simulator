"""
Main Flask Application for Deadlock Simulator
"""

from flask import Flask, render_template, request, jsonify
from algorithms.banker_algorithm import BankersAlgorithm
from algorithms.deadlock_detector import DeadlockDetector
from algorithms.matrix_operations import validate_matrices
from utils.validators import (
    validate_positive_integer,
    validate_matrix_input,
    validate_vector_input
)

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here-change-in-production'


@app.route('/')
def index():
    """Render main input page"""
    return render_template('index.html')


@app.route('/api/run-bankers', methods=['POST'])
def run_bankers():
    """Run Banker's Algorithm on submitted data"""
    try:
        data = request.get_json()
        
        # Extract and validate inputs
        num_processes = data.get('numProcesses')
        num_resources = data.get('numResources')
        allocation = data.get('allocation')
        maximum = data.get('maximum')
        available = data.get('available')
        
        # Validate matrices
        is_valid, error_msg = validate_matrices(allocation, maximum, available)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Run Banker's Algorithm
        banker = BankersAlgorithm(allocation, maximum, available)
        result = banker.is_safe_state()
        
        return jsonify({
            'success': True,
            'result': result,
            'algorithm': 'bankers'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/detect-deadlock', methods=['POST'])
def detect_deadlock():
    """Run Deadlock Detection on submitted data"""
    try:
        data = request.get_json()
        
        # Extract inputs
        allocation = data.get('allocation')
        maximum = data.get('maximum')
        available = data.get('available')
        
        # Validate matrices
        is_valid, error_msg = validate_matrices(allocation, maximum, available)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Run Deadlock Detection
        detector = DeadlockDetector(allocation, maximum, available)
        result = detector.detect_deadlock()
        rag_data = detector.generate_rag_data(result['deadlocked_processes'])
        
        result['rag_data'] = rag_data
        
        return jsonify({
            'success': True,
            'result': result,
            'algorithm': 'deadlock_detection'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/simulate-request', methods=['POST'])
def simulate_request():
    """Simulate a resource request"""
    try:
        data = request.get_json()
        
        allocation = data.get('allocation')
        maximum = data.get('maximum')
        available = data.get('available')
        process_id = data.get('processId')
        request_vector = data.get('request')
        
        # Validate
        is_valid, error_msg = validate_matrices(allocation, maximum, available)
        if not is_valid:
            return jsonify({'error': error_msg}), 400
        
        # Run simulation
        banker = BankersAlgorithm(allocation, maximum, available)
        result = banker.simulate_request(process_id, request_vector)
        
        return jsonify({
            'success': True,
            'result': result
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)