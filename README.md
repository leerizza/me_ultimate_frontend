# Menu Engineering System - Frontend

React + Vite frontend for Menu Engineering Restaurant Management System

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on: http://localhost:3000

Backend API should be running on: http://localhost:8000

## 📋 Features

### ✅ Phase 1 (Current)
- [x] Login page with authentication
- [x] Dashboard/Home page
- [x] Protected routes
- [x] Auth context & token management
- [x] API service with axios
- [x] Beautiful UI with TailwindCSS

### 🔄 Phase 2 (Next)
- [ ] Sales management
- [ ] Inventory management
- [ ] Menu management
- [ ] Reports & analytics

## 🎨 Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **TailwindCSS** - Styling
- **Context API** - State management

## 📁 Project Structure

```
src/
├── components/        # Reusable components
├── context/          # React contexts (Auth, etc)
├── pages/            # Page components
│   ├── Login.jsx
│   └── Dashboard.jsx
├── services/         # API services
│   └── api.js
├── utils/            # Utility functions
├── App.jsx           # Main app component
├── main.jsx          # Entry point
└── index.css         # Global styles
```

## 🔐 Authentication

### Test Credentials

```
Admin:    admin    / admin123
Manager:  manager  / manager123
Cashier:  cashier  / cashier123
Owner:    owner    / owner123
```

### How it works

1. User logs in with username/password
2. Backend returns JWT token + user data
3. Token stored in localStorage
4. Token added to all API requests via axios interceptor
5. Protected routes check for valid token
6. 401 responses auto-redirect to login

## 🎯 Available Scripts

```bash
# Development
npm run dev          # Start dev server (port 3000)

# Production
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🌐 API Proxy

Vite is configured to proxy `/api` requests to `http://localhost:8000`

This means:
- Frontend: `http://localhost:3000`
- API calls: `http://localhost:3000/api/v1/*` → `http://localhost:8000/api/v1/*`

## 🎨 Styling

Using TailwindCSS with custom components:

```jsx
// Buttons
<button className="btn-primary">Primary Button</button>
<button className="btn-secondary">Secondary Button</button>

// Inputs
<input className="input-field" />

// Cards
<div className="card">Content</div>
```

## 🔧 Environment Variables

Create `.env` file (optional):

```env
VITE_API_URL=http://localhost:8000
```

## 📝 Next Steps

1. **Phase 2**: Add Sales, Inventory, Menu pages
2. **Phase 3**: Add Reports & Analytics
3. **Phase 4**: Add Settings & User Management
4. **Phase 5**: Mobile responsive optimization

## 🐛 Troubleshooting

### CORS Issues
Make sure backend has CORS enabled for `http://localhost:3000`

### API Connection Failed
1. Check if backend is running on port 8000
2. Check proxy configuration in `vite.config.js`
3. Check network tab for errors

### Login Not Working
1. Verify backend is running: `http://localhost:8000/docs`
2. Check test credentials are created
3. Check browser console for errors

## 📞 Support

For issues or questions, check:
- Backend API docs: http://localhost:8000/docs
- React docs: https://react.dev
- Vite docs: https://vitejs.dev
