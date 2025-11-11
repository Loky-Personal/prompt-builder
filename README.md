# Prompt Builder - AI Prompt Designer

A Dockerized web application for designing high-quality AI prompts using a structured Role-Playing/Persona template. This application provides an intuitive interface for building prompts with five key sections: ROLE, TASK, INPUT, OUTPUT FORMAT, and TONE/STYLE.

## 🎯 Features

- **Structured Input Sections**: Five vertically stacked input sections (ROLE, TASK, INPUT, OUTPUT FORMAT, TONE/STYLE)
- **Keyword Suggestions**: Clickable keyword chips (20-50 terms per section) that can be inserted into inputs
- **Drag-and-Drop Uploads**: Support for PDFs, URLs, and image uploads
- **Auto-complete**: Suggestions based on previously entered data
- **History Management**: Search, load, and reuse old prompt sets
- **JSON Export**: Preview and copy combined prompt as structured JSON
- **Persistent Storage**: Hybrid storage using SQLite for metadata and file system for uploads

## 📁 Project Structure

```
prompt-builder/
├── backend/
│   ├── app.py                 # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── Dockerfile            # Backend container definition
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main React application
│   │   ├── components/       # React components
│   │   │   ├── PromptSection.jsx
│   │   │   ├── HistoryPanel.jsx
│   │   │   └── PreviewModal.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile            # Frontend container definition
├── data/
│   ├── uploads/              # Uploaded files (PDFs, images)
│   └── outputs/              # Output files
├── db/
│   └── promptdb.sqlite       # SQLite database (created automatically)
├── docker-compose.yml        # Docker Compose configuration
├── .env.example              # Environment variables template
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Ubuntu/Debian-based system (tested on Ubuntu Proxmox server)

### Installation

1. **Clone the repository** (if not already done):
   ```bash
   git clone <repository-url>
   cd prompt-builder
   ```

2. **Create environment file** (optional):
   ```bash
   cp .env.example .env
   # Edit .env if needed
   ```

3. **Build and run with Docker Compose**:
   ```bash
   docker-compose up -d --build
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Development Mode

#### Backend (Local Development)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend (Local Development)

```bash
cd frontend
npm install
npm run dev
```

## 📘 Architecture

### Backend (FastAPI)

The backend is built with Python FastAPI and provides RESTful API endpoints:

- **POST /api/prompts**: Create a new prompt
- **GET /api/prompts**: Get all prompts (with optional search filter)
- **GET /api/prompts/{id}**: Get a specific prompt
- **DELETE /api/prompts/{id}**: Delete a prompt
- **POST /api/upload**: Upload files (PDFs, images)
- **GET /api/files/{path}**: Serve uploaded files
- **POST /api/prompts/combine**: Combine inputs into JSON structure

### Frontend (React + TailwindCSS)

The frontend is a single-page application built with:
- **React 18**: UI framework
- **TailwindCSS**: Styling
- **Vite**: Build tool and dev server
- **Axios**: HTTP client
- **react-dropzone**: File upload with drag-and-drop

### Database (SQLite)

The application uses SQLite for storing prompt metadata:
- **prompts table**: Stores role, task, input, output_format, tone, keywords_used, uploaded_files, timestamps

### File Storage

Uploaded files are stored in date-based directories:
- `/data/uploads/YYYY-MM-DD/`: Uploaded files organized by date
- `/data/outputs/YYYY-MM-DD/`: Output files (if needed)

## 🎨 Usage

### Creating a Prompt

1. **Fill in the sections**:
   - **ROLE**: Define the persona, authority, or expertise
   - **TASK**: Define the core action or objective
   - **INPUT**: Provide the data or subject matter
   - **OUTPUT FORMAT**: Specify structure and type of the result
   - **TONE/STYLE**: Specify the voice, emotion, or attitude

2. **Use keyword suggestions**: Click on keyword chips to insert them into the input field

3. **Upload files**: Drag and drop PDFs or images, or click to select files

4. **Preview JSON**: Click "Preview JSON" to see the combined structure

5. **Save**: Click "Save Prompt" to store the prompt in the database

### Managing History

1. Click "History" to open the history panel
2. Search prompts using the search bar
3. Click on a prompt to load it into the form
4. Delete prompts by clicking the trash icon (appears on hover)

## 📊 Example JSON Output

When you submit a prompt, it generates a structured JSON object like this:

```json
{
  "ROLE": "You are an expert data scientist with 10 years of experience...",
  "TASK": "Analyze the following dataset and provide insights...",
  "INPUT": "[Your data or reference material here]",
  "OUTPUT FORMAT": "Provide a structured JSON response with the following fields...",
  "TONE/STYLE": "Write in a professional, yet approachable tone...",
  "keywords_used": ["expert", "analyze", "dataset"],
  "uploaded_files": ["uploads/2024-01-15/data.pdf"],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

See `example_prompt.json` for a complete example.

## 🔧 Configuration

### Environment Variables

- `VITE_API_URL`: Backend API URL (default: http://localhost:8000)
- `DATABASE_URL`: Database connection string (default: sqlite:///./db/promptdb.sqlite)
- `MAX_UPLOAD_SIZE`: Maximum file upload size in bytes (default: 10MB)
- `ALLOWED_EXTENSIONS`: Comma-separated list of allowed file extensions

### Docker Configuration

The application uses Docker Compose to orchestrate multiple services:
- **backend**: FastAPI application on port 8000
- **frontend**: React application on port 3000
- **volumes**: Persistent storage for data and database

## 🛠️ Maintenance

### Viewing Logs

```bash
docker-compose logs -f
```

### Stopping the Application

```bash
docker-compose down
```

### Removing All Data

```bash
docker-compose down -v
rm -rf data/uploads/* data/outputs/* db/*.sqlite
```

### Backup Database

```bash
cp db/promptdb.sqlite db/promptdb.sqlite.backup
```

## 🐛 Troubleshooting

### Port Already in Use

If ports 3000 or 8000 are already in use, modify `docker-compose.yml`:

```yaml
ports:
  - "3001:3000"  # Change frontend port
  - "8001:8000"  # Change backend port
```

### Database Issues

If the database doesn't initialize:
```bash
docker-compose down
rm -rf db/*.sqlite
docker-compose up -d
```

### File Upload Issues

Ensure the `data/uploads` directory has proper permissions:
```bash
chmod -R 755 data/
```

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on the GitHub repository.
