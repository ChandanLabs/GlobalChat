# GlobalChat Backend

A Node.js backend for GlobalChat - an AI-powered multilingual real-time chat application for the WeMakeDevs Multilingual Hackathon.

## Features

- Real-time messaging with Socket.IO
- User authentication and management
- Message persistence with MongoDB
- Lingo CLI integration for automatic translation
- Multilingual support (English, Hindi, French)
- Production-ready architecture

## Tech Stack

- **Backend**: Node.js + Express
- **Real-time**: Socket.IO
- **Database**: MongoDB
- **Translation**: Lingo CLI (placeholder implementation)
- **Deployment**: Render/AWS EC2

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file with:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/globalchat
   JWT_SECRET=your_jwt_secret_here
   ```

3. Start MongoDB locally or update MONGO_URI for cloud database

4. Install Lingo CLI globally (optional for development):
   ```bash
   npm install -g lingo-cli
   ```

5. Initialize Lingo (optional):
   ```bash
   lingo init
   ```

6. Run the server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Create/login user
  ```json
  {
    "name": "John Doe",
    "language": "en"
  }
  ```
- `GET /api/auth/user/:id` - Get user by ID

### Messages
- `GET /api/messages` - Get all messages
- `POST /api/messages` - Create a new message

## Socket.IO Events

### Client to Server
- `join` - User joins the chat
  ```json
  {
    "name": "John Doe",
    "language": "en"
  }
  ```
- `sendMessage` - Send a message
  ```json
  {
    "content": "Hello world!",
    "language": "en"
  }
  ```

### Server to Client
- `receiveMessage` - Receive a translated message
- `userJoined` - A user joined the chat
- `userLeft` - A user left the chat
- `onlineUsers` - List of online users
- `error` - Error messages

## Translation Integration

The app uses Lingo CLI for real-time translation. Currently implemented as a placeholder in `utils/translation.js`. To integrate with actual Lingo API:

1. Get your Lingo API key
2. Update `lingoconfig.json` with your API key
3. Replace the placeholder in `utils/translation.js` with actual Lingo SDK calls

## Project Structure

```
globalchat/
├── locales/           # Translation files
│   ├── en.json
│   ├── hi.json
│   └── fr.json
├── models/
│   ├── User.js
│   └── Message.js
├── routes/
│   ├── auth.js
│   └── messages.js
├── utils/
│   └── translation.js
├── lingoconfig.json   # Lingo configuration
├── server.js
├── package.json
├── .env
└── README.md
```

## Best Practices Implemented

- **Security**: CORS configuration, input validation
- **Performance**: Efficient Socket.IO broadcasting, database indexing
- **Scalability**: Modular architecture, connection management
- **Error Handling**: Comprehensive error handling and logging
- **Code Quality**: Clean, commented, modular code

## Deployment

### Backend (Render/AWS EC2)
1. Push code to GitHub
2. Connect to Render or deploy to EC2
3. Set environment variables
4. Update MongoDB URI for production

### Database
- Use MongoDB Atlas for production
- Ensure proper security configurations

## Testing

Run the server and test endpoints using tools like Postman or curl:

```bash
# Test server health
curl http://localhost:5000/

# Test user creation
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","language":"en"}'
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
