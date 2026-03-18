# Deadlock Detection & Banker's Algorithm Simulator

A comprehensive web-based simulator for demonstrating Operating System resource allocation concepts including deadlock detection and the Banker's Algorithm for deadlock avoidance.

## 🎓 Academic Overview

This project implements core OS concepts:

- **Banker's Algorithm**: Deadlock avoidance algorithm that determines if resource allocation leaves the system in a safe state
- **Deadlock Detection**: Identifies circular wait conditions and deadlocked processes
- **Resource Allocation Graph (RAG)**: Visual representation of resource dependencies
- **Safe State Analysis**: Finds safe sequences when they exist

## ✨ Features

### Core Algorithms
- ✅ Complete Banker's Algorithm implementation with safety checking
- ✅ Deadlock detection using resource allocation analysis
- ✅ Automatic Need matrix calculation (Max - Allocation)
- ✅ Step-by-step execution tracking

### User Interface
- 🎨 Modern, responsive web interface
- 📊 Dynamic matrix input with validation
- 🎯 Interactive Resource Allocation Graph visualization
- 📝 Detailed execution logs
- 💾 Export results to JSON

### Educational Value
- 📚 Step-by-step algorithm execution
- 🔍 Clear visualization of safe/unsafe states
- 🎨 Color-coded process states (safe, deadlocked, pending)
- 📖 Comprehensive execution logs for learning

## 🚀 Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Setup Instructions

1. **Clone or download the project:**
```bash
mkdir deadlock-simulator
cd deadlock-simulator
```

2. **Create project structure:**
```bash
# Create directories
mkdir -p algorithms utils static/css static/js static/examples templates

# Create __init__.py files
touch algorithms/__init__.py utils/__init__.py
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Run the application:**
```bash
python app.py
```

5. **Access the simulator:**
Open your browser and navigate to: