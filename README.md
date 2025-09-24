# 🚀 SvaraAI - Task & Project Management System

> A stunning, modern task management system with beautiful UI and powerful features

[![Next.js](https://img.shields.io/badge/Next.js-15.0-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express.js-4.18-green?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green?style=for-the-badge&logo=mongodb)](https://mongodb.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://typescriptlang.org/)

## ✨ Features

🔐 **Authentication** • JWT-based secure login & registration  
📊 **Dashboard** • Interactive charts and analytics  
📋 **Projects** • Full CRUD with beautiful UI  
✅ **Tasks** • Kanban board with drag-and-drop  
🎨 **Modern UI** • Glassmorphism & smooth animations  
📱 **Responsive** • Perfect on all devices  

## � Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd SvaraAI

# Install dependencies
npm install

# Start development servers
npm run dev
```

### Environment Setup

Create `.env.local` in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Create `.env` in the backend directory:
```env
MONGODB_URI=mongodb://localhost:27017/svaraai
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
PORT=5000
```

## � Access

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Modern styling with custom design system
- **React Hook Form** - Form management
- **Recharts** - Beautiful charts and analytics
- **@dnd-kit** - Drag-and-drop functionality
- **Framer Motion** - Smooth animations

### Backend
- **Express.js** - Fast, minimalist web framework
- **MongoDB** - NoSQL database with Mongoose ODM
- **JWT** - Secure authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
SvaraAI/
├── frontend/           # Next.js 15 application
│   ├── src/app/       # App Router pages
│   ├── src/components/ # Reusable UI components
│   └── src/lib/       # Utilities and API client
├── backend/           # Express.js API server
│   ├── src/models/    # Database schemas
│   ├── src/routes/    # API endpoints
│   └── src/middleware/ # Auth & validation
└── README.md
```

## 📸 Screenshots

### Dashboard
Beautiful analytics dashboard with interactive charts showing task statistics and project progress.

### Kanban Board
Intuitive drag-and-drop interface for managing tasks across different stages: Todo, In Progress, and Done.

### Project Management
Clean and modern interface for creating and managing projects with color coding and status tracking.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by the best task management tools
- Designed for productivity and beautiful user experience

---

**Made with ❤️ by the SvaraAI Team**