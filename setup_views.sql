USE SCM_MB;
GO

CREATE VIEW vw_CanhBaoHetHang AS
SELECT tk.MaKho, k.TenKho, tk.MaVT, vt.TenVT, tk.SoLuongTon, 10 AS MinStock
FROM TonKho tk 
JOIN Kho k ON tk.MaKho = k.MaKho
JOIN VatTu vt ON tk.MaVT = vt.MaVT
WHERE tk.SoLuongTon < 10;
GO

CREATE PROCEDURE usp_TraCuuTonKho @MaVT VARCHAR(20) AS
BEGIN
    SELECT 'Local (Bac)' AS Site, k.KhuVuc, k.TenKho, tk.SoLuongTon
    FROM TonKho tk JOIN Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
    UNION ALL
    SELECT 'Remote (Trung)' AS Site, k.KhuVuc, k.TenKho, tk.SoLuongTon
    FROM [sql-mt].SCM_MT.dbo.TonKho tk JOIN [sql-mt].SCM_MT.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT
    UNION ALL
    SELECT 'Remote (Nam)' AS Site, k.KhuVuc, k.TenKho, tk.SoLuongTon
    FROM [sql-mn].SCM_GLOBAL.dbo.TonKho tk JOIN [sql-mn].SCM_GLOBAL.dbo.Kho k ON tk.MaKho = k.MaKho WHERE tk.MaVT = @MaVT;
END;
GO

CREATE PROCEDURE usp_TinhGiaTriTonKho @MaKho VARCHAR(10) AS
BEGIN
    SELECT tk.MaVT, vt.TenVT, tk.SoLuongTon, gv.GiaVon, (tk.SoLuongTon * gv.GiaVon) AS TongGiaTri
    FROM TonKho tk
    JOIN VatTu vt ON tk.MaVT = vt.MaVT
    JOIN [sql-mn].SCM_GLOBAL.dbo.GiaVon gv ON gv.MaVT = tk.MaVT
    WHERE tk.MaKho = @MaKho;
END;
GO
