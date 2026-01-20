# 1. Base de données (Docker)
cd Tazkeer+
docker-compose up -d

# 2. Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

cd backend
source venv/Scripts/activate
uvicorn app.main:app --reload

# 3. Frontend (nouveau terminal)
cd frontend
npm install
npm run dev