"""
Input validation utilities
"""

def validate_positive_integer(value, name, min_val=1, max_val=100):
    """Validate positive integer input"""
    try:
        val = int(value)
        if val < min_val or val > max_val:
            return False, f"{name} must be between {min_val} and {max_val}"
        return True, val
    except (ValueError, TypeError):
        return False, f"{name} must be a valid integer"


def validate_matrix_input(matrix_data, num_rows, num_cols, matrix_name):
    """Validate matrix input from form data"""
    try:
        matrix = []
        for i in range(num_rows):
            row = []
            for j in range(num_cols):
                key = f"{matrix_name}_{i}_{j}"
                if key not in matrix_data:
                    return False, f"Missing value for {matrix_name}[{i}][{j}]", None
                
                val = int(matrix_data[key])
                if val < 0:
                    return False, f"{matrix_name}[{i}][{j}] cannot be negative", None
                row.append(val)
            matrix.append(row)
        
        return True, "", matrix
    except ValueError:
        return False, f"Invalid numeric value in {matrix_name}", None


def validate_vector_input(vector_data, size, vector_name):
    """Validate vector input from form data"""
    try:
        vector = []
        for i in range(size):
            key = f"{vector_name}_{i}"
            if key not in vector_data:
                return False, f"Missing value for {vector_name}[{i}]", None
            
            val = int(vector_data[key])
            if val < 0:
                return False, f"{vector_name}[{i}] cannot be negative", None
            vector.append(val)
        
        return True, "", vector
    except ValueError:
        return False, f"Invalid numeric value in {vector_name}", None