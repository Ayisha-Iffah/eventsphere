# EventSphere API Reference

Base URL (local): `http://localhost:8000/api`  
Interactive docs: `http://localhost:8000/docs` (Swagger UI)

All endpoints that require authentication expect a Bearer token in the `Authorization` header:
```
Authorization: Bearer <access_token>
```

---

## Authentication — `/api/auth`

### `POST /api/auth/register`

Create a new user account.

**Request** (`application/json`)
```json
{
  "username": "arjun_dev",
  "email": "arjun@eventsphere.io",
  "password": "Password@123",
  "bio": "Full-stack developer",
  "location": "Bangalore",
  "skills": ["Python", "React", "Docker"],
  "interests": ["Hackathons", "Cloud", "AI"]
}
```

**Response** `201`
```json
{
  "id": 1,
  "username": "arjun_dev",
  "email": "arjun@eventsphere.io",
  "bio": "Full-stack developer",
  "location": "Bangalore",
  "skills": ["Python", "React", "Docker"],
  "interests": ["Hackathons", "Cloud", "AI"],
  "is_active": true,
  "created_at": "2026-11-10T09:00:00"
}
```

---

### `POST /api/auth/login`

Authenticate and receive a JWT token.

> **Important**: This endpoint uses `multipart/form-data`, not JSON. The `username` field must be the user's **email address**.

**Request** (`application/x-www-form-urlencoded` or `multipart/form-data`)
```
username=arjun@eventsphere.io
password=Password@123
```

**cURL example**
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -F "username=arjun@eventsphere.io" \
  -F "password=Password@123"
