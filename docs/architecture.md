# Architecture Overview

## System Architecture

The Verifiable Credential Wallet is a full-stack application consisting of:

- **Backend API**: Express.js + TypeScript service handling credential operations
- **Frontend UI**: React + Vite application with TailwindCSS
- **Storage**: File-based persistence using JSON files

## Components

### Backend

- **Express Server** (`server.ts`): Main application entry point
- **Routes** (`routes.ts`): REST API endpoint definitions
- **Crypto** (`crypto.ts`): Cryptographic operations for signing/verification using ES256
- **Storage** (`storage.ts`): File I/O for credentials and keys persistence
- **JCS** (`jcs.ts`): JSON Canonicalization Scheme for deterministic signing
- **Types** (`types.ts`): TypeScript type definitions

### Frontend

- **App** (`App.tsx`): Main React application component
- **Components**:
  - `IssueForm.tsx`: Form for creating new credentials
  - `CredentialList.tsx`: Table displaying all credentials
  - `CredentialDetails.tsx`: Detailed view with share functionality
  - `VerifyPane.tsx`: Credential verification interface
- **API** (`api.ts`): React Query hooks for API communication

## Data Flow

1. **Issue Credential**: User submits form → Backend signs payload → Stores in `credentials.json`
2. **Verify Credential**: User pastes JSON → Backend verifies signature → Returns validation result
3. **Share Credential**: User copies JSON from detail view → Can be pasted elsewhere for verification

## Security Considerations

- Credentials are signed using ES256 (Elliptic Curve Digital Signature Algorithm)
- Private keys stored in `keys.json` (should be secured in production)
- Signature verification ensures credential integrity

## Deployment

Containerized with Docker Compose:
- Backend container exposes port 3000
- Frontend container served via Nginx on port 80
- Data volume mounted for persistence

