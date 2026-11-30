 Skill Swap – Learn, Teach & Grow Together

Skill Swap is a web-based platform that connects people who want to learn new skills with people who are willing to teach them. Users can share their skills, discover learning partners, exchange requests, and communicate through WhatsApp.

The platform also includes AI-powered PDF summarization to make learning easier and more efficient.

## 🚀Features

- **User Authentication:** Secure signup and login using Firebase Authentication.
- **User Profiles:** Create profiles and manage skills.
- **Skill Management:** Add skills you want to teach and skills you want to learn.
- **Smart Matching:** Discover users with matching teaching and learning interests.
- **Skill Exchange Requests:** Send, receive, accept, and reject exchange requests.
- **Exchange Management:** Track sent and accepted exchange requests.
- **WhatsApp Integration:** Connect with learning partners through WhatsApp after accepting an exchange.
- **AI PDF Summarization:** Generate summaries of PDF learning materials using AI.
- **AI Provider Fallback:** Gemini as the primary AI provider with Grok as a fallback.

## 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- JavaScript
- Axios
- CSS

### Backend

- Node.js
- Express.js
- JavaScript
- Firebase Admin SDK

### Database

- MongoDB Atlas
- Mongoose

### Authentication

- Firebase Authentication

### AI Integration

- Google Gemini API

### Deployment

- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## 📁 Project Structure

```text
skill_swap/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── index.js
│   │
│   ├── package.json
│   └── .env
│
├── skill_swap/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   
│   │
│   ├── public/
│   ├── package.json
│   └── .env
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Kdhanush05/skill_swap.git
cd skill_swap
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Add the following environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string

GEMINI_API_KEY=your_gemini_api_key


FIREBASE_SERVICE_ACCOUNT_BASE64=your_firebase_service_account_base64
```

Configure your Firebase service account credentials securely.

Start the backend:

```bash
npm run dev
```

Backend runs locally at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd skill_swap
npm install
```

Create a `.env` file inside the `skill_swap` directory.

```env
VITE_API_URL=http://localhost:5000

VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

Start the frontend:

```bash
npm run dev
```

Frontend runs locally at:

```text
http://localhost:5173
```

## 🌐 Deployment

The application uses separate deployment services:

| Service        | Platform      |
| -------------- | ------------- |
| Frontend       | Vercel        |
| Backend        | Render        |
| Database       | MongoDB Atlas |
| Authentication | Firebase      |

Configure the production environment variables in the respective hosting dashboards. Set `VITE_API_URL` to your deployed backend URL.

## 🔐 Security

- Firebase Authentication for user identity verification.
- Firebase Admin SDK for backend token verification.
- Environment variables for sensitive credentials.
- MongoDB connection credentials are kept outside source code.
- API keys and service account credentials should never be committed to GitHub.

## 🎯 Project Objective

The main objective of Skill Swap is to create a collaborative learning community where people can exchange knowledge without depending entirely on traditional learning platforms.

Users can teach what they know, learn what they need, and grow together through skill-based collaboration.

## 👨‍💻 Developer

**Dhanush K**

GitHub: [https://github.com/Kdhanush05](https://github.com/Kdhanush05)

## 📄 License

This project is developed for educational and learning purposes.
