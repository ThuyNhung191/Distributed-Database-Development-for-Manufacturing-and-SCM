const { sql } = require('../config/db');

// ==========================================
// 4.1 Tra cứu tồn kho toàn quốc (Gọi SP có chứa Linked Server)
// (Backend chỉ gọi SP trên Miền Bắc, Miền Bắc sẽ tự động RPC qua Trung/Nam)
// ==========================================
exports.traCuuTonKho = async (req, res) => {
    try {
        const { maVT } = req.params;
        const request = new sql.Request();
        request.input('MaVT', sql.VarChar, maVT);

        // Gọi Store Procedure usp_TraCuuTonKho
        const result = await request.execute('usp_TraCuuTonKho');
        res.status(200).json({
            success: true,
            data: result.recordset
        });
    } catch (error) {
        console.error('[Error] Tra Cứu Tồn Kho:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.2 Cảnh báo hết hàng (Gọi View Miền Bắc)
// ==========================================
exports.layCanhBaoHetHang = async (req, res) => {
    try {
        const request = new sql.Request();
        // SELECT trực tiếp từ View
        const result = await request.query('SELECT * FROM vw_CanhBaoHetHang');
        res.status(200).json({
            success: true,
            data: result.recordset
        });
    } catch (error) {
        console.error('[Error] Cảnh Báo Hết Hàng:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// === QUẢN LÝ ĐỊNH MỨC (TRIGGER DEMO) - CHỈ TẠI MIỀN NAM ===
exports.getDinhMuc = async (req, res) => {
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14333,
            database: 'SCM_GLOBAL',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        const query = `
        SELECT 
            dm.MaThanhPham,
            dm.MaNguyenLieu,
            vt.TenVT,
            dm.SoLuongCan,
            dm.TyLeHaoHut,
            (
                (SELECT COUNT(*) FROM LenhSanXuat jl WHERE jl.MaThanhPham = dm.MaThanhPham AND jl.TrangThai = N'Đang sản xuất')
                + ISNULL((SELECT COUNT(*) FROM OPENQUERY(MB_SERVER, 'SELECT MaThanhPham FROM SCM_MB.dbo.LenhSanXuat WHERE TrangThai = N''Đang sản xuất''') mb WHERE mb.MaThanhPham = dm.MaThanhPham), 0)
                + ISNULL((SELECT COUNT(*) FROM OPENQUERY(MT_SERVER, 'SELECT MaThanhPham FROM SCM_MT.dbo.LenhSanXuat WHERE TrangThai = N''Đang sản xuất''') mt WHERE mt.MaThanhPham = dm.MaThanhPham), 0)
            ) AS SoLenhDangChay
        FROM DinhMuc dm
        LEFT JOIN VatTu vt ON dm.MaNguyenLieu = vt.MaVT
      `;
        const result = await request.query(query);
        pool.close();
        res.json({ message: 'Thành công', data: result.recordset });
    } catch (error) {
        console.error('Lỗi getDinhMuc:', error);
        res.status(500).json({ message: 'Lỗi server', error: error.message });
    }
};

exports.updateDinhMuc = async (req, res) => {
    try {
        const { MaThanhPham, MaNguyenLieu, SoLuongCan } = req.body;
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14333,
            database: 'SCM_GLOBAL',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        const query = `
        UPDATE DinhMuc
        SET SoLuongCan = @SoLuongCan
        WHERE MaThanhPham = @MaThanhPham AND MaNguyenLieu = @MaNguyenLieu
      `;
        await request
            .input('SoLuongCan', sql.Int, SoLuongCan)
            .input('MaThanhPham', sql.VarChar, MaThanhPham)
            .input('MaNguyenLieu', sql.VarChar, MaNguyenLieu)
            .query(query);

        pool.close();
        res.json({ message: 'Cập nhật định mức thành công!' });
    } catch (error) {
        console.error('Lỗi updateDinhMuc (Trigger blocked):', error.message);
        res.status(400).json({ message: error.message });
    }
};

// ==========================================
// 4.3 Tính giá trị kho (Stored procedure JOIN Local và Data Nhạy cảm ở Nam)
// ==========================================
exports.tinhGiaTriKho = async (req, res) => {
    try {
        const { maKho } = req.params;
        const request = new sql.Request();
        request.input('MaKho', sql.VarChar, maKho);

        // Gọi Stored Procedure (Bên trong SP này có dùng Linked Server qua SQL_MN để lấy Cột Giá Vốn)
        const result = await request.execute('usp_TinhGiaTriTonKho');
        res.status(200).json({
            success: true,
            data: result.recordset
        });
    } catch (error) {
        console.error('[Error] Tính Giá Trị Kho:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.4 Phiếu nhập tháng (Truy vấn thẳng thông qua Linked Server)
// Lấy phiếu nhập từ server Miền Trung mà Backend chỉ đang cắm ở Miền Bắc
// ==========================================
exports.layPhieuNhapMienTrung = async (req, res) => {
    try {
        const request = new sql.Request();

        // Thay bằng yêu cầu đề: LoaiPhieu = 'NhapMua' và dùng NgayNhap
        const query = `
            SELECT px.MaPhieu, px.NgayNX AS NgayNhap, px.DienGiai, px.MaKho
            FROM MT_SERVER.SCM_MT.dbo.PhieuNhapXuat px
            WHERE px.LoaiPhieu = 'NhapMua' 
              AND MONTH(px.NgayNX) = MONTH(GETDATE()) 
              AND YEAR(px.NgayNX) = YEAR(GETDATE())
        `;
        // Lưu ý: Tên linked server trên SQL server cấu hình ở bài trước có thể là LINK_TRUNG. 
        // Hãy đảm bảo đổi thành LINK_TRUNG hoặc cấu hình tương tự ở Database Bắc.

        const result = await request.query(query);
        res.status(200).json({
            success: true,
            data: result.recordset
        });
    } catch (error) {
        console.error('[Error] Phiếu Nhập Miền Trung:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.5 Dashboard tổng tồn (Distributed Query Aggregate)
// ==========================================
exports.layDashboardTongTon = async (req, res) => {
    try {
        const request = new sql.Request();

        // Truy vấn phân tán sử dụng UNION ALL ở 3 site.
        // Đây có thể là View hoặc code SQL trực tiếp
        const query = `
            SELECT * FROM OPENQUERY(MN_SERVER, 'SELECT * FROM SCM_GLOBAL.dbo.vw_DashboardHQ')
        `;
        const result = await request.query(query);
        res.status(200).json({
            success: true,
            data: result.recordset
        });
    } catch (error) {
        console.error('[Error] Dashboard Tổng Tồn:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.6 Demo Phân Mảnh Dọc (Lưu duy nhất ở Nam)
// ==========================================
exports.demoPhanManh = async (req, res) => {
    try {
        const request = new sql.Request();
        let errorTaiMienBac = '';

        // Cố tình tìm kiếm bảng GiaVon ngay tại Miền Bắc
        try {
            await request.query(`SELECT * FROM vw_GiaVon`);
        } catch (err) {
            errorTaiMienBac = err.message; // Bắt chắc chắn báo lỗi "Invalid Object Name"
        }

        // Gọi đúng bảng GiaVon từ Miền Nam
        const result = await request.query(`SELECT * FROM MN_SERVER.SCM_GLOBAL.dbo.vw_GiaVon`);

        res.status(200).json({
            success: true,
            errorTaiMienBac: errorTaiMienBac,
            tongSoBanGhiMienNam: result.recordset.length
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.7 Thống kê SUM(SoLuongTon) của 1 Vật Tư trên toàn hệ thống
// ==========================================
exports.thongKeVatTu = async (req, res) => {
    try {
        const { maVT } = req.params;
        const request = new sql.Request();
        request.input('MaVT', sql.VarChar, maVT);

        // Yêu cầu: Dùng Linked Server kết nối rải rác lấy số liệu SUM
        const query = `
            SELECT KhuVuc, SUM(SoLuongTon) AS TongTon
            FROM (
                SELECT k.MaCN AS KhuVuc, tk.SoLuongTon FROM TonKho tk JOIN Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
                UNION ALL
                SELECT k.MaCN AS KhuVuc, tk.SoLuongTon FROM MT_SERVER.SCM_MT.dbo.TonKho tk JOIN MT_SERVER.SCM_MT.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
                UNION ALL
                SELECT k.MaCN AS KhuVuc, tk.SoLuongTon FROM MN_SERVER.SCM_GLOBAL.dbo.TonKho tk JOIN MN_SERVER.SCM_GLOBAL.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
            ) x
            GROUP BY KhuVuc
        `;
        const result = await request.query(query);
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.8 Đếm Phiếu Nhập Xuất OPENQUERY
// ==========================================
exports.demPhieu2025 = async (req, res) => {
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();

        const year = parseInt(req.query.year) || 2025;

        // ĐẾM (COUNT) TẠI CHỖ: Gửi lệnh rỗng lấy số về thay vì kéo data
        const query = `
            SELECT 
                (SELECT COUNT(*) FROM PhieuNhapXuat WHERE YEAR(NgayNX) = ${year}) AS TotalMT,
                ISNULL((SELECT * FROM OPENQUERY(MB_SERVER, 'SELECT COUNT(*) FROM SCM_MB.dbo.PhieuNhapXuat WHERE YEAR(NgayNX) = ${year}')), 0) AS TotalMB,
                ISNULL((SELECT * FROM OPENQUERY(MN_SERVER, 'SELECT COUNT(*) FROM SCM_GLOBAL.dbo.PhieuNhapXuat WHERE YEAR(NgayNX) = ${year}')), 0) AS TotalMN
        `;
        const result = await request.query(query);
        pool.close();

        const record = result.recordset[0];
        const data = [
            { KhuVuc: 'Miền Trung (Local)', TongPhieu: record.TotalMT },
            { KhuVuc: 'Miền Bắc (Remote)', TongPhieu: record.TotalMB },
            { KhuVuc: 'Miền Nam (Remote)', TongPhieu: record.TotalMN }
        ];

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error('Lỗi demPhieu2025 SCM_MT:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.9 Demo Test Trigger DinhMuc (UPDATE)
// ==========================================
exports.testTrigger = async (req, res) => {
    try {
        const request = new sql.Request();
        // Xuyên mạng Nam để UPDATE DinhMuc, bắt cho Trigger quật lại
        const query = `UPDATE MN_SERVER.SCM_GLOBAL.dbo.DinhMuc SET SoLuong = SoLuong + 1 WHERE MaVT = 'VT001'`;
        await request.query(query);
        res.status(200).json({ success: true, message: 'Update thành công (Lệnh SX không có DangChay)' });
    } catch (error) {
        res.status(403).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.9b Demo Test Trigger DinhMuc (DELETE)
// ==========================================
exports.testTriggerDelete = async (req, res) => {
    try {
        const request = new sql.Request();
        const query = `DELETE FROM MN_SERVER.SCM_GLOBAL.dbo.DinhMuc WHERE MaVT = 'VT001'`;
        await request.query(query);
        res.status(200).json({ success: true, message: 'Xoá thành công (Lệnh SX không có DangChay)' });
    } catch (error) {
        res.status(403).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.10 Xem Toàn Bộ Sản Phẩm (Tồn Kho) tại Miền Bắc
// ==========================================
exports.tonKhoMienBac = async (req, res) => {
    try {
        const request = new sql.Request();
        // Truy vấn trực tiếp tại CSDL Miền Bắc (SCM_MB)
        const query = `
            SELECT tk.MaVT, vt.TenVT, k.TenKho, k.MaCN, tk.SoLuongTon 
            FROM TonKho tk 
            JOIN Kho k ON tk.MaKho = k.MaKho 
            JOIN VatTu vt ON tk.MaVT = vt.MaVT
            ORDER BY tk.SoLuongTon DESC
        `;
        const result = await request.query(query);
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.11 Xem Toàn Bộ Sản Phẩm (Tồn Kho) tại Miền Trung
// ==========================================
exports.tonKhoMienTrung = async (req, res) => {
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        const query = `
            SELECT vt.MaVT, vt.TenVT, k.TenKho, k.MaCN, ISNULL(tk.SoLuongTon, 0) AS SoLuongTon 
            FROM VatTu vt
            LEFT JOIN TonKho tk ON vt.MaVT = tk.MaVT
            LEFT JOIN Kho k ON tk.MaKho = k.MaKho
            ORDER BY tk.SoLuongTon DESC
        `;
        const result = await request.query(query);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.12 Xem Toàn Bộ Sản Phẩm (Tồn Kho) tại Miền Nam
// ==========================================
exports.tonKhoMienNam = async (req, res) => {
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14333,
            database: 'SCM_GLOBAL',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        const query = `
            SELECT tk.MaVT, vt.TenVT, k.TenKho, k.MaCN, tk.SoLuongTon 
            FROM TonKho tk 
            JOIN Kho k ON tk.MaKho = k.MaKho 
            JOIN VatTu vt ON tk.MaVT = vt.MaVT
            ORDER BY tk.SoLuongTon DESC
        `;
        const result = await request.query(query);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.14 Cảnh Báo Tồn Kho Miền Trung (Direct Connection)
// ==========================================
exports.canhBaoMienTrung = async (req, res) => {
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        const query = `
            SELECT tk.MaKho, k.TenKho, vt.TenVT, tk.SoLuongTon, tk.MinStock
            FROM TonKho tk
            JOIN Kho k ON tk.MaKho = k.MaKho
            JOIN VatTu vt ON tk.MaVT = vt.MaVT
            WHERE tk.SoLuongTon <= tk.MinStock
            ORDER BY tk.SoLuongTon ASC
        `;
        const result = await request.query(query);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.15 Vật Tư Trùng Tên Miền Trung (Direct Connection)
// ==========================================
exports.vatTuTrungMienTrung = async (req, res) => {
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        const query = `
            SELECT v1.MaVT, v1.TenVT
            FROM VatTu v1
            WHERE v1.TenVT IN (
                SELECT TenVT FROM VatTu GROUP BY TenVT HAVING COUNT(*) > 1
            )
            ORDER BY v1.TenVT, v1.MaVT
        `;
        const result = await request.query(query);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.18 Tra Cứu Tồn Kho Toàn Quốc (Stored Procedure usp_TraCuuTonKho tại Miền Bắc)
// ==========================================
exports.traCuuTonKhoSP = async (req, res) => {
    try {
        const { MaVT } = req.query;
        if (!MaVT) return res.status(400).json({ success: false, message: 'Vui lòng nhập Mã Vật Tư' });
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14331,
            database: 'SCM_MB',
            options: { encrypt: false, trustServerCertificate: true },
            requestTimeout: 30000
        });
        await pool.connect();
        const request = pool.request();
        request.input('MaVT', mssql.VarChar, MaVT);
        const result = await request.execute('usp_TraCuuTonKho');
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.19 Thống kê SUM tồn kho toàn quốc (từ Miền Bắc, qua Linked Server)
// ==========================================
exports.sumTonKhoTuMB = async (req, res) => {
    try {
        const { MaVT } = req.query;
        if (!MaVT) return res.status(400).json({ success: false, message: 'Vui lòng nhập Mã Vật Tư' });
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14331,
            database: 'SCM_MB',
            options: { encrypt: false, trustServerCertificate: true },
            requestTimeout: 30000
        });
        await pool.connect();
        const request = pool.request();
        request.input('MaVT', mssql.VarChar, MaVT);
        const result = await request.query(`
            SELECT N'Miền Bắc' AS MaKhuVuc, ISNULL(SUM(SoLuongTon), 0) AS TongSoLuongTon
            FROM TonKho WHERE MaVT = @MaVT
            UNION ALL
            SELECT N'Miền Trung', ISNULL(SUM(SoLuongTon), 0)
            FROM OPENQUERY(MT_SERVER, 'SELECT SoLuongTon FROM SCM_MT.dbo.TonKho WHERE MaVT = ''${MaVT}''')
            UNION ALL
            SELECT N'Miền Nam', ISNULL(SUM(SoLuongTon), 0)
            FROM OPENQUERY(MN_SERVER, 'SELECT SoLuongTon FROM SCM_GLOBAL.dbo.TonKho WHERE MaVT = ''${MaVT}''')
            ORDER BY TongSoLuongTon DESC
        `);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset, site: 'Miền Bắc' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.20 Thống kê SUM tồn kho toàn quốc (từ Miền Trung, qua Linked Server)
// ==========================================
exports.sumTonKhoTuMT = async (req, res) => {
    try {
        const { MaVT } = req.query;
        if (!MaVT) return res.status(400).json({ success: false, message: 'Vui lòng nhập Mã Vật Tư' });
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true },
            requestTimeout: 30000
        });
        await pool.connect();
        const request = pool.request();
        request.input('MaVT', mssql.VarChar, MaVT);
        const result = await request.query(`
            SELECT N'Miền Trung' AS MaKhuVuc, ISNULL(SUM(SoLuongTon), 0) AS TongSoLuongTon
            FROM TonKho WHERE MaVT = @MaVT
            UNION ALL
            SELECT N'Miền Bắc', ISNULL(SUM(SoLuongTon), 0)
            FROM OPENQUERY(MB_SERVER, 'SELECT SoLuongTon FROM SCM_MB.dbo.TonKho WHERE MaVT = ''${MaVT}''')
            UNION ALL
            SELECT N'Miền Nam', ISNULL(SUM(SoLuongTon), 0)
            FROM OPENQUERY(MN_SERVER, 'SELECT SoLuongTon FROM SCM_GLOBAL.dbo.TonKho WHERE MaVT = ''${MaVT}''')
            ORDER BY TongSoLuongTon DESC
        `);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset, site: 'Miền Trung' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.21 Tính Giá Trị Tồn Kho (SP usp_TinhGiaTriTonKho tại Miền Trung)
// ==========================================
exports.tinhGiaTriTonKhoMT = async (req, res) => {
    try {
        const { MaKho } = req.query;
        if (!MaKho) return res.status(400).json({ success: false, message: 'Vui lòng nhập Mã Kho' });
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true },
            requestTimeout: 30000
        });
        await pool.connect();
        const request = pool.request();
        request.input('MaKho', mssql.VarChar, MaKho);
        const result = await request.execute('usp_TinhGiaTriTonKho');
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.17 Phiếu Nhập Kho Miền Trung trong tháng này
// ==========================================
exports.phieuNhapThangNayMT = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        let query;
        if (startDate && endDate) {
            request.input('startDate', mssql.Date, startDate);
            request.input('endDate', mssql.Date, endDate);
            query = `
                SELECT p.MaPhieu, p.NgayNX, p.DienGiai, p.MaKho, k.TenKho
                FROM PhieuNhapXuat p
                LEFT JOIN Kho k ON p.MaKho = k.MaKho
                WHERE p.LoaiPhieu = N'Nhập'
                  AND p.NgayNX >= @startDate AND p.NgayNX <= @endDate
                ORDER BY p.NgayNX DESC
            `;
        } else {
            query = `
                SELECT p.MaPhieu, p.NgayNX, p.DienGiai, p.MaKho, k.TenKho
                FROM PhieuNhapXuat p
                LEFT JOIN Kho k ON p.MaKho = k.MaKho
                WHERE p.LoaiPhieu = N'Nhập'
                  AND MONTH(p.NgayNX) = MONTH(GETDATE())
                  AND YEAR(p.NgayNX) = YEAR(GETDATE())
                ORDER BY p.NgayNX DESC
            `;
        }
        const result = await request.query(query);
        pool.close();
        res.status(200).json({ success: true, data: result.recordset });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.16 Thêm Vật Tư Miền Trung (Test Trigger chống trùng tên)
// ==========================================
exports.themVatTuMienTrung = async (req, res) => {
    const { TenVT, MaKho, SoLuong } = req.body;
    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: 14332,
            database: 'SCM_MT',
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();
        const request = pool.request();
        // Auto-generate MaVT
        const maxResult = await request.query(`SELECT MAX(CAST(REPLACE(MaVT, 'VT', '') AS INT)) AS MaxNum FROM VatTu WHERE MaVT LIKE 'VT%'`);
        const nextNum = (maxResult.recordset[0].MaxNum || 0) + 1;
        const newMaVT = 'VT' + String(nextNum).padStart(3, '0');

        request.input('MaVT', mssql.VarChar, newMaVT);
        request.input('TenVT', mssql.NVarChar, TenVT);
        request.input('MaKho', mssql.NVarChar, MaKho || '');
        request.input('SoLuong', mssql.Int, SoLuong || 0);

        await request.query(`
            BEGIN TRAN;

            -- 1. Kiểm tra trùng tên vật tư trước
            IF EXISTS (SELECT 1 FROM VatTu WHERE TenVT = @TenVT)
            BEGIN
                ROLLBACK TRAN;
                THROW 50001, N'Tên Vật Tư đã tồn tại trong hệ thống Miền Trung!', 1;
            END

            -- 2. Tìm Kho (nếu không tìm thấy thì bỏ qua, không báo lỗi)
            DECLARE @ActualMaKho VARCHAR(50) = NULL;
            IF EXISTS (SELECT 1 FROM Kho WHERE MaKho = @MaKho)
                SET @ActualMaKho = @MaKho;
            ELSE IF EXISTS (SELECT 1 FROM Kho WHERE TenKho LIKE '%' + @MaKho + '%')
                SELECT TOP 1 @ActualMaKho = MaKho FROM Kho WHERE TenKho LIKE '%' + @MaKho + '%';

            -- 3. Thêm vật tư
            INSERT INTO VatTu (MaVT, TenVT) VALUES (@MaVT, @TenVT);

            -- 4. Thêm tồn kho nếu tìm được kho
            IF @ActualMaKho IS NOT NULL
            BEGIN
                IF EXISTS (SELECT 1 FROM TonKho WHERE MaKho = @ActualMaKho AND MaVT = @MaVT)
                    UPDATE TonKho SET SoLuongTon = SoLuongTon + @SoLuong WHERE MaKho = @ActualMaKho AND MaVT = @MaVT;
                ELSE
                    INSERT INTO TonKho (MaKho, MaVT, SoLuongTon) VALUES (@ActualMaKho, @MaVT, @SoLuong);
            END

            COMMIT TRAN;
        `);
        pool.close();
        res.status(200).json({ success: true, message: `Thêm Vật Tư "${TenVT}" (${newMaVT}) với ${SoLuong} đơn vị thành công!` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ==========================================
// 4.13 Thêm Mới Phiếu Nhập/Xuất Kho (Dynamic Connection cho từng Region)
// ==========================================
exports.taoPhieuNhap = async (req, res) => {
    const { KhuVuc, MaPhieu, NgayNX, LoaiPhieu, DienGiai, MaKho, MaVT, SoLuong } = req.body;
    let port = 14331, db = 'SCM_MB'; // Default MB
    if (KhuVuc === 'MT') { port = 14332; db = 'SCM_MT'; }
    if (KhuVuc === 'MN') { port = 14333; db = 'SCM_GLOBAL'; }

    try {
        const mssql = require('mssql');
        const pool = new mssql.ConnectionPool({
            user: process.env.DB_USER || 'sa',
            password: process.env.DB_PASSWORD || 'StrongPass@123',
            server: process.env.DB_SERVER || '127.0.0.1',
            port: port,
            database: db,
            options: { encrypt: false, trustServerCertificate: true }
        });
        await pool.connect();

        const request = pool.request();
        request.input('MaPhieu', mssql.VarChar, MaPhieu);
        request.input('NgayNX', mssql.Date, NgayNX);
        request.input('LoaiPhieu', mssql.NVarChar, LoaiPhieu || 'Nhập');
        request.input('DienGiai', mssql.NVarChar, DienGiai);
        request.input('MaKho', mssql.NVarChar, MaKho);
        request.input('MaVT', mssql.NVarChar, MaVT);
        request.input('SoLuong', mssql.Int, SoLuong);

        // Transaction insert & update TonKho
        await request.query(`
            BEGIN TRAN;
            
            DECLARE @ActualMaVT VARCHAR(50) = @MaVT;
            IF NOT EXISTS (SELECT 1 FROM VatTu WHERE MaVT = @MaVT)
            BEGIN
                IF EXISTS (SELECT 1 FROM VatTu WHERE TenVT LIKE '%' + @MaVT + '%')
                    SELECT TOP 1 @ActualMaVT = MaVT FROM VatTu WHERE TenVT LIKE '%' + @MaVT + '%';
                ELSE
                BEGIN ROLLBACK TRAN; THROW 50001, N'Không tìm thấy Vật Tư phù hợp!', 1; END
            END

            DECLARE @ActualMaKho VARCHAR(50) = @MaKho;
            IF NOT EXISTS (SELECT 1 FROM Kho WHERE MaKho = @MaKho)
            BEGIN
                IF EXISTS (SELECT 1 FROM Kho WHERE TenKho LIKE '%' + @MaKho + '%')
                    SELECT TOP 1 @ActualMaKho = MaKho FROM Kho WHERE TenKho LIKE '%' + @MaKho + '%';
                ELSE
                BEGIN ROLLBACK TRAN; THROW 50002, N'Không tìm thấy Kho phù hợp!', 1; END
            END

            INSERT INTO PhieuNhapXuat (MaPhieu, NgayNX, LoaiPhieu, DienGiai, MaKho) 
            VALUES (@MaPhieu, @NgayNX, @LoaiPhieu, @DienGiai, @ActualMaKho);
            
            INSERT INTO ChiTietPhieu (MaPhieu, MaVT, SoLuong)
            VALUES (@MaPhieu, @ActualMaVT, @SoLuong);

            IF (@LoaiPhieu = N'Nhập')
            BEGIN
                IF EXISTS (SELECT 1 FROM TonKho WHERE MaKho = @ActualMaKho AND MaVT = @ActualMaVT)
                    UPDATE TonKho SET SoLuongTon = SoLuongTon + @SoLuong WHERE MaKho = @ActualMaKho AND MaVT = @ActualMaVT;
                ELSE
                    INSERT INTO TonKho (MaKho, MaVT, SoLuongTon) VALUES (@ActualMaKho, @ActualMaVT, @SoLuong);
            END
            ELSE IF (@LoaiPhieu = N'Xuất')
            BEGIN
                UPDATE TonKho SET SoLuongTon = SoLuongTon - @SoLuong WHERE MaKho = @ActualMaKho AND MaVT = @ActualMaVT;
            END

            COMMIT TRAN;
        `);

        pool.close();
        res.status(200).json({ success: true, message: `Lập Phiếu ${LoaiPhieu || 'Nhập'} thành công tại chi nhánh ${KhuVuc}!` });
    } catch (error) {
        console.error('[Error] Tạo Phiếu Nhập:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};
