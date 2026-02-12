# CollabSpace - Server Startup Guide

## ⚡ Quick Start (हमेशा यही करें)

### Backend Server शुरू करें:

**Option 1: Development Mode (Recommended)**
```powershell
cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\backend
npm run start:dev
```

**Option 2: Batch File (सबसे आसान)**
```powershell
cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\backend
.\start-backend.bat
```

### Frontend Server शुरू करें:
```powershell
cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\frontend
npm run dev
```

---

## 🔧 Port Error Fix करने के लिए (EADDRINUSE)

अगर `EADDRINUSE: address already in use` error आए, तो ये commands run करें:

### सभी Node Processes बंद करें:
```powershell
Get-Process node | Stop-Process -Force
```

### Port 4000 check करें:
```powershell
netstat -ano | findstr :4000
```

### Port 4000 पर चल रहे process को kill करें:
```powershell
netstat -ano | findstr :4000 | ForEach-Object { $pid = ($_ -split '\s+')[-1]; taskkill /F /PID $pid }
```

---

## 📋 Server Status Check

### Backend Check:
```
http://localhost:4000
```
Response में ये आना चाहिए:
```json
{
  "name": "CollabSpace API",
  "version": "1.0.0",
  "status": "running"
}
```

### Frontend Check:
```
http://localhost:3001
```
Login/Register page दिखना चाहिए

### API Documentation:
```
http://localhost:4000/api/docs
```

---

## 🎯 Testing Guide

### 1. Registration Test:
```
URL: http://localhost:3001/register
Email: test@example.com
Username: testuser
Password: Test123!
```

### 2. Login Test:
```
URL: http://localhost:3001/login
Email: test@example.com
Password: Test123!
```

### 3. Dashboard:
```
URL: http://localhost:3001/dashboard
```
यहां workspaces create और manage कर सकते हैं

---

## ⚠️ Common Errors और Solutions

### Error 1: Port 4000 already in use
**Solution:**
```powershell
Get-Process node | Stop-Process -Force
cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\backend
npm run start:dev
```

### Error 2: Database connection failed
**Solution:**
```powershell
# PostgreSQL service check करें
Get-Service postgresql-x64-17

# अगर stopped हो तो start करें
Start-Service postgresql-x64-17

# Database credentials verify करें
# Username: postgres
# Password: postgres
# Database: collabspace
```

### Error 3: Cannot POST /auth/register
**Solution:**
- Backend server running है ना check करें (http://localhost:4000)
- Frontend .env में `NEXT_PUBLIC_API_URL=http://localhost:4000` है ना check करें

### Error 4: Module not found
**Solution:**
```powershell
# Backend dependencies
cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\backend
npm install

# Frontend dependencies
cd c:\Users\lenovo\OneDrive\Desktop\Resume1\collabspace\frontend
npm install
```

---

## 🚀 Production Build

### Backend:
```powershell
cd backend
npm run build
npm start
```

### Frontend:
```powershell
cd frontend
npm run build
npm start
```

---

## 📁 Important Files

### Backend Configuration:
- `.env` - Environment variables (database, JWT secrets)
- `prisma/schema.prisma` - Database schema
- `src/main.ts` - Server entry point

### Frontend Configuration:
- `.env.local` - API URL और अन्य settings
- `src/lib/api-client.ts` - API requests handler
- `src/store/auth.store.ts` - Authentication state

---

## 💡 Helpful Commands

### Check running Node processes:
```powershell
Get-Process node
```

### Stop all Node processes:
```powershell
Get-Process node | Stop-Process -Force
```

### Check PostgreSQL service:
```powershell
Get-Service postgresql-x64-17
```

### View backend logs (development):
Server automatically shows logs in terminal

### Reset database:
```powershell
cd backend
npx prisma migrate reset
```

---

## 🎓 Development Workflow

1. **हमेशा पहले सभी Node processes बंद करें:**
   ```powershell
   Get-Process node | Stop-Process -Force
   ```

2. **Backend शुरू करें:**
   ```powershell
   cd backend
   npm run start:dev
   ```
   - Wait for "🚀 Server running on http://localhost:4000"

3. **Frontend शुरू करें (नई terminal window में):**
   ```powershell
   cd frontend
   npm run dev
   ```
   - Wait for "ready - started server on 0.0.0.0:3001"

4. **Browser में test करें:**
   - Backend: http://localhost:4000
   - Frontend: http://localhost:3001

---

## 🔗 URLs Summary

| Service | URL | Description |
|---------|-----|-------------|
| Backend API | http://localhost:4000 | Main API server |
| API Docs | http://localhost:4000/api/docs | Swagger documentation |
| Frontend | http://localhost:3001 | Web application |
| Login | http://localhost:3001/login | Login page |
| Register | http://localhost:3001/register | Signup page |
| Dashboard | http://localhost:3001/dashboard | User dashboard |

---

## 📞 Support

अगर कोई problem आए तो:
1. सभी terminals बंद करें
2. सभी Node processes kill करें: `Get-Process node | Stop-Process -Force`
3. Backend और Frontend दोबारा fresh start करें
4. अगर फिर भी issue हो तो database reset करें: `npx prisma migrate reset`

---

**Created:** February 12, 2026
**Last Updated:** February 12, 2026
**Version:** 1.0.0
