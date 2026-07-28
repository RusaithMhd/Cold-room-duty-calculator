# Cold Room Landed Cost & Duty Calculator — Deployment Guide

This application is a **Next.js 16** project with a lightweight JSON file database (`prisma/dev.json`). 

Because it uses a **flat file database** rather than a traditional serverless database, the app needs **persistent filesystem storage** to keep user calculations, countries, and audit logs. This means **traditional serverless hosting like Vercel will not persist your data** (data is wiped every time a serverless function spins down).

To deploy this app correctly, you should run it inside a **Docker container** with a **persistent volume** attached to `/app/prisma`.

---

## 🛠️ Required Configuration (Environment Variables)

Before deploying, make sure you configure the following variables in your hosting provider's dashboard:

| Variable | Description | Example / Default |
|:---|:---|:---|
| `PORT` | The port the container listens on | `3000` |
| `NODE_ENV` | Mode for execution | `production` |
| `ODOO_URL` | Odoo Instance URL | `https://yourinstance.odoo.com` |
| `ODOO_DATABASE` | Odoo Database Name | `coldco_prod` |
| `ODOO_USERNAME` | Integration Account Username | `sales@coldco.com` |
| `ODOO_PASSWORD` | Integration Account API Key | `secret-apiKey-12345` |

---

## 🚀 Option 1: Render (Recommended & Easiest)

Render has a free tier and supports attaching persistent disks to Docker services.

1. **Push your code to GitHub**.
2. Log in to **[Render.com](https://render.com/)** and click **New > Web Service**.
3. Select your GitHub repository.
4. Set the following options:
   * **Runtime**: `Docker`
   * **Instance Type**: `Free` or `Starter`
5. Go to **Advanced**:
   * Click **Add Environment Variable** and enter your Odoo/port credentials.
   * Under **Disk (Persistent Volume)**, add a disk:
     * **Name**: `database-volume`
     * **Mount Path**: `/app/prisma`
     * **Size**: `1 GB` (More than enough for JSON files)
6. Click **Create Web Service**. Render will automatically build the multi-stage Dockerfile and mount the database volume.

---

## 🚂 Option 2: Railway (Highly Recommended)

Railway offers easy setup, automatic git-based builds, and persistent disk volume mounts.

1. Log in to **[Railway.app](https://railway.app)**.
2. Click **New Project > Deploy from GitHub repo** and select your repository.
3. Once the project is created, click on the service in the Railway canvas.
4. Go to **Settings > Volumes**:
   * Click **Add Volume**.
   * Name: `Prisma Data`
   * Mount Path: `/app/prisma`
5. Go to **Variables**:
   * Add your Odoo credentials (`ODOO_URL`, `ODOO_DATABASE`, `ODOO_USERNAME`, `ODOO_PASSWORD`).
   * Set `PORT` to `3000`.
6. Go to **Deployments** and click **Redeploy** to apply the mounted volume and environment variables.

---

## ☁️ Option 3: Fly.io (Developer Friendly)

Fly.io runs applications close to users on micro-VMs and supports persistent volumes easily.

1. Install the `flyctl` CLI and run `fly auth login`.
2. In your terminal, run `fly launch` in the project root:
   * It will detect the `Dockerfile` and configure a new app.
   * Do NOT deploy immediately when asked.
3. Create a persistent volume:
   ```bash
   fly volumes create prisma_data --size 1
   ```
4. Open the generated `fly.toml` file and add the volume mounts configuration:
   ```toml
   [mounts]
     source = "prisma_data"
     destination = "/app/prisma"
   ```
5. Deploy the app:
   ```bash
   fly deploy
   ```
6. Set credentials via the CLI:
   ```bash
   fly secrets set ODOO_URL="..." ODOO_DATABASE="..." ODOO_USERNAME="..." ODOO_PASSWORD="..."
   ```

---

## 🖥️ Option 4: Self-Hosted VPS (Docker Compose)

If you have a Linux virtual machine (Ubuntu, Debian, etc.), you can run the app with Docker Compose.

### Prerequisites
Make sure `docker` and `docker-compose` are installed:
```bash
sudo apt update && sudo apt install docker.io docker-compose -y
```

### Steps
1. Clone your project onto the server:
   ```bash
   git clone https://github.com/your-username/cold-room-duty-calculator.git
   cd cold-room-duty-calculator
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Edit the `.env` file with your real Odoo credentials:
   ```bash
   nano .env
   ```
4. Start the application in detached mode:
   ```bash
   docker-compose up -d --build
   ```
5. Check if it's running:
   ```bash
   docker ps
   ```
   The app will start on port `3000` and persist database modifications into `./prisma/dev.json` on your host system.

---

## 📦 Backing Up Your Database

Since all users, countries, calculations, and logs are kept in `prisma/dev.json`, backing up is as simple as copying that file.

* **On Self-Hosted VPS**: Back up the `./prisma/dev.json` file.
* **On Render/Railway**: You can access and download your database file using the provider's CLI or console shell access.
