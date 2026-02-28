<div align="center">
  <img src="https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Books/3D/books_3d.png" width="100" />
  <h1>StudyAgent 🚀</h1>
  <p><strong>Your Ultimate AI-Powered Study Companion & Local-First Second Brain</strong></p>

  [![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=flat&logo=next.js)](#)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css)](#)
  [![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat&logo=prisma)](#)
  [![Ollama](https://img.shields.io/badge/Ollama-Local_AI-FFEEEE?style=flat&logo=ollama)](#)

</div>
<br/>

## 🌟 Why StudyAgent?
In modern education, information overload is real. Students and self-learners consume dozens of PDFs, presentations, and resources without a good way to actually **retain** or **process** them. 

**StudyAgent solves this by being a completely private, localized AI tutor.**
Instead of uploading your personal study material to a massive cloud AI, StudyAgent uses **Ollama** running entirely on your machine. This means your data is safe, queries are fundamentally free, and you get instant, offline-capable assistance. 

We built it to transform passive reading into **active learning** — you hand it a PDF or DOCX file, and it instantly acts as your tutor, generating beautiful Flashcards (with Spaced Repetition built-in), Quizzes, and structured Notes. 

---

## 📸 Sneak Peek

### 📖 Courses and Topics Dashboard
![Courses Dashboard](./public/screenshots/courses.png)

### 🤖 Chat with your Personalized AI Tutor
![AI Chatbot](./public/screenshots/chat.png)

### ✅ Track Your Study Plan and Tasks
![Task Manager](./public/screenshots/tasks.png)

---

## 🏗️ Architecture & How It Works

```mermaid
graph TD
    A[User / Student] -->|Uploads PDF/DOCX/TXT| B(Next.js App UI)
    B -->|API Routes| C{File Parsers}
    C -->|Extracts Text| D(SQLite via Prisma ORM)
    
    B -->|Click 'Generate Quiz/Notes'| E[AI Agent Workers API]
    E -->|Provides Context| F((Ollama Local AI))
    F -->|Returns Structured Output| E
    E -->|Saves to DB| D
    
    B -->|Requests Data| D
    B <-->|Chatbot Messages| F
```

1. **Frontend (The Brain's Dashboard)**: Built with Next.js (App Router) and styled with TailwindCSS v4 with premium glassmorphism. It serves as your primary interaction point.
2. **Text Extraction Engine**: Whenever you drag-and-drop a file (`.pdf`, `.docx`, `.pptx`, `.txt`), we use custom parsers (`unpdf`, `mammoth`, `pptx-parser`) in the backend API to extract raw study material.
3. **Database (Local Memory)**: Everything goes straight to your local `dev.db` (SQLite) managed by Prisma. Privacy is guaranteed.
4. **Ollama AI Agents (The Tutor)**: We interface with your local Ollama instance (using Mistral or Llama3). It pulls your study notes from your local SQLite db as context and uses them to intelligently construct Flashcards, MCQs, Action plans, and Chat responses.

---

## 🛠️ Built With (Tech Stack)

| Category | Technology | Reason for choosing |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router)** | For smooth API handling, server actions, and fast React UIs. |
| **Styling** | **TailwindCSS v4** | Enables rapid premium designing, dark-modes, and fine-tuned animations. |
| **Database** | **SQLite + Prisma v6** | SQLite ensures it works out-of-the-box locally, and Prisma gives ultimate type safety for a massive schema. |
| **AI Backend** | **Ollama** | Local, private, entirely free inference avoiding API costs or data-selling. |
| **Icons & UX** | **Lucide React** | Clean, beautiful, and consistent scalable vector icons. |

---

## ✨ Full Feature List

- **📚 Resource Organizer**: Group topics by Course. Drag and drop any format (PDF, PPTX, DOCX, Code, CSV) to instantly extract clean text.
- **📝 Automated Notes**: Let the AI "Notes Agent" distill sprawling 40-page PDFs into key structured takeaways.
- **🔄 Flashcards & Spaced Repetition**: We generate flashcards via AI and sort them automatically using an SM-2 inspired SRS (Spaced Repetition System). Rate them `Hard`, `Good`, or `Easy` and it tracks your memory limits!
- **💯 Quiz Engine**: Automatically create Multiple-Choice & Short Answer quizzes. Test your knowledge and the app automatically grades you.
- **💬 Conversational Chatbot**: Chat history paired directly with your AI tutor. Ask it to explain quantum computing or review your uploaded history.
- **📊 Productivity Tracking**: Kanban Task Board and AI-driven "Study Plans" generated based on deadlines and daily limits. 

---

## 🚀 Getting Started

### 1. Prerequisites
You will need Node.js, and **[Ollama](https://ollama.com/)** installed on your system.
For Ollama, you must have the `mistral` model downloaded:
```bash
ollama serve
ollama pull mistral
```

### 2. Installation
Clone the repository:
```bash
git clone https://github.com/Deepak-desk/StudyAgent.git
cd StudyAgent
```
Install NPM packages:
```bash
npm install
```

### 3. Setup Database
```bash
npx prisma db push
npx prisma generate
```

### 4. Run the App
```bash
npm run dev
```
Open **`http://localhost:3000`** and start your study journey! 


<br/>
<div align="center">
Made with ❤️ for students, developers, and lifelong learners.
</div>
