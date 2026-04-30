# MERN Blog — Deployment Guide
## For College Practical Exam

---

## 1. Project Folder Structure

```
mern-blog/
├── package.json              ← Root: scripts + backend deps
├── .env                      ← MongoDB URI (DO NOT commit)
├── .gitignore
│
├── server/
│   ├── server.js             ← Express entry point
│   ├── models/
│   │   └── Blog.js           ← Mongoose schema
│   └── routes/
│       └── blogs.js          ← REST API routes
│
└── client/                   ← React (Vite)
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx            ← All React code (CRUD UI)
        └── index.css          ← All styles
```

---

## 2. REST API Reference

| Method | Endpoint          | Description          |
|--------|-------------------|----------------------|
| GET    | /api/blogs        | Fetch all posts      |
| GET    | /api/blogs/:id    | Fetch one post       |
| POST   | /api/blogs        | Create a post        |
| PUT    | /api/blogs/:id    | Update a post        |
| DELETE | /api/blogs/:id    | Delete a post        |

---

## 3. MongoDB Atlas Setup (5 minutes)

1. Go to **https://cloud.mongodb.com** → Sign up / Log in
2. Click **"Build a Database"** → Choose **Free (M0)** tier
3. Select any cloud provider/region → Click **"Create"**
4. **Security Quickstart:**
   - Username: `bloguser`  Password: `YourPassword123`  → **Create User**
   - IP Access: Click **"Add My Current IP"** (for local dev)  
     For EC2: Add `0.0.0.0/0` to allow all IPs (exam convenience)
5. Click **"Connect"** → **"Drivers"** → Copy the connection string:
   ```
   mongodb+srv://bloguser:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. In your `.env` file, replace the placeholder:
   ```
   MONGO_URI=mongodb+srv://bloguser:YourPassword123@cluster0.xxxxx.mongodb.net/mernblog?retryWrites=true&w=majority
   ```
   *(Replace `<password>` with your actual password and add `/mernblog` before `?`)*

---

## 4. Local Development & Test

```bash
# From project root:
npm install          # installs backend deps
cd client && npm install && cd ..   # installs frontend deps

# Option A: Run in production mode (build first)
npm run build        # builds React into client/dist/
node server/server.js

# Option B: Dev mode (two terminals)
# Terminal 1:
node server/server.js
# Terminal 2:
cd client && npm run dev
```

Visit `http://localhost:3000`

---

## 5. AWS EC2 Deployment (Step-by-Step)

### Step 1 — Launch EC2 Instance

1. Log in to **AWS Console** → EC2 → **"Launch Instance"**
2. **Name:** `mern-blog-server`
3. **AMI:** Ubuntu Server 22.04 LTS (Free tier eligible)
4. **Instance type:** t2.micro (Free tier)
5. **Key pair:** Create new → name it `blog-key` → Download `.pem` file
6. **Security Group** — Add these inbound rules:
   | Type  | Port | Source    |
   |-------|------|-----------|
   | SSH   | 22   | My IP     |
   | HTTP  | 80   | Anywhere  |
   | Custom TCP | 3000 | Anywhere |
7. Click **"Launch Instance"**

---




Launch EC2 Instance
• OS: Amazon Linux / Ubuntu
• Instance: t2.micro
• Key pair: download .pem
Security Group (IMPORTANT)
SSH (22) → 0.0.0.0/0
HTTP (80) → 0.0.0.0/0
Custom TCP (3000) → 0.0.0.0/0
1. Connect to EC2
    cd Downloads
    chmod 400 key.pem
    ssh -i key.pem ec2-user@your-public-ip
(Connects your local system to the cloud server securely.)

3. Install Node.js & Git
    sudo yum install nodejs git -y
(Installs required software to run and download the project.)

5. Clone Project from GitHub
    git clone https://github.com/AnantGalande/mern-blog.git
    cd mern-blog
(Downloads your project code into the EC2 server.)
   
7. Fix package.json (IMPORTANT)
    nano package.json
(Removes recursive install script to prevent infinite npm loop.)
   
9. Install Backend Dependencies
    npm install
(Installs Node.js packages required for backend.)
   
11. Install Frontend Dependencies
    cd client
    npm install
    cd ..
(Installs React frontend dependencies.)

13. Create .env File
    nano .env
    MONGO_URI=your_mongodb_connection_string
(Stores MongoDB connection securely for backend use.)

15. Build React App
    npm run build
(Converts React code into production-ready static files.)

17. Run Server
    node server/server.js
(Starts backend server and serves frontend.)

19. Open in Browser
    http://your-public-ip:3000
(Access your deployed web application.)









---

## 6. Quick Exam Checklist

- [ ] MongoDB Atlas cluster created and IP whitelisted (`0.0.0.0/0`)
- [ ] `.env` file has correct `MONGO_URI`
- [ ] `npm install` completed (root)
- [ ] `cd client && npm install` completed
- [ ] `npm run build` completed — `client/dist/` exists
- [ ] `node server/server.js` shows "Connected to MongoDB"
- [ ] App accessible at `http://localhost:3000` or EC2 IP
- [ ] Can CREATE a blog post ✓
- [ ] Can VIEW all posts ✓
- [ ] Can EDIT a post ✓
- [ ] Can DELETE a post ✓

---

## 7. Common Errors & Fixes

| Error | Fix |
|-------|-----|
| `MongoServerError: bad auth` | Wrong password in MONGO_URI |
| `connection timed out` | Add your IP to Atlas Network Access |
| `Cannot GET /` | React build missing — run `npm run build` |
| `EADDRINUSE port 3000` | Kill process: `pkill -f node` or change PORT in `.env` |
| EC2 site not loading | Check Security Group has port 3000 open |

---

## 8. Three-Command Deploy (After Setup)

```bash
npm install
npm run build
node server/server.js
```

That's it. Your MERN blog is live. 🚀
