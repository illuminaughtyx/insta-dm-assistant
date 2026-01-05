const axios = require('axios');
require('dotenv').config();

const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const GRAPH_URL = 'https://graph.facebook.com/v18.0';

async function sendMessage(recipientId, text) {
    try {
        await axios.post(
            `${GRAPH_URL}/me/messages`,
            {
                recipient: { id: recipientId },
                message: { text: text },
            },
            {
                params: { access_token: ACCESS_TOKEN },
                headers: { 'Content-Type': 'application/json' },
            }
        );
        console.log(`Msg sent to ${recipientId}: ${text}`);
    } catch (error) {
        console.error('Error sending message:', error.response ? error.response.data : error.message);
    }
}

async function getUserProfile(userId) {
    // Note: For Instagram scope, getting user profile data might need specific permissions
    // This is a placeholder or basic implementation
    try {
        const response = await axios.get(`${GRAPH_URL}/${userId}`, {
            params: {
                fields: 'username,name',
                access_token: ACCESS_TOKEN
            }
        });
        return response.data;
    } catch (error) {
        // Fallback if we can't get the profile (e.g. app review pending)
        return { username: 'Instagram User' };
    }
}

module.exports = { sendMessage, getUserProfile };
