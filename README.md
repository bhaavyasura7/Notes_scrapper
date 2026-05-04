# Notes Scrapper

A production-ready web content scraping and note-taking platform that extracts, analyzes, and organizes articles from URLs. It uses Puppeteer for robust page scraping, Google Gemini AI for intelligent content analysis, and provides a modern React-based dashboard for managing scraped notes.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Database Design](#database-design)

---

## Features

- **Intelligent Web Scraping:** Uses Puppeteer with request interception and auto-scrolling to extract full article content, including lazy-loaded elements.
- **AI-Powered Analysis:** Integrates Google Gemini AI to generate summaries, extract key points, and auto-categorize scraped content.
- **Smart Content Extraction:** Employs a multi-tier selector strategy to identify article bodies across different website layouts.
- **Image Extraction:** Captures up to 5 relevant images per article with alt text and contextual explanations.
- **Note Management:** Full CRUD operations for scraped notes with favorites, search, filtering, and sorting.
- **Category System:** Hierarchical organization with categories and subcategories.
- **User Annotations:** Add personal notes to any scraped article.
- **Dark Mode Support:** Fully responsive UI with light and dark theme toggling.
- **Real-time Status Tracking:** Monitors scraping progress with pending, completed, and failed states.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, TailwindCSS, Framer Motion, Lucide React |
| Backend | Node.js, Express, MongoDB (Mongoose) |
| Scraping | Puppeteer, Cheerio |
| AI Analysis | Google Gemini API (gemini-2.0-flash) |
| Database | MongoDB |

---

## System Architecture

```mermaid
graph TD
    subgraph Client [Frontend: React and Vite]
        UI[Dashboard UI]
        RT[React Router]
        API_CLIENT[Axios Client]
    end

    subgraph Server [Backend: Node.js and Express]
        API[REST API]
        SCRAPER[Puppeteer Scraper]
        AI[Google Gemini Service]
        CTRL[Controllers]
    end

    subgraph Storage [Data Layer]
        MDB[(MongoDB)]
    end

    subgraph External [External Services]
        GEMINI[Google Gemini API]
        WEB[Target Websites]
    end

    UI <--> RT
    UI <--> API_CLIENT
    API_CLIENT <--> API
    API <--> CTRL
    CTRL <--> MDB
    CTRL <--> SCRAPER
    CTRL <--> AI
    SCRAPER -- HTTP --> WEB
    AI -- HTTP --> GEMINI
```

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- MongoDB (local instance or MongoDB Atlas)
- Google Gemini API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/bhaavyasura7/Notes_scrapper.git
   cd Notes_scrapper
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Environment Variables

Create a `.env` file in the `backend` directory.

**Backend (`backend/.env`):**
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
```

### Running Locally

1. Start the backend server (Port 5000):
   ```bash
   cd backend
   node server.js
   ```

2. Start the frontend development server (Port 5173):
   ```bash
   cd frontend
   npm run dev
   ```

3. Open the application in your browser:
   ```
   http://localhost:5173
   ```

### Default Ports

| Service | Port | Description |
|---------|------|-------------|
| Backend API | 5000 | Express server REST API |
| Frontend Dev | 5173 | Vite development server |
| MongoDB | 27017 | Database connection |

---

## Project Structure

### Backend (`backend/`)

```
backend/
├── config/              # Database and service configurations
├── controllers/         # Business logic for notes and categories
├── models/              # Mongoose schemas (Note, Category)
├── routes/              # API endpoint definitions
├── services/            # External service integrations (AI)
├── utils/               # Utility functions (text ranking)
├── scraper.js           # Puppeteer scraping engine
├── server.js            # Application entry point
└── .env                 # Environment variables
```

### Frontend (`frontend/src/`)

```
frontend/src/
├── components/
│   ├── common/          # Reusable components (NoteCard, StatsCard)
│   ├── layout/          # Layout components (Sidebar)
│   ├── modals/          # Modal dialogs (AddNote, NoteDetail, Confirmation)
│   └── views/           # Page views (Dashboard, AllNotes, Favorites, Categories)
├── services/
│   └── api.js           # Axios API client and endpoint wrappers
├── App.jsx              # Main application component
├── main.jsx             # Frontend entry point
└── index.css            # Global styles and theme variables
```

---

## API Endpoints

### Notes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes` | Retrieve all notes |
| POST | `/api/notes/scrape` | Scrape a URL and create a note |
| GET | `/api/notes/:id` | Get a specific note by ID |
| PUT | `/api/notes/:id` | Update a note |
| PUT | `/api/notes/:id/favorite` | Toggle favorite status |
| DELETE | `/api/notes/:id` | Delete a note |
| DELETE | `/api/notes/:id/images/:imageId` | Remove an image from a note |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | Retrieve all categories |
| POST | `/api/categories` | Create a new category |
| PUT | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |

---

## Database Design

```mermaid
erDiagram
    NOTE }o--|| CATEGORY : "belongs to"
    NOTE }o--o| CATEGORY : "subCategory"

    NOTE {
        string noteId
        string url
        string title
        string aiTitle
        string summary
        array keyPoints
        string rawText
        string status
        string error
        boolean favorite
        string userNote
        string category
        string subCategory
        array images
        date createdAt
        date updatedAt
    }

    CATEGORY {
        string name
        array subCategories
        boolean isDefault
        date createdAt
    }
```
