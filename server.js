const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 3000;

// URLs of the 3 Spoke Services
const USER_SERVICE = 'http://localhost:5001';
const PRODUCT_SERVICE = 'http://localhost:5002';
const ORDER_SERVICE = 'http://localhost:5003';

// Middleware
app.use(express.json());

// ========================================
// HOME
// ========================================
app.get('/', (req, res) => {
    res.json({
        message: 'Hub-and-Spoke API Gateway',
        status: 'running'
    });
});

// ========================================
// GET USERS
// ========================================
app.get('/api/users', async (req, res) => {
    try {
        const response = await axios.get(`${USER_SERVICE}/users`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({
            service: 'User Service',
            status: 'error',
            message: error.message
        });
    }
});

// ========================================
// GET PRODUCTS
// ========================================
app.get('/api/products', async (req, res) => {
    try {
        const response = await axios.get(`${PRODUCT_SERVICE}/products`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({
            service: 'Product Service',
            status: 'error',
            message: error.message
        });
    }
});

// ========================================
// GET ORDERS
// ========================================
app.get('/api/orders', async (req, res) => {
    try {
        const response = await axios.get(`${ORDER_SERVICE}/orders`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({
            service: 'Order Service',
            status: 'error',
            message: error.message
        });
    }
});

// ========================================
// DASHBOARD - AGGREGATE ALL SERVICES
// ========================================
app.get('/api/dashboard', async (req, res) => {
    try {
        const [users, products, orders] = await Promise.all([
            axios.get(`${USER_SERVICE}/users`),
            axios.get(`${PRODUCT_SERVICE}/products`),
            axios.get(`${ORDER_SERVICE}/orders`)
        ]);

        res.json({
            gateway: 'Hub-and-Spoke API Gateway',
            status: 'success',
            message: 'All services aggregated successfully',
            users: users.data,
            products: products.data,
            orders: orders.data,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        res.status(500).json({
            gateway: 'Hub-and-Spoke API Gateway',
            status: 'error',
            message: 'One or more services are unavailable',
            error: error.message
        });
    }
});

// ========================================
// STATUS - CHECK ALL SERVICES
// ========================================
app.get('/api/status', async (req, res) => {

    const checkService = async (name, url) => {
        try {
            await axios.get(`${url}/ping`);
            return {
                service: name,
                status: 'online'
            };
        } catch (error) {
            return {
                service: name,
                status: 'offline'
            };
        }
    };

    const results = await Promise.all([
        checkService('User Service', USER_SERVICE),
        checkService('Product Service', PRODUCT_SERVICE),
        checkService('Order Service', ORDER_SERVICE)
    ]);

    res.json({
        gateway: 'online',
        services: results,
        timestamp: new Date().toISOString()
    });
});

// ========================================
// START GATEWAY
// ========================================
app.listen(PORT, () => {
    console.log('========================================');
    console.log('API GATEWAY STARTED');
    console.log('========================================');
    console.log(`Gateway running on port ${PORT}`);
    console.log('GET /api/dashboard');
    console.log('GET /api/status');
    console.log('GET /api/users');
    console.log('GET /api/products');
    console.log('GET /api/orders');
    console.log('========================================');
});