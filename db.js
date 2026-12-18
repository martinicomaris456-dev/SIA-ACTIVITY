
const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    port: Number(process.env.DB_PORT)
};

const pmsDb = mysql.createPool({
    ...dbConfig,
    database: 'pms_db',
    waitForConnections: true,
    connectionLimit: 10
});

const posDb = mysql.createPool({
    ...dbConfig,
    database: 'pos_db',
    waitForConnections: true,
    connectionLimit: 10
});

const mdmDb = mysql.createPool({
    ...dbConfig,
    database: 'mdm_db',
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = { pmsDb, posDb, mdmDb };
