const sql = require('mssql');
require('dotenv').config();

// Cấu hình chỉ kết nối đến Server Miền Bắc (sql-mb) ở port 14331
const dbConfig = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || 'StrongPass@123',
    database: process.env.DB_NAME || 'SCM_MB',
    server: process.env.DB_SERVER || '127.0.0.1',
    port: parseInt(process.env.DB_PORT, 10) || 14331,
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    },
    options: {
        encrypt: false, // Dùng cho local/Docker không có SSL Certificate
        trustServerCertificate: true // Trust cho Dev env
    }
};

const connectDB = async () => {
    for (let attempt = 1; attempt <= 5; attempt++) {
        try {
            const pool = await sql.connect(dbConfig);
            console.log(`[SQL Server] Đã kết nối thành công tới Miền Bắc (${dbConfig.server}:${dbConfig.port})`);
            return pool;
        } catch (err) {
            console.error(`[SQL Server] Lần ${attempt}/5 - Lỗi: ${err.message}`);
            if (attempt === 5) { console.error('[SQL Server] Không thể kết nối sau 5 lần thử.'); process.exit(1); }
            await new Promise(r => setTimeout(r, 3000));
        }
    }
};

module.exports = { sql, connectDB };
