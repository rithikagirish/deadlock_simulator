"""
Banker's Algorithm Implementation
Determines if system is in safe state and finds safe sequence
"""

from .matrix_operations import calculate_need_matrix


class BankersAlgorithm:
    def __init__(self, allocation, maximum, available):
        """
        Initialize Banker's Algorithm
        
        Args:
            allocation: 2D list - currently allocated resources
            maximum: 2D list - maximum demand of processes
            available: 1D list - available resources
        """
        self.allocation = allocation
        self.maximum = maximum
        self.available = available
        self.num_processes = len(allocation)
        self.num_resources = len(allocation[0])
        self.need = calculate_need_matrix(allocation, maximum)
        
        # Execution tracking
        self.execution_steps = []
        self.safe_sequence = []
    
    
    def is_safe_state(self):
        """
        Check if system is in safe state using safety algorithm
        
        Returns:
            dict: {
                'is_safe': bool,
                'safe_sequence': list,
                'execution_steps': list,
                'need': 2D list
            }
        """
        # Initialize Work and Finish vectors
        work = self.available.copy()
        finish = [False] * self.num_processes
        safe_sequence = []
        
        # Log initial state
        self.execution_steps.append({
            'step': 0,
            'description': 'Initial State',
            'work': work.copy(),
            'finish': finish.copy(),
            'action': "Starting Banker's Algorithm - Safety Check"
        })
        
        iteration = 1
        found = True
        
        # Find safe sequence
        while found and len(safe_sequence) < self.num_processes:
            found = False
            
            for i in range(self.num_processes):
                if not finish[i]:
                    # Check if Need[i] <= Work
                    can_allocate = all(
                        self.need[i][j] <= work[j] 
                        for j in range(self.num_resources)
                    )
                    
                    if can_allocate:
                        # Save work before update for logging
                        work_before = work.copy()
                        
                        # Process can finish - release resources
                        for j in range(self.num_resources):
                            work[j] += self.allocation[i][j]
                        
                        finish[i] = True
                        safe_sequence.append(i)
                        found = True
                        
                        # Log this step
                        self.execution_steps.append({
                            'step': iteration,
                            'description': f'Process P{i} can finish',
                            'process': i,
                            'work_before': work_before,
                            'work_after': work.copy(),
                            'finish': finish.copy(),
                            'action': f'Need[P{i}] ≤ Work. Resources allocated and released.',
                            'need_vector': self.need[i].copy(),
                            'allocation_vector': self.allocation[i].copy()
                        })
                        
                        iteration += 1
                        break
        
        is_safe = len(safe_sequence) == self.num_processes
        
        # Find deadlocked processes if any
        deadlocked = [i for i in range(self.num_processes) if not finish[i]]
        
        return {
            'is_safe': is_safe,
            'safe_sequence': safe_sequence,
            'deadlocked_processes': deadlocked,
            'execution_steps': self.execution_steps,
            'need': self.need,
            'final_work': work,
            'final_finish': finish
        }
    
    
    def simulate_request(self, process_id, request):
        """
        Simulate a resource request from a process
        
        Args:
            process_id: int - ID of requesting process
            request: list - requested resources
        
        Returns:
            dict: result of request simulation
        """
        # Check if request is valid
        for j in range(self.num_resources):
            if request[j] > self.need[process_id][j]:
                return {
                    'success': False,
                    'message': f'Request exceeds maximum claim of P{process_id}'
                }
            
            if request[j] > self.available[j]:
                return {
                    'success': False,
                    'message': f'Resources not available. P{process_id} must wait.'
                }
        
        # Temporarily allocate resources
        old_allocation = [row.copy() for row in self.allocation]
        old_available = self.available.copy()
        
        for j in range(self.num_resources):
            self.available[j] -= request[j]
            self.allocation[process_id][j] += request[j]
            self.need[process_id][j] -= request[j]
        
        # Check if new state is safe
        result = self.is_safe_state()
        
        if result['is_safe']:
            return {
                'success': True,
                'message': f'Request granted to P{process_id}. System remains in safe state.',
                'new_state': result
            }
        else:
            # Rollback allocation
            self.allocation = old_allocation
            self.available = old_available
            self.need = calculate_need_matrix(self.allocation, self.maximum)
            
            return {
                'success': False,
                'message': f'Request denied. Granting would lead to unsafe state.',
                'would_deadlock': True
            }
        