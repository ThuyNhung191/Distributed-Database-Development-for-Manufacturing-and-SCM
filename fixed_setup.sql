USE SCM_MB;
GO

-- Drop if exists (optional but safe)
IF OBJECT_ID('vw_CanhBaoHetHang', 'V') IS NOT NULL DROP VIEW vw_CanhBaoHetHang;
IF OBJECT_ID('usp_TraCuuTonKho', 'P') IS NOT NULL DROP PROCEDURE usp_TraCuuTonKho;
IF OBJECT_ID('usp_TinhGiaTriTonKho', 'P') IS NOT NULL DROP PROCEDURE usp_TinhGiaTriTonKho;
GO

-- 1. Tạo View Cảnh Báo (Màn hình 2)
CREATE VIEW vw_CanhBaoHetHang AS
SELECT tk.MaKho, k.TenKho, tk.MaVT, vt.TenVT, tk.SoLuongTon, tk.MinStock
FROM TonKho tk 
JOIN Kho k ON tk.MaKho = k.MaKho
JOIN VatTu vt ON tk.MaVT = vt.MaVT
WHERE tk.SoLuongTon < tk.MinStock;
GO

-- 2. Tạo Procedure Tra Cứu (Màn hình 3)
CREATE PROCEDURE usp_TraCuuTonKho @MaVT VARCHAR(20) AS
BEGIN
    SELECT 'Local (Bac)' AS Site, k.MaCN AS KhuVuc, k.TenKho, tk.SoLuongTon
    FROM TonKho tk JOIN Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
    UNION ALL
    SELECT 'Remote (Trung)' AS Site, k.MaCN AS KhuVuc, k.TenKho, tk.SoLuongTon
    FROM MT_SERVER.SCM_MT.dbo.TonKho tk JOIN MT_SERVER.SCM_MT.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
    UNION ALL
    SELECT 'Remote (Nam)' AS Site, k.MaCN AS KhuVuc, k.TenKho, tk.SoLuongTon
    FROM MN_SERVER.SCM_GLOBAL.dbo.TonKho tk JOIN MN_SERVER.SCM_GLOBAL.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT;
END;
GO

-- 3. Tạo Procedure Tính Giá Trị (Màn hình 4)
-- Fallback in case GiaVon doesn't exist, we just JOIN on TonKho locally and MN_SERVER
CREATE PROCEDURE usp_TinhGiaTriTonKho @MaKho VARCHAR(10) AS
BEGIN
    SELECT tk.MaVT, vt.TenVT, tk.SoLuongTon, gv.GiaThucTe AS GiaVon, (tk.SoLuongTon * gv.GiaThucTe) AS TongGiaTri
    FROM TonKho tk
    JOIN VatTu vt ON tk.MaVT = vt.MaVT
    JOIN MN_SERVER.SCM_GLOBAL.dbo.vw_GiaVon gv ON gv.MaVT = tk.MaVT
    WHERE tk.MaKho = @MaKho;
END;
GO
