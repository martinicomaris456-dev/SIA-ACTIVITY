const express = require('express');
const axios = require('axios');
const fs = require('fs');

const app = express();
app.use(express.json());

const PORT = 3000;
const PYTHON_URL = 'http://localhost:5001';

// Test endpoint
app.get('/hello', (req, res) => {
    res.json({ message: 'Hello from Node.js Gateway!' });
});

// Main integration endpoint
app.post('/api/calculate', async (req, res) => {
    console.log('Node.js received:', req.body);

    try {
        const pythonResponse = await axios.post(
            `${PYTHON_URL}/calculate`,
            req.body
        );

        const csvLine = `${new Date().toISOString()},${req.body.num1},${req.body.num2},${req.body.operation},${pythonResponse.data.result}\n`;

        fs.appendFileSync(__dirname + '/history.csv', csvLine);
        res.json({
            gateway_message: 'Node.js successfully aggregated the data!',
            python_result: pythonResponse.data
        });
    } catch (error) {
        console.error('Error:', error.message);

        res.status(500).json({
            error: 'Failed to reach Python service. Is it running on port 5001?'
        });
    }
});

// Status endpoint
app.get('/api/status', async (req, res) => {
    try {
        const ping = await axios.get(`${PYTHON_URL}/ping`);

        res.json({
            gateway: 'Node.js is running',
            python: ping.data
        });
    } catch (error) {
        res.status(500).json({
            gateway: 'Node.js is running',
            python: 'Python is NOT reachable'
        });
    }
});

app.listen(PORT, () => {
    console.log(`Node.js Gateway: http://localhost:${PORT}`);
    console.log(`Python URL: ${PYTHON_URL}`);
});