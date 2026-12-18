const { createClient } = require('redis');

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const publisher = createClient({
    url: redisUrl
});

const subscriber = publisher.duplicate();

publisher.on('error', (err) => {
    console.error('Redis Publisher Error:', err.message);
});

subscriber.on('error', (err) => {
    console.error('Redis Subscriber Error:', err.message);
});

module.exports = {
    publisher,
    subscriber
};