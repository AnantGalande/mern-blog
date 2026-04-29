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

### Step 2 — Connect to EC2

```bash
# On your LOCAL machine (Mac/Linux):
chmod 400 blog-key.pem
ssh -i blog-key.pem ubuntu@<YOUR-EC2-PUBLIC-IP>

# On Windows: Use PuTTY or Git Bash
```

---

### Step 3 — Install Node.js on EC2

```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node -v    # should show v20.x.x
npm -v     # should show 10.x.x
```

---

### Step 4 — Upload Project to EC2

**Option A: Git (Recommended)**
```bash
# On EC2:
sudo apt install -y git
git clone https://github.com/YOUR_USERNAME/mern-blog.git
cd mern-blog
```

**Option B: SCP from local machine**
```bash
# On LOCAL machine:
scp -i blog-key.pem -r ./mern-blog ubuntu@<EC2-IP>:~/mern-blog
```

---

### Step 5 — Configure Environment

```bash
# On EC2, inside the project folder:
cd ~/mern-blog
nano .env
```

Paste (replace with your real Atlas URI):
```
PORT=3000
MONGO_URI=mongodb+srv://bloguser:YourPassword123@cluster0.xxxxx.mongodb.net/mernblog?retryWrites=true&w=majority
```
Save: `Ctrl+X` → `Y` → `Enter`

---

### Step 6 — Install & Build

```bash
# Install backend dependencies
npm install

# Install frontend dependencies + build React
cd client && npm install && npm run build && cd ..

# Verify build was created
ls client/dist    # should show index.html, assets/, etc.
```

---

### Step 7 — Start the Server

```bash
node server/server.js
```

You should see:
```
✅ Connected to MongoDB Atlas
🚀 Server running on http://localhost:3000
```

Visit: `http://<YOUR-EC2-PUBLIC-IP>:3000`

---

### Step 8 — Keep Running with PM2 (Optional but Recommended)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start app with PM2
pm2 start server/server.js --name mern-blog

# Auto-restart on reboot
pm2 startup
pm2 save

# Useful PM2 commands
pm2 status          # check running processes
pm2 logs mern-blog  # view logs
pm2 restart mern-blog
pm2 stop mern-blog
```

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
