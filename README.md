
# TeamOS AI 🚀

### AI-Powered Team Collaboration & Project Management Platform

TeamOS AI is a modern team collaboration and project management platform designed to help teams organize projects, manage tasks, collaborate efficiently, and gain actionable insights through AI.

It brings project management, team communication, meetings, documents, and intelligent workspace assistance together in one unified workspace.

> Building a smarter way for teams to plan, collaborate, and get work done.

---

## ✨ Features

### 📊 Dashboard
- Workspace overview with project and task statistics.
- Active project progress tracking.
- Upcoming tasks and recent team activity.
- AI workspace insights preview.

### 🏢 Workspace Management
- Create and manage workspaces.
- Organize team members and projects.
- Workspace overview and activity tracking.
- Support for different workspace roles.

### 📁 Project Management
- Create and organize projects.
- Track project progress.
- Monitor project tasks and status.
- Dedicated project detail pages.

### ✅ Task Management
- Kanban-style task management.
- Organize tasks by status and priority.
- Track deadlines and assignments.
- Task details, comments, and subtasks.

### 👥 Team Collaboration
- Team member management.
- Invite team members.
- Manage team information and roles.

### 📅 Meeting Management
- Schedule and organize meetings.
- Meeting details and participants.
- AI meeting summary interface.
- Action items and transcript preview.

### 📄 Document Management
- Upload and organize documents.
- Document preview interface.
- Search and manage workspace documents.

### 🤖 AI Assistant
- Conversational AI assistant interface.
- Workspace-related suggestions.
- AI-powered productivity features (planned).

### 🔔 Notifications & Search
- Centralized notification center.
- Read and unread notification management.
- Global search interface for workspace content.

### ⚙️ Settings
- Profile settings.
- Notification preferences.
- Security settings.
- Integration management interface.

---

## 🛠️ Tech Stack

### Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Lucide React
- Framer Motion

### Backend (Planned)
- Node.js
- Next.js API Routes
- MongoDB Atlas
- Mongoose

### Authentication (Planned)
- Better Auth
- Google OAuth
- Email & Password Authentication

### AI & Intelligence (Planned)
- Large Language Models (LLMs)
- Retrieval-Augmented Generation (RAG)
- AI-powered task planning
- Meeting summarization
- Intelligent workspace insights

### Tools & Deployment
- Git
- GitHub
- Vercel
- MongoDB Atlas

---

## 🏗️ Project Structure

```text
teamos-ai/
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── signup/
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── workspaces/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   ├── team/
│   │   │   ├── meetings/
│   │   │   ├── documents/
│   │   │   ├── activity/
│   │   │   ├── assistant/
│   │   │   ├── notifications/
│   │   │   ├── search/
│   │   │   └── settings/
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   └── components/
│       └── dashboard/
│
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/pranitaaeer/TeamOS-AI.git
```

### 2. Navigate to the Project

```bash
cd teamos-ai
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open in Browser

Visit:

```text
http://localhost:3000
```

---

## 🔐 Environment Variables

Create a `.env.local` file in the root directory.

```env
# Database
MONGODB_URI=

# Authentication
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# AI Integration
AI_API_KEY=
```

Add the environment variables as the corresponding integrations are implemented.

---

## 🗺️ Development Roadmap

- [x] Landing page
- [x] Authentication UI
- [x] Dashboard UI
- [x] Workspace management UI
- [x] Project management UI
- [x] Task management UI
- [x] Team management UI
- [x] Meeting management UI
- [x] Document management UI
- [x] AI assistant interface
- [x] Notifications interface
- [x] Global search interface
- [x] Settings interface
- [ ] Complete frontend navigation and testing
- [ ] Backend API development
- [ ] MongoDB integration
- [ ] Authentication and authorization
- [ ] Role-based access control (RBAC)
- [ ] Real-time collaboration
- [ ] AI-powered workspace assistant
- [ ] RAG-based document search
- [ ] AI meeting summaries and action items
- [ ] GitHub and calendar integrations
- [ ] Production deployment

---

## 🎨 Design Philosophy

TeamOS AI follows a modern dark-first design approach with:

- Minimal and intuitive user interfaces.
- Consistent design components.
- Responsive layouts.
- Smooth transitions and interactions.
- Clear visual hierarchy.
- Productivity-focused user experience.

---

## 🔮 Future Vision

The long-term goal of TeamOS AI is to evolve beyond traditional project management.

The platform aims to become an intelligent workspace that can:

- Identify project blockers.
- Detect potential deadline risks.
- Generate task recommendations.
- Summarize meetings and extract action items.
- Search internal workspace knowledge using RAG.
- Identify duplicate work across projects.
- Provide actionable team productivity insights.

---

## 👩‍💻 Author

**Pranita Aeer**

- GitHub: https://github.com/pranitaaeer
- LinkedIn: https://www.linkedin.com/in/pranitaaeer/

---

## 📄 License

This project is currently developed for learning, experimentation, and portfolio purposes.