```

**Response** `200`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

### `GET /api/auth/me`

Get the currently authenticated user's profile.

**Auth**: Required

**Response** `200` — same shape as register response

---

## Events — `/api/events`

### `GET /api/events/`

List and filter events.

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `event_type` | string | Filter by type: `workshop`, `hackathon`, `meetup`, `college_event`, `community`, `online` |
| `search` | string | Full-text search on title and description |
| `location` | string | Filter by location string |
| `featured` | boolean | Only return featured events |
| `skip` | int | Pagination offset (default 0) |
| `limit` | int | Page size (default 20, max 100) |

**Response** `200`
```json
[
  {
    "id": 1,
    "title": "SAP ABAP Bootcamp",
    "short_description": "Three-day intensive ABAP workshop for beginners.",
    "event_type": "workshop",
    "date_start": "2026-11-20T09:00:00",
    "date_end": "2026-11-22T18:00:00",
    "location": "Bangalore",
    "venue": "SAP Labs India, Whitefield",
    "max_capacity": 60,
    "current_registrations": 47,
    "is_featured": true,
    "status": "published",
    "organizer": { "id": 3, "username": "priya_singh" },
    "tags": [{ "id": 1, "name": "SAP" }, { "id": 2, "name": "ABAP" }]
  }
]
```

---

### `POST /api/events/`

Create a new event.

**Auth**: Required

**Request** (`application/json`)
```json
{
  "title": "Cloud Native Hackathon",
  "description": "Build cloud-native apps on OpenStack in 24 hours.",
  "short_description": "24-hour OpenStack hackathon.",
  "event_type": "hackathon",
  "date_start": "2026-12-01T09:00:00",
  "date_end": "2026-12-02T09:00:00",
  "location": "Hyderabad",
  "venue": "IIIT Hyderabad, Gachibowli",
  "max_capacity": 200,
  "registration_deadline": "2026-11-28T23:59:00",
  "is_team_event": true,
  "is_featured": false,
  "status": "published",
  "tags": ["Cloud", "OpenStack", "Docker"]
}
```

**Response** `201` — same shape as list item

---

### `GET /api/events/{id}`

Get a single event by ID.

**Response** `200` — same as list item, plus full `description`

---

### `PUT /api/events/{id}`

Update an event.

**Auth**: Required (must be event organizer)

**Request**: any subset of the create body

**Response** `200` — updated event

---

### `DELETE /api/events/{id}`

Cancel an event (sets `status = "cancelled"`).

**Auth**: Required (must be event organizer)

**Response** `204`

---

### `GET /api/events/upcoming`

Return the next 10 events sorted by `date_start`.

**Response** `200` — array of events

---

### `GET /api/events/featured`

Return featured events (`is_featured = true`).

**Response** `200` — array of events

---

## Registrations — `/api/events/{event_id}`

### `POST /api/events/{event_id}/register`

Register the authenticated user for an event. If the event is at capacity, the user is waitlisted.

**Auth**: Required

**Response** `201`
```json
{
  "id": 42,
  "user_id": 5,
  "event_id": 1,
  "status": "registered",
  "registered_at": "2026-11-10T14:30:00",
  "qr_code": "a3f9c821-..."
}
```

---

### `DELETE /api/events/{event_id}/register`

Cancel the authenticated user's registration.

**Auth**: Required

**Response** `204`

---

### `POST /api/events/{event_id}/checkin`

Check in the authenticated user (sets status to `attended`).

**Auth**: Required

**Response** `200`
```json
{
  "status": "attended",
  "check_in_time": "2026-11-20T09:15:00"
}
```

---

### `GET /api/events/{event_id}/attendees`

List all registrations for an event.

**Auth**: Required (must be event organizer)

**Response** `200`
```json
[
  {
    "id": 42,
    "user": { "id": 5, "username": "arjun_dev" },
    "status": "registered",
    "registered_at": "2026-11-10T14:30:00"
  }
]
```

---

## Teams — `/api/teams`

### `POST /api/teams/`

Create a team for a hackathon event.

**Auth**: Required

**Request**
```json
{
  "name": "Cloud Ninjas",
  "description": "Building a serverless event platform on OpenStack.",
  "event_id": 3,
  "max_size": 4
}
```

**Response** `201`
```json
{
  "id": 1,
  "name": "Cloud Ninjas",
  "event_id": 3,
  "created_by": { "id": 2, "username": "arjun_dev" },
  "max_size": 4,
  "members": [{ "user": { "id": 2, "username": "arjun_dev" }, "role": "leader" }]
}
```

---

### `GET /api/teams/?event_id={event_id}`

List all teams for a hackathon event.

**Response** `200` — array of team objects

---

### `GET /api/teams/{id}`

Get team details including all members.

**Response** `200` — team object

---

### `POST /api/teams/{id}/join`

Join a team.

**Auth**: Required

**Response** `200` — updated team

---

### `DELETE /api/teams/{id}/leave`

Leave a team.

**Auth**: Required

**Response** `204`

---

## Certificates — `/api/certificates`

### `POST /api/certificates/issue/{event_id}`

Issue attendance certificates to all users with `status = "attended"` for an event.

**Auth**: Required (must be event organizer)

**Response** `200`
```json
{ "issued": 34 }
```

---

### `GET /api/certificates/verify/{code}`

Verify a certificate by its UUID code.

**Response** `200`
```json
{
  "valid": true,
  "certificate_code": "a3f9c821-...",
  "user": { "id": 5, "username": "arjun_dev" },
  "event": { "id": 1, "title": "SAP ABAP Bootcamp" },
  "issued_at": "2026-11-23T10:00:00"
}
```

---

### `GET /api/certificates/my`

List the authenticated user's certificates.

**Auth**: Required

**Response** `200` — array of certificate objects

---

## Community — `/api/posts`

### `GET /api/posts/`

List community posts.

**Query parameters**

| Parameter | Type | Description |
|---|---|---|
| `event_id` | int | Filter posts tied to a specific event |
| `post_type` | string | `discussion`, `question`, `showcase` |
| `skip` / `limit` | int | Pagination |

**Response** `200`
```json
[
  {
    "id": 1,
    "title": "How did your first hackathon go?",
    "content": "Share your experience...",
    "post_type": "discussion",
    "upvotes": 12,
    "author": { "id": 2, "username": "arjun_dev" },
    "event_id": null,
    "comment_count": 5,
    "created_at": "2026-11-10T11:00:00"
  }
]
```

---

### `POST /api/posts/`

Create a post.

**Auth**: Required

**Request**
```json
{
  "title": "Looking for teammates for Cloud Hackathon",
  "content": "I'm working on an OpenStack-based event app. Looking for a backend dev.",
  "post_type": "discussion",
  "event_id": 3
}
```

**Response** `201` — post object

---

### `POST /api/posts/{post_id}/upvote`

Upvote a post.

**Auth**: Required

**Response** `200` — `{ "upvotes": 13 }`

---

### `GET /api/posts/{post_id}/comments`

List comments for a post.

**Response** `200` — array of comment objects

---

### `POST /api/posts/{post_id}/comments`

Add a comment.

**Auth**: Required

**Request** `{ "content": "Great idea! I'll join." }`

**Response** `201` — comment object

---

## AI — `/api/ai`

All AI endpoints proxy to the AI service at `:8001`. They require Ollama running locally (or on the AI VM in production) with `llama3.2` and `nomic-embed-text` pulled.

### `POST /api/ai/search`

Semantic search over all indexed events using embedding similarity.

**Request**
```json
{ "query": "machine learning workshop for beginners" }
```

**Response** `200`
```json
[
  {
    "event_id": 5,
    "title": "Intro to ML with Python",
    "score": 0.91
  }
]
```

---

### `POST /api/ai/recommend`

Recommend events personalized to a user's interests and skills.

**Request**
```json
{
  "user_id": 2,
  "interests": ["Cloud", "Hackathons", "AI"],
  "skills": ["Python", "Docker"]
}
```

**Response** `200` — array of event objects sorted by relevance

---

### `POST /api/ai/generate-description`

Use llama3.2 to generate an event description and agenda.

**Request**
```json
{
  "title": "OpenStack Deployment Workshop",
  "event_type": "workshop",
  "tags": ["OpenStack", "Cloud", "DevOps"],
  "duration_hours": 6
}
```

**Response** `200`
```json
{
  "description": "...",
  "agenda": "..."
}
```

---

### `POST /api/ai/summarize-feedback`

Summarize posts and comments for an event into a brief report.

**Request**
```json
{
  "event_id": 1,
  "feedback_texts": ["Great session!", "Needed more hands-on time.", "Loved the Q&A."]
}
```

**Response** `200`
```json
{ "summary": "Attendees found the session engaging. Common suggestion: more hands-on labs." }
```

---

### `GET /api/ai/health`

Check AI service and Ollama connectivity.

**Response** `200`
```json
{ "status": "ok", "model": "llama3.2", "embed_model": "nomic-embed-text" }
```

---

## Error Responses

All endpoints use standard HTTP status codes.

| Code | Meaning |
|---|---|
| `400` | Bad request — validation error |
| `401` | Unauthorized — missing or invalid token |
| `403` | Forbidden — authenticated but not permitted |
| `404` | Not found |
| `409` | Conflict — e.g., already registered |
| `422` | Unprocessable entity — schema validation failed |
| `500` | Internal server error |

Error body:
```json
{ "detail": "Event not found" }
```
