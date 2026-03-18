"""
Deadlock Detection Algorithm
Detects if system is in deadlocked state using resource-request graph algorithm.

Fixed:
  - Processes with no allocation were marked finished without updating Work.
  - The can_finish check now correctly uses the need/request vector (not allocation <= work)
    to match the standard OS deadlock detection algorithm.
"""

from .matrix_operations import calculate_need_matrix


class DeadlockDetector:
    def __init__(self, allocation, maximum, available):
        """
        Initialize Deadlock Detector

        Args:
            allocation: 2D list - currently allocated resources
            maximum:    2D list - maximum demand (used for need calculation)
            available:  1D list - available resources
        """
        self.allocation   = allocation
        self.maximum      = maximum
        self.available    = available
        self.num_processes = len(allocation)
        self.num_resources = len(allocation[0])
        self.need          = calculate_need_matrix(allocation, maximum)

        self.execution_steps = []


    def detect_deadlock(self):
        """
        Detect if deadlock exists in current state using the standard algorithm:
        
        1. Work = Available
        2. For each process i: Finish[i] = (Allocation[i] == 0-vector)
        3. Find i such that Finish[i] == False AND Need[i] <= Work
           → if found: Work += Allocation[i], Finish[i] = True, goto 3
        4. Any process with Finish[i] == False is deadlocked.

        Returns:
            dict: deadlock detection results
        """
        work   = self.available.copy()
        finish = [
            all(self.allocation[i][j] == 0 for j in range(self.num_resources))
            for i in range(self.num_processes)
        ]

        self.execution_steps.append({
            'step':        0,
            'description': 'Initial State — Deadlock Detection',
            'work':        work.copy(),
            'finish':      finish.copy(),
            'action':      (
                'Work = Available. '
                'Processes with zero allocation are pre-marked as finished: '
                f'[{", ".join(f"P{i}" for i in range(self.num_processes) if finish[i])}]'
                if any(finish) else 'Work = Available. No pre-finished processes.'
            )
        })

        iteration = 1
        found     = True

        while found:
            found = False

            for i in range(self.num_processes):
                if finish[i]:
                    continue

                # Check if Need[i] <= Work (process can get resources it needs)
                can_finish = all(
                    self.need[i][j] <= work[j]
                    for j in range(self.num_resources)
                )

                if can_finish:
                    work_before = work.copy()
                    # Release allocated resources
                    for j in range(self.num_resources):
                        work[j] += self.allocation[i][j]

                    finish[i] = True
                    found      = True

                    self.execution_steps.append({
                        'step':              iteration,
                        'description':       f'Process P{i} can finish',
                        'process':           i,
                        'work':              work_before,
                        'work_before':       work_before,
                        'work_after':        work.copy(),
                        'finish':            finish.copy(),
                        'action':            f'Need[P{i}] ≤ Work → resources released back to Work.',
                        'need_vector':       self.need[i].copy(),
                        'allocation_vector': self.allocation[i].copy()
                    })
                    iteration += 1
                    break   # restart scan

        # Processes that couldn't finish are deadlocked
        deadlocked_processes = [i for i in range(self.num_processes) if not finish[i]]
        has_deadlock         = len(deadlocked_processes) > 0

        if has_deadlock:
            self.execution_steps.append({
                'step':    iteration,
                'description': 'Deadlock Detected',
                'work':    work.copy(),
                'finish':  finish.copy(),
                'action':  (
                    f'Processes {[f"P{i}" for i in deadlocked_processes]} '
                    'cannot proceed — circular wait (deadlock).'
                )
            })
        else:
            self.execution_steps.append({
                'step':    iteration,
                'description': 'No Deadlock',
                'work':    work.copy(),
                'finish':  finish.copy(),
                'action':  'All processes completed successfully — no deadlock.'
            })

        return {
            'has_deadlock':        has_deadlock,
            'deadlocked_processes': deadlocked_processes,
            'execution_steps':     self.execution_steps,
            'need':                self.need,
            'final_work':          work,
            'final_finish':        finish
        }


    def generate_rag_data(self, deadlocked_processes=None):
        """
        Generate Resource Allocation Graph data structure

        Returns:
            dict: RAG structure with nodes and edges
        """
        if deadlocked_processes is None:
            deadlocked_processes = []

        process_nodes = [
            {
                'id':         f'P{i}',
                'type':       'process',
                'deadlocked': i in deadlocked_processes
            }
            for i in range(self.num_processes)
        ]

        resource_nodes = [
            {
                'id':        f'R{j}',
                'type':      'resource',
                'available': self.available[j]
            }
            for j in range(self.num_resources)
        ]

        allocation_edges = [
            {
                'from':   f'R{j}',
                'to':     f'P{i}',
                'weight': self.allocation[i][j],
                'type':   'allocation'
            }
            for i in range(self.num_processes)
            for j in range(self.num_resources)
            if self.allocation[i][j] > 0
        ]

        request_edges = [
            {
                'from':   f'P{i}',
                'to':     f'R{j}',
                'weight': self.need[i][j],
                'type':   'request'
            }
            for i in range(self.num_processes)
            for j in range(self.num_resources)
            if self.need[i][j] > 0
        ]

        return {
            'process_nodes':    process_nodes,
            'resource_nodes':   resource_nodes,
            'allocation_edges': allocation_edges,
            'request_edges':    request_edges
        }