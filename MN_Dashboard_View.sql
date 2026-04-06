USE SCM_GLOBAL;
GO
CREATE OR ALTER VIEW vw_DashboardHQ AS
SELECT 'Miền Nam' AS KhuVuc,
    ISNULL(SUM(CASE WHEN p.LoaiPhieu = N'Nhập' THEN c.SoLuong ELSE 0 END), 0) AS Nhap,
    ISNULL(SUM(CASE WHEN p.LoaiPhieu = N'Xuất' THEN c.SoLuong ELSE 0 END), 0) AS Xuat
FROM SCM_GLOBAL.dbo.PhieuNhapXuat p
JOIN SCM_GLOBAL.dbo.ChiTietPhieu c ON p.MaPhieu = c.MaPhieu
UNION ALL
SELECT 'Miền Bắc' AS KhuVuc,
    ISNULL(SUM(CASE WHEN p.LoaiPhieu = N'Nhập' THEN c.SoLuong ELSE 0 END), 0) AS Nhap,
    ISNULL(SUM(CASE WHEN p.LoaiPhieu = N'Xuất' THEN c.SoLuong ELSE 0 END), 0) AS Xuat
FROM MB_SERVER.SCM_MB.dbo.PhieuNhapXuat p
JOIN MB_SERVER.SCM_MB.dbo.ChiTietPhieu c ON p.MaPhieu = c.MaPhieu
UNION ALL
SELECT 'Miền Trung' AS KhuVuc,
    ISNULL(SUM(CASE WHEN p.LoaiPhieu = N'Nhập' THEN c.SoLuong ELSE 0 END), 0) AS Nhap,
    ISNULL(SUM(CASE WHEN p.LoaiPhieu = N'Xuất' THEN c.SoLuong ELSE 0 END), 0) AS Xuat
FROM MT_SERVER.SCM_MT.dbo.PhieuNhapXuat p
JOIN MT_SERVER.SCM_MT.dbo.ChiTietPhieu c ON p.MaPhieu = c.MaPhieu;
GO
