# DataViz Studio - AI-Powered Data Visualization Platform

## Project Overview

DataViz Studio is an intelligent data visualization and analytics platform that leverages AI to provide automatic insights, smart chart recommendations, and natural language querying capabilities.

## Features

### Core Modules

1. **Data Import Module**
   - Support for CSV, Excel (.xlsx, .xls), and JSON files
   - Drag-and-drop upload interface
   - Automatic data type inference
   - Dataset management (list, delete)

2. **Auto-Analysis Engine**
   - Comprehensive statistical summaries (mean, std, min, max, median, skewness)
   - Data quality assessment (missing values tracking)
   - Correlation analysis for numeric columns
   - AI-powered insight generation

3. **Anomaly Detection**
   - Z-Score method for outlier detection
   - IQR (Interquartile Range) method
   - Visual anomaly reporting

4. **Visualization Recommender**
   - AI-driven chart type recommendations based on data characteristics
   - Support for 8 chart types: Bar, Line, Scatter, Pie, Histogram, Heatmap, Box Plot, Area
   - Confidence scores for recommendations
   - Automatic column mapping suggestions

5. **Interactive Dashboard**
   - One-click chart generation from recommendations
   - Multiple visualization types
   - Responsive chart rendering

6. **Natural Language Query (Chat)**
   - Ask questions about your data in plain English
   - Automatic chart generation for answers
   - Suggested questions for exploration
   - Support for: averages, sums, counts, correlations, distributions, trends

## Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI (Python)
- **Data Processing**: pandas, numpy
- **Statistical Analysis**: scipy, scikit-learn
- **Excel Support**: openpyxl

## Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- pip

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be available at `http://localhost:8000`
API documentation at `http://localhost:8000/docs`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage Guide

### 1. Import Data
- Navigate to "Import Data" page
- Drag and drop or select a CSV/Excel/JSON file
- Wait for upload confirmation
- Note the File ID for API usage

### 2. Explore Analysis
- Go to "Analysis" page
- Select your dataset
- View AI-generated insights
- Review statistical summaries
- Check for anomalies

### 3. Create Visualizations
- Open "Dashboard" page
- Select a dataset
- Click on recommended chart types
- View rendered charts

### 4. Ask Questions
- Go to "Ask Data" page
- Select your dataset
- Type a question or click a suggestion
- View answers with auto-generated charts

## API Endpoints

### Data Management
- `POST /api/data/upload` - Upload a dataset
- `GET /api/data/list` - List all datasets
- `GET /api/data/preview/{file_id}` - Get data preview
- `GET /api/data/info/{file_id}` - Get dataset info
- `DELETE /api/data/{file_id}` - Delete a dataset

### Analysis
- `GET /api/analysis/statistics/{file_id}` - Get statistical summary
- `GET /api/analysis/insights/{file_id}` - Get AI insights
- `GET /api/analysis/anomalies/{file_id}` - Detect anomalies
- `GET /api/analysis/correlations/{file_id}` - Get correlation matrix

### Visualization
- `GET /api/visualization/recommend/{file_id}` - Get chart recommendations
- `POST /api/visualization/render` - Render a chart
- `GET /api/visualization/chart-types` - List available chart types

### Chat Query
- `POST /api/chat/query` - Ask a natural language question
- `GET /api/chat/suggestions/{file_id}` - Get question suggestions

## Project Structure

```
DataVizStudio/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.tsx
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── DataImport.tsx
│   │   │   ├── Analysis.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   └── ChatQuery.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── backend/
│   └── app/
│       ├── routes/
│       │   ├── data.py
│       │   ├── analysis.py
│       │   ├── visualization.py
│       │   └── chat.py
│       ├── services/
│       │   ├── data_service.py
│       │   ├── analysis_service.py
│       │   ├── visualization_service.py
│       │   └── chat_service.py
│       ├── schemas/
│       │   ├── data.py
│       │   ├── analysis.py
│       │   ├── visualization.py
│       │   └── chat.py
│       └── main.py
├── tasks/
│   ├── todo.md
│   └── lessons.md
└── README.md
```

## AI Integration

This project demonstrates extensive use of AI in software development:

### Development Process
- **Requirement Analysis**: AI-assisted interpretation of project requirements
- **System Design**: AI-suggested architecture patterns
- **Code Generation**: Core services and components generated with AI assistance
- **Debugging**: AI-powered error detection and fix suggestions
- **Testing**: AI-generated test cases and edge case identification
- **Documentation**: AI-assisted documentation drafting

### Product Features
- **Automatic Insights**: Rule-based AI for data pattern detection
- **Smart Recommendations**: Heuristic-based chart type suggestions
- **Natural Language Processing**: Pattern matching for query interpretation
- **Anomaly Detection**: Statistical ML methods (Z-score, IQR)

## Sample Datasets

The platform works well with:
- Sales data (date, product, revenue, region)
- Student performance (student, subject, score, grade)
- Weather observations (date, temperature, humidity, precipitation)
- Financial data (date, stock, price, volume)
- Survey results (respondent, questions, ratings)

## Demo Screenshots

*Note: Add screenshots during final documentation*

## Team

- [Your Name] - Full Stack Development
- [Team Member 2] - [Role]
- [Team Member 3] - [Role]

## License

MIT License

## Acknowledgments

- Course: Artificial Intelligence - Final Project
- Date: April 2026
- AI Tools Used: [List the AI tools you used during development]
