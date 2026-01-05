const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

const { initDB, getDB } = require('./db');
const { sendMessage, getUserProfile } = require('./services/instagram');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Initialize Database
initDB().then(() => {
    console.log('Database initialized');
});

// Verification Endpoint for Instagram Webhook
app.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
        if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
            console.log('WEBHOOK_VERIFIED');
            res.status(200).send(challenge);
        } else {
            res.sendStatus(403);
        }
    }
});

// Webhook Handler
app.post('/webhook', async (req, res) => {
    try {
        const body = req.body;

        if (body.object === 'instagram') {
            for (const entry of body.entry) {
                // Retrieve the messaging event
                const webhook_event = entry.messaging[0];
                const sender_id = webhook_event.sender.id;

                if (webhook_event.message && webhook_event.message.text) {
                    const messageText = webhook_event.message.text.toLowerCase();
                    await handleMessage(sender_id, messageText);
                }
            }
            res.status(200).send('EVENT_RECEIVED');
        } else {
            res.sendStatus(404);
        }
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
});

// API to get conversations for Dashboard
app.get('/api/conversations', async (req, res) => {
    try {
        const db = getDB();
        const conversations = await db.all('SELECT * FROM conversations ORDER BY last_updated DESC');
        res.json(conversations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Core Logic
async function handleMessage(senderId, text) {
    const db = getDB();

    // 1. Check existing conversation
    let conversation = await db.get('SELECT * FROM conversations WHERE id = ?', senderId);

    // Create if new
    if (!conversation) {
        // Try to get profile (might fail if permissions missing, default to 'User')
        const profile = await getUserProfile(senderId);
        await db.run(
            'INSERT INTO conversations (id, username, last_message, tags, status, last_updated) VALUES (?, ?, ?, ?, ?, ?)',
            senderId, profile.username || 'User', text, '[]', 'new', new Date().toISOString()
        );
        conversation = { id: senderId, status: 'new', tags: '[]' };
    } else {
        // Update last message
        await db.run(
            'UPDATE conversations SET last_message = ?, last_updated = ? WHERE id = ?',
            text, new Date().toISOString(), senderId
        );
    }

    // 2. Check for Handoff / High Intent
    if (text.includes('human') || text.includes('stop')) { // Simple handoff
        await db.run('UPDATE conversations SET status = ? WHERE id = ?', 'manual', senderId);
        await sendMessage(senderId, "I've paused automation. A human will be with you shortly.");
        return;
    }

    if (conversation.status === 'manual') {
        return; // Do nothing if in manual mode
    }

    // 3. Keyword Detection & Auto-Reply
    let reply = null;
    let newStatus = conversation.status;
    let newTag = null;

    if (text.includes('price') || text.includes('cost')) {
        newStatus = 'hot';
        newTag = 'pricing';
        reply = "Our plans start at $29/mo. Would you like a link to our features?";
    } else if (text.includes('coach') || text.includes('service')) {
        newStatus = 'warm';
        newTag = 'lead';
        reply = "We help specific niches scale. could you tell me more about what you need?";
    } else if (text.includes('help')) {
        newStatus = 'warm';
        reply = "Sure! What do you need help with?";
    } else {
        // Default fallback logic or ignore
        // For MVP, maybe just acknowledge if new?
        if (conversation.status === 'new') {
            reply = "Thanks for reaching out! Ask me about 'pricing' or 'services'.";
        }
    }

    // 4. Update DB & Send Reply
    if (newTag) {
        let tags = [];
        try { tags = JSON.parse(conversation.tags); } catch (e) { }
        if (!tags.includes(newTag)) tags.push(newTag);
        await db.run('UPDATE conversations SET status = ?, tags = ? WHERE id = ?', newStatus, JSON.stringify(tags), senderId);
    } else if (newStatus !== conversation.status) {
        await db.run('UPDATE conversations SET status = ? WHERE id = ?', newStatus, senderId);
    }

    if (reply) {
        // Simulate delay (optional, but requested)
        setTimeout(async () => {
            await sendMessage(senderId, reply);
        }, 1000);
    }
}

// Serve Static Files (React App)
const path = require('path');
app.use(express.static(path.join(__dirname, 'client/dist')));

// Catch-all to serve React's index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
