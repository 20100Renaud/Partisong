
# Partisong

Music composition and songwriting application.

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** SQLite

## Getting Started

### Installation

Install the dependencies:

```
npm install
cd server
npm install
```

### Development

Start both frontend and backend servers with a single command:

```
npm run dev
```

The application will be available at:

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:3001

The backend uses Nodemon to automatically restart when server files change.

To accès Json data:
```
http://localhost:3001/api/songs
```
## API Endpoints

### Songs

- `GET /api/songs` - Get all songs
- `GET /api/songs/:id` - Get a specific song

### Other endpoints

- `/api/progressions`
- `/api/chords`
- `/api/lyrics-blocks`
- `/api/groove`


## Production Build

Build the frontend:

```
npm run build
```

Preview the production build:

```
npm run preview
```

## Demo Mode

Build the application in demo mode:

```
VITE_DEMO_MODE=true npm run build
npm run preview
```

## Deployment

Push to the repository to trigger the build and deployment process.
