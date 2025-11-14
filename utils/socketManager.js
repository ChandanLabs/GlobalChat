const { translateMessage } = require('./translation');
const User = require('../models/User');
const Message = require('../models/Message');

// In-memory store for online users
const onlineUsers = new Map(); // Maps socket.id -> user object

const socketManager = (io) => {
  io.on('connection', (socket) => {
    console.log(`A user connected: ${socket.id}`);

    // === USER CONNECTION HANDLERS ===

    // When a user logs in and joins the chat
    socket.on('join', async ({ name, language }) => {
      try {
        // Find user or create a new one
        let user = await User.findOneAndUpdate(
          { name, language },
          { socketId: socket.id, status: 'online' },
          { upsert: true, new: true }
        );

        onlineUsers.set(socket.id, user);
        socket.userData = user; // Attach user data to the socket for easy access

        console.log(`${user.name} (${user.language}) joined the chat.`);

        // Notify all clients that a new user has come online
        io.emit('userStatusUpdate', {
          userId: user._id,
          name: user.name,
          status: 'online',
        });

        // Send the current list of online users to the new user
        const usersList = Array.from(onlineUsers.values()).map(u => ({ id: u._id, name: u.name, language: u.language }));
        socket.emit('onlineUsers', usersList);

      } catch (error) {
        console.error('Error on user join:', error);
        socket.emit('error', { message: 'There was a problem joining the chat.' });
      }
    });

    // When a user disconnects
    socket.on('disconnect', async () => {
      const user = onlineUsers.get(socket.id);
      if (user) {
        try {
          // Update user status to offline in the database
          await User.findByIdAndUpdate(user._id, { status: 'offline', socketId: null });
          
          onlineUsers.delete(socket.id);
          console.log(`${user.name} disconnected.`);

          // Notify all clients that this user has gone offline
          io.emit('userStatusUpdate', {
            userId: user._id,
            name: user.name,
            status: 'offline',
          });

        } catch (error) {
          console.error('Error on user disconnect:', error);
        }
      }
    });


    // === MESSAGING HANDLERS ===

    // When a user sends a message
    socket.on('sendMessage', async ({ content }) => {
      const sender = socket.userData;
      if (!sender) {
        return socket.emit('error', { message: 'Authentication error. Please rejoin.' });
      }

      try {
        const languages = ['en', 'hi', 'fr']; // Languages for the hackathon
        const translations = {};

        // Generate translations for all target languages
        for (const lang of languages) {
          if (lang === sender.language) {
            translations[lang] = content;
          } else {
            // This is where you call the Lingo CLI/SDK
            translations[lang] = await translateMessage(content, sender.language, lang);
          }
        }

        // Create and save the message with all translations
        const message = new Message({
          sender: sender._id,
          translations,
          timestamp: new Date(),
        });
        await message.save();

        // Populate sender info for the client
        const messageToSend = {
          _id: message._id,
          sender: { _id: sender._id, name: sender.name, language: sender.language },
          translations: message.translations,
          timestamp: message.timestamp,
        };

        // Broadcast the complete message object to all clients
        io.emit('receiveMessage', messageToSend);
        console.log(`Message from ${sender.name} broadcasted with translations.`);

      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message.' });
      }
    });


    // === TYPING INDICATOR HANDLERS ===

    socket.on('startTyping', () => {
      const user = socket.userData;
      if (user) {
        // Broadcast to everyone *except* the sender
        socket.broadcast.emit('userTyping', { userId: user._id, name: user.name });
      }
    });

    socket.on('stopTyping', () => {
      const user = socket.userData;
      if (user) {
        // Broadcast to everyone *except* the sender
        socket.broadcast.emit('userStoppedTyping', { userId: user._id });
      }
    });
  });
};

module.exports = socketManager;
