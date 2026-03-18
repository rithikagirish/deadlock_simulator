"""
Matrix utility functions for resource management
"""

def calculate_need_matrix(allocation, maximum):
    """
    Calculate Need matrix: Need[i,j] = Max[i,j] - Allocation[i,j]
    
    Args:
        allocation: 2D list of allocated resources
        maximum: 2D list of maximum demand
    
    Returns:
        2D list representing Need matrix
    """
    num_processes = len(allocation)
    num_resources = len(allocation[0])
    
    need = []
    for i in range(num_processes):
        row = []
        for j in range(num_resources):
            row.append(maximum[i][j] - allocation[i][j])
        need.append(row)
    
    return need


def validate_matrices(allocation, maximum, available):
    """
    Validate input matrices for correctness
    
    Returns:
        tuple: (is_valid: bool, error_message: str)
    """
    num_processes = len(allocation)
    num_resources = len(allocation[0])
    
    # Check matrix dimensions
    if len(maximum) != num_processes or len(maximum[0]) != num_resources:
        return False, "Matrix dimensions don't match"
    
    if len(available) != num_resources:
        return False, "Available vector dimension doesn't match"
    
    # Check for negative values
    for i in range(num_processes):
        for j in range(num_resources):
            if allocation[i][j] < 0 or maximum[i][j] < 0:
                return False, "Negative values not allowed in matrices"
            
            if allocation[i][j] > maximum[i][j]:
                return False, f"Process P{i}: Allocation[{j}] exceeds Maximum[{j}]"
    
    for j in range(num_resources):
        if available[j] < 0:
            return False, f"Available[{j}] cannot be negative"
    
    return True, ""


def matrix_to_string(matrix):
    """Convert matrix to readable string format"""
    return '\n'.join(['\t'.join(map(str, row)) for row in matrix])