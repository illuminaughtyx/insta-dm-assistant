const axios = require('axios');

const URL = 'http://localhost:3000/webhook';
const SENDER_ID = '123456789';

async function simulateMessage(text) {
    const payload = {
        object: 'instagram',
        entry: [
            {
                messaging: [
                    {
                        sender: { id: SENDER_ID },
                        message: { text: text }
                    }
                ]
            }
        ]
    };

    try {
        console.log(`Sending: "${text}"...`);
        await axios.post(URL, payload);
        console.log('Webhook sent!');
    } catch (err) {
        console.error('Error:', err.message);
    }
}

// Scenario
(async () => {
    await simulateMessage("Hello, I need help");
    // Wait a bit
    await new Promise(r => setTimeout(r, 2000));
    await simulateMessage("How much is the price?");
})();
