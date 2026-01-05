# Smart Instagram DM Assistant (MVP)

A Micro-SaaS helper that automates Instagram DMs, tags leads, and visualizes them on a dashboard.

## 🚀 Features
- **Auto-Replies**: Respond to keywords like "price", "service".
- **Lead Tagging**: Auto-tags leads as "Hot" or "Warm".
- **Dashboard**: Real-time view of conversations.
- **Human Handoff**: Pauses automation if a human intervention is detected.

## 🛠️ Tech Stack
- **Backend**: Node.js, Express, SQLite
- **Frontend**: React, Vite
- **Deployment**: Railway (ready)

## 📦 Deployment Instructions (Railway)

### Option 1: Railway CLI (Recommended)
1. **Install CLI**: `npm i -g @railway/cli`
2. **Login**: `railway login`
3. **Initialize**: `railway init`
4. **Deploy**: `railway up`

### Option 2: GitHub Integration
1. Push this code to a GitHub repository.
2. Go to [Railway.app](https://railway.app/).
3. Create a New Project -> "Deploy from GitHub repo".
4. Select your repository.
5. Railway will detect the Node.js app and deploy it.

## ⚙️ Environment Variables
You must set these in Railway -> Variables:
- `INSTAGRAM_ACCESS_TOKEN`: Your Meta Graph API Token
- `VERIFY_TOKEN`: Your Custom Verification Token (e.g., "mysecrettoken")

## 🏃‍♂️ Run Locally
1. `npm install`
2. `npm run build` (Builds the Frontend)
3. `npm start` (Runs the Server at port 3000)
