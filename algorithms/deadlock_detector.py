"""
Deadlock Detection Algorithm
Detects if system is in deadlocked state
"""

from .matrix_operations import calculate_need_matrix


class DeadlockDetector:
    def __init__(self, allocation, maximum, available):
        """
        Initialize Deadlock Detector
        
        Args:
            allocation: 2D list - currently allocated resources
            maximum: 2D list - maximum demand (used for need calculation)
            available: 1D list - available resources
        """
        self.allocation = allocation
        self.maximum = maximum
        self.available = available
        self.num_processes = len(allocation)
        self.num_resources = len(allocation[0])
        self.need = calculate_need_matrix(allocation, maximum)
        
        self.execution_steps = []
    
    
    def detect_deadlock(self):
        """
        Detect if deadlock exists in current state
        
        Returns:
            dict: deadlock detection results
        """
        work = self.available.copy()
        finish = [False] * self.num_processes
        
        self.execution_steps.append({
            'step': 0,
            'description': 'Initial State - Deadlock Detection',
            'work': work.copy(),
            'finish': finish.copy(),
            'action': 'Starting deadlock detection algorithm'
        })
        
        iteration = 1
        found = True
        
        # Mark processes that can finish
        while found:
            found = False
            
            for i in range(self.num_processes):
                if not finish[i]:
                    # Check if process has resources allocated
                    has_resources = any(self.allocation[i][j] > 0 for j in range(self.num_resources))
                    
                    if not has_resources:
                        # Process with no resources can always finish
                        finish[i] = True
                        found = True
                        
                        self.execution_steps.append({
                            'step': iteration,
                            'description': f'Process P{i} has no allocated resources',
                            'work': work.copy(),
                            'finish': finish.copy(),
                            'action': f'P{i} can finish (no resources held)'
                        })
                        iteration += 1
                        continue
                    
                    # Check if allocated resources can be released
                    can_finish = all(
                        self.allocation[i][j] <= work[j] or self.allocation[i][j] == 0
                        for j in range(self.num_resources)
                    )
                    
                    if can_finish:
                        # Release resources
                        for j in range(self.num_resources):
                            work[j] += self.allocation[i][j]
                        
                        finish[i] = True
                        found = True
                        
                        self.execution_steps.append({
                            'step': iteration,
                            'description': f'Process P{i} can complete',
                            'work': work.copy(),
                            'finish': finish.copy(),
                            'action': f'Resources released by P{i}',
                            'allocation_vector': self.allocation[i].copy()
                        })
                        iteration += 1
                        break
        
        # Processes that couldn't finish are deadlocked
        deadlocked_processes = [i for i in range(self.num_processes) if not finish[i]]
        has_deadlock = len(deadlocked_processes) > 0
        
        return {
            'has_deadlock': has_deadlock,
            'deadlocked_processes': deadlocked_processes,
            'execution_steps': self.execution_steps,
            'need': self.need,
            'final_work': work,
            'final_finish': finish
        }
    
    
    def generate_rag_data(self, deadlocked_processes=None):
        """
        Generate Resource Allocation Graph data structure
        
        Returns:
            dict: RAG structure with nodes and edges
        """
        if deadlocked_processes is None:
            deadlocked_processes = []
        
        # Process nodes
        process_nodes = [
            {
                'id': f'P{i}',
                'type': 'process',
                'deadlocked': i in deadlocked_processes
            }
            for i in range(self.num_processes)
        ]
        
        # Resource nodes
        resource_nodes = [
            {
                'id': f'R{j}',
                'type': 'resource',
                'available': self.available[j]
            }
            for j in range(self.num_resources)
        ]
        
        # Allocation edges (Resource -> Process)
        allocation_edges = []
        for i in range(self.num_processes):
            for j in range(self.num_resources):
                if self.allocation[i][j] > 0:
                    allocation_edges.append({
                        'from': f'R{j}',
                        'to': f'P{i}',
                        'weight': self.allocation[i][j],
                        'type': 'allocation'
                    })
        
        # Request edges (Process -> Resource)
        request_edges = []
        for i in range(self.num_processes):
            for j in range(self.num_resources):
                if self.need[i][j] > 0:
                    request_edges.append({
                        'from': f'P{i}',
                        'to': f'R{j}',
                        'weight': self.need[i][j],
                        'type': 'request'
                    })
        
        return {
            'process_nodes': process_nodes,
            'resource_nodes': resource_nodes,
            'allocation_edges': allocation_edges,
            'request_edges': request_edges
        }
    