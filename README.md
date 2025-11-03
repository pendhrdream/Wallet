# Verifiable Credential Wallet

A simple Verifiable Credential Wallet application that allows users to issue, view, share, and verify credentials.

## Project Structure

```
verifiable-credential-wallet/
├── backend/          # Express + TypeScript API
├── frontend/         # React + Vite + TailwindCSS UI
├── data/             # Persistent storage (credentials.json, keys.json)
└── docker-compose.yml
```

## Getting Started

### Prerequisites

- Docker and Docker Compose (for containerized deployment)
- Node.js 18+ (for local development)

### Local Development

#### Option A: Run in Separate Terminals (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm install  # First time only
npm run dev
```
Backend will run on: http://localhost:3000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install  # First time only
npm run dev
```
Frontend will run on: http://localhost:5173

Then open http://localhost:5173 in your browser.

#### Option B: Run Both in One Terminal

Install `concurrently` globally:
```bash
npm install -g concurrently
```

Then from the project root:
```bash
concurrently "cd backend && npm run dev" "cd frontend && npm run dev"
```

### Running with Docker

```bash
docker-compose up --build
```

The application will be available at:
- Frontend: http://localhost
- Backend API: http://localhost:3000

## API Endpoints

- `POST /api/credentials` - Issue a new credential
- `GET /api/credentials` - List all credentials
- `GET /api/credentials/:id` - Get credential by ID
- `POST /api/verify` - Verify a credential
- `DELETE /api/credentials/:id` - Delete a credential
- `GET /api/health` - Health check

See `docs/api-examples.md` for detailed examples.

## Development

### Backend

```bash
cd backend
npm install
npm run dev      # Development with hot reload
npm run build    # Build for production
npm start        # Run production build
```

### Frontend

```bash
cd frontend
npm install
npm run dev      # Development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## Why Separate Terminals?

Running backend and frontend in separate terminals is recommended because:

1. **Clear Logs**: Each server has its own output, making it easier to see what's happening
2. **Independent Control**: You can stop/restart one server without affecting the other
3. **Better Debugging**: Error messages are clearly separated
4. **Standard Practice**: This is how most developers work with full-stack apps

## Troubleshooting

### Port Already in Use

If you see `EADDRINUSE` error:
- **Backend (port 3000)**: Find and stop the process: `netstat -ano | findstr :3000`
- **Frontend (port 5173)**: Vite will automatically try the next available port

### Connection Refused

- Make sure both servers are running
- Check that backend is accessible at http://localhost:3000/api/health
- Verify frontend proxy settings in `frontend/vite.config.ts`

## License

MIT
