const redis = require('redis');

const client = redis.createClient({
    url: 'redis://localhost:6379' // <-- Match the service name in docker-compose
});

client.connect()
    .then(() => console.log('Connected to Redis!'))
    .catch((err) => console.error('Redis connection error:', err));

module.exports = client;
