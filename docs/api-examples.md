# API Examples

## Issue a Credential

```bash
POST /api/credentials
Content-Type: application/json

{
  "type": "GymMembership",
  "payload": {
    "name": "John Doe",
    "memberId": "12345",
    "tier": "Premium"
  }
}
```

**Response:**
```json
{
  "id": "abc-123-def-456",
  "type": "GymMembership",
  "issuedAt": "2024-01-15T10:30:00Z",
  "payload": {
    "name": "John Doe",
    "memberId": "12345",
    "tier": "Premium"
  },
  "signature": "eyJ..."
}
```

## List All Credentials

```bash
GET /api/credentials
```

**Response:**
```json
[
  {
    "id": "abc-123-def-456",
    "type": "GymMembership",
    "issuedAt": "2024-01-15T10:30:00Z",
    "payload": {...},
    "signature": "eyJ..."
  }
]
```

## Get Credential by ID

```bash
GET /api/credentials/abc-123-def-456
```

## Verify Credential

```bash
POST /api/credentials/verify
Content-Type: application/json

{
  "id": "abc-123-def-456",
  "type": "GymMembership",
  "issuedAt": "2024-01-15T10:30:00Z",
  "payload": {...},
  "signature": "eyJ..."
}
```

**Response:**
```json
{
  "valid": true,
  "message": "Credential signature is valid"
}
```

## Delete Credential

```bash
DELETE /api/credentials/abc-123-def-456
```

**Response:**
```json
{
  "success": true,
  "message": "Credential deleted"
}
```

