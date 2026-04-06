USE SCM_MB;
GO

-- 1. Cap nhat SP Tra Cuu Ton Kho (Them MaKho va sort DESC)
IF OBJECT_ID('usp_TraCuuTonKho', 'P') IS NOT NULL DROP PROCEDURE usp_TraCuuTonKho;
GO
CREATE PROCEDURE usp_TraCuuTonKho @MaVT VARCHAR(20) AS
BEGIN
    SELECT Site, MaKho, TenKho, SoLuongTon
    FROM (
        SELECT 'Local (Bac)' AS Site, tk.MaKho, k.TenKho, tk.SoLuongTon
        FROM TonKho tk JOIN Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
        UNION ALL
        SELECT 'Remote (Trung)' AS Site, tk.MaKho, k.TenKho, tk.SoLuongTon
        FROM MT_SERVER.SCM_MT.dbo.TonKho tk JOIN MT_SERVER.SCM_MT.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
        UNION ALL
        SELECT 'Remote (Nam)' AS Site, tk.MaKho, k.TenKho, tk.SoLuongTon
        FROM MN_SERVER.SCM_GLOBAL.dbo.TonKho tk JOIN MN_SERVER.SCM_GLOBAL.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
    ) x
    ORDER BY SoLuongTon DESC;
END;
GO

-- 2. Ham OPENQUERY Dem Phieu Nhap Xuat Toan he thong
IF OBJECT_ID('usp_DemPhieuNhapXuatToanQuoc', 'P') IS NOT NULL DROP PROCEDURE usp_DemPhieuNhapXuatToanQuoc;
GO
CREATE PROCEDURE usp_DemPhieuNhapXuatToanQuoc AS
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM PhieuNhapXuat WHERE YEAR(NgayNX) = 2025) 
        + ISNULL((SELECT cnt FROM OPENQUERY(MT_SERVER, 'SELECT COUNT(*) AS cnt FROM SCM_MT.dbo.PhieuNhapXuat WHERE YEAR(NgayNX) = 2025')), 0)
        + ISNULL((SELECT cnt FROM OPENQUERY(MN_SERVER, 'SELECT COUNT(*) AS cnt FROM SCM_GLOBAL.dbo.PhieuNhapXuat WHERE YEAR(NgayNX) = 2025')), 0)
    AS TongPhieuToanQuoc;
END;
GO
