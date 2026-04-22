# DataViz Studio - Installation Guide

## Quick Start

### Step 1: Install Python Dependencies

The backend requires Python 3.9+ with the following packages. Run:

```bash
# Option A: If you have pip installed
cd /home/pete/Documents/Pete/SecondSemester/AI/Porject2/DataVizStudio/backend
pip install -r requirements.txt

# Option B: Install system-wide (requires sudo)
sudo apt update
sudo apt install python3-pip python3.12-venv
pip3 install -r requirements.txt

# Option C: Use conda (if available)
conda create -n dataviz python=3.10
conda activate dataviz
pip install -r requirements.txt
```

### Step 2: Install Frontend Dependencies

```bash
cd /home/pete/Documents/Pete/SecondSemester/AI/Porject2/DataVizStudio/frontend
npm install
```

### Step 3: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
# If you created venv:
source venv/bin/activate
# Or if using system Python:
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Step 4: Open the Application

Navigate to: http://localhost:5173

---

## Troubleshooting

### Missing python3-pip
```bash
sudo apt update
sudo apt install python3-pip
```

### Missing python3.12-venv
```bash
sudo apt install python3.12-venv
```

### npm install fails
Try clearing npm cache:
```bash
npm cache clean --force
npm install
```

### Port already in use
If port 8000 or 5173 is busy, change ports:
```bash
# Backend: change to port 8001
uvicorn app.main:app --reload --port 8001

# Frontend: edit vite.config.ts and change port to 5174
```

---

## Verify Installation

### Test Backend
Open browser to: http://localhost:8000/docs
You should see the FastAPI Swagger documentation.

### Test Frontend
Open browser to: http://localhost:5173
You should see the DataViz Studio home page.

---

## System Requirements

- **Python**: 3.9 or higher
- **Node.js**: 18 or higher
- **npm**: 9 or higher
- **RAM**: 2GB minimum
- **Disk**: 500MB free space

---

## Alternative: Docker (if available)

If you have Docker installed, you can use docker-compose:

```yaml
# docker-compose.yml (create this file in root)
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend
```

Then run:
```bash
docker-compose up --build
```
