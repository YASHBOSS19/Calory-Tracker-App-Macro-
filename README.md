# 🥗 Meal Vision Quest

**Meal Vision Quest** is a custom, Full-Stack AI application designed and built from scratch to solve the challenge of automated nutritional tracking. By leveraging cutting-edge Vision AI, the app analyzes your food photos to provide instant nutritional insights, macro breakdowns, and historical tracking.

---

## 🚀 Key Features

- **AI Meal Scanning**: Simply upload a photo of your meal, and our Gemini-powered vision service will identify the food and estimate its nutritional content.
- **Dynamic Dashboard**: A beautiful, Apple Health-inspired dashboard to track your daily calories and macros (Protein, Carbs, Fats).
- **Meal History**: Keep a visual and data-driven log of everything you eat.
- **Secure Authentication**: Built-in user accounts with secure password hashing.
- **Premium UI/UX**: A smooth, responsive interface built with Framer Motion and Tailwind CSS v4.

---

## 🛠️ Technologies Used

### Backend
- **FastAPI**: High-performance Python web framework for building APIs.
- **Gemini API**: Google's state-of-the-art vision model for meal analysis.
- **SQLite & SQLAlchemy**: Lightweight database and ORM for structured data storage.
- **Pydantic**: Data validation and settings management.
- **Bcrypt**: Secure password hashing for user authentication.

### Frontend
- **React 19**: The latest version of the world's most popular UI library.
- **TypeScript**: Static typing for robust and maintainable code.
- **Vite**: Ultra-fast build tool and development server.
- **Tailwind CSS v4**: Modern, utility-first styling for a sleek look.
- **Framer Motion**: Fluid animations and transitions.
- **Lucide React**: Beautifully simple icons.
- **Axios**: Elegant HTTP client for API communication.

---

## 📁 Project Structure

```text
meal-vision-quest/
├── backend/                # FastAPI Application
│   ├── main.py             # API Entry point & Routes
│   ├── models.py           # SQLAlchemy Database Models
│   ├── schemas.py          # Pydantic Data Schemas
│   ├── database.py         # Database Configuration
│   ├── vision_service.py   # Gemini AI Integration
│   └── requirements.txt    # Python Dependencies
├── frontend/               # React + Vite Application
│   ├── src/
│   │   ├── components/     # Reusable UI Components
│   │   ├── pages/          # Main Page Layouts
│   │   └── api/            # Backend Integration Logic
│   ├── package.json        # Frontend Dependencies
│   └── vite.config.ts      # Vite Configuration
└── README.md               # Project Documentation
```

---

## 🚦 Getting Started

Follow these steps to get your local development environment up and running.

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

### 1. Backend Setup
Navigate to the `backend` directory and set up a Python virtual environment:

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Frontend Setup
Navigate to the `frontend` directory and install the required npm packages:

```bash
cd ../frontend

# Install dependencies
npm install
```

### 3. Environment Variables
Create a `.env` file in the `backend/` directory and add your Gemini API key:
```env
GEMINI_API_KEY=your_api_key_here
```

### 4. Running the Application
Start both the backend and frontend servers:

**Backend:**
```bash
cd backend
uvicorn main:app --reload
```

**Frontend:**
```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## 🚀 Deployment

### Backend — Render

1. Create a new **Web Service** on [Render](https://render.com) pointing at the `backend/` directory.
2. Set the **Start Command** to:
   ```
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
3. Add the following **Environment Variables** in the Render dashboard:

   | Variable | Description |
   |---|---|
   | `DATABASE_URL` | Neon (or other Postgres) connection string. Omit to use SQLite (not recommended in production). |
   | `GEMINI_API_KEY` | Your Google AI / Gemini API key. |
   | `ALLOWED_ORIGINS` | Comma-separated list of allowed frontend URLs, e.g. `https://my-app.vercel.app`. |

   > **Note:** On the free Render tier the service spins down after inactivity. The first request after a cold start can take up to **60 seconds** while the dyno wakes up. This is normal.

### Frontend — Vercel

1. Import the repository into [Vercel](https://vercel.com) and set the **Root Directory** to `frontend/`.
2. Add the following **Environment Variable** in the Vercel project settings:

   | Variable | Description |
   |---|---|
   | `VITE_API_URL` | The public URL of your Render backend, e.g. `https://meal-vision-quest.onrender.com`. |

3. Deploy. Vercel handles SPA routing automatically via `frontend/vercel.json`.

---

## 🌟 Acknowledgments
Built with ❤️ for health-conscious individuals who want to simplify their nutrition journey using the power of AI.
