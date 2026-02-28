# SonicCreative - Freelancer Work & Delivery Management System

A full-stack personal-use web application for a freelance graphic designer, using Google Sheets as the database.

## Features
- 📊 Dashboard with stats, charts, and quick actions
- 💼 Design Work management (CRUD)
- ✅ Personal Tasks with recurring support
- 🧾 Invoice management with inline status editing
- 🗂️ Design Archive with preview grid
- 💰 Profit tracking with monthly breakdown
- 🔔 Browser notifications for reminders
- 🌙 Dark mode support
- 🔐 Simple password authentication

## Setup Guide

### 1. Prerequisites
- Node.js 18+
- A Google account

### 2. Google Cloud Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable the **Google Sheets API**
4. Create a **Service Account**:
   - Go to IAM & Admin > Service Accounts
   - Create a new service account
   - Grant it "Editor" role
   - Create and download the JSON key
5. Copy the `client_email` and `private_key` from the JSON

### 3. Google Sheets Setup
1. Open the Google Sheet: `https://docs.google.com/spreadsheets/d/1ryn6CMP5OpluBr-DxUIwRQJaubTAlpaUo2XH_8bbgMc`
2. Share the sheet with your service account email (Editor access)
3. Create these tabs with the first row as headers:

**design_works**: `id, title, client_name, category, rate, cost, profit, invoice_number, payment_status, start_date, delivery_date, reminder_time, status, description, created_at, updated_at`

**personal_tasks**: `id, title, type, date, reminder_time, status, is_recurring, recurring_type, created_at, updated_at`

**design_archive**: `id, work_id, title, client_name, preview_image_url, final_file_url, file_type, version, created_at`

**invoices**: `id, work_id, invoice_number, client_name, title, rate, payment_status, delivery_date, created_at, updated_at`

### 4. Environment Variables
Create `.env.local` (or set in Vercel):
```env
GOOGLE_SHEET_ID=1ryn6CMP5OpluBr-DxUIwRQJaubTAlpaUo2XH_8bbgMc
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@your-project-id.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
ADMIN_PASSWORD=your_chosen_password
NEXTAUTH_SECRET=any_random_32_char_string
NEXTAUTH_URL=https://your-vercel-app.vercel.app
```

### 5. Local Development
```bash
npm install
npm run dev
```

### 6. Deploy to Vercel
1. Push to GitHub
2. Import repo in [Vercel](https://vercel.com)
3. Add all environment variables in Vercel project settings
4. Deploy!

### 7. Login
Visit your app URL and login with the `ADMIN_PASSWORD` you set.
