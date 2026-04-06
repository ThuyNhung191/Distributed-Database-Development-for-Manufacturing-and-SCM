USE SCM_GLOBAL;
GO

-- Tao Bang DinhMuc neu ban quen tao
IF OBJECT_ID('DinhMuc', 'U') IS NULL
BEGIN
    CREATE TABLE DinhMuc (
        MaVT VARCHAR(20),
        SoLuong DECIMAL(18,2)
    );
END
GO

-- 3. Trigger Bao Ve Dinh Muc
IF OBJECT_ID('tr_BaoVeDinhMuc', 'TR') IS NOT NULL DROP TRIGGER tr_BaoVeDinhMuc;
GO
CREATE TRIGGER tr_BaoVeDinhMuc ON DinhMuc
FOR UPDATE AS
BEGIN
   -- Kiem tra Lenh San Xuat Dang Chay tren Toan Quoc
   -- (Xu ly loi neu bang LenhSanXuat hoac truong TrangThai khong ton tai o ban the nay thoi)
   IF OBJECT_ID('LenhSanXuat', 'U') IS NOT NULL
   BEGIN
       IF EXISTS(SELECT 1 FROM LenhSanXuat WHERE TrangThai='DangChay') 
          OR EXISTS(SELECT 1 FROM MB_SERVER.SCM_MB.dbo.LenhSanXuat WHERE TrangThai='DangChay') 
          OR EXISTS(SELECT 1 FROM MT_SERVER.SCM_MT.dbo.LenhSanXuat WHERE TrangThai='DangChay')
       BEGIN
           RAISERROR('Khong the SUA Dinh Muc vi he thong dang co LenhSanXuat dang thuc hien (DangChay)!', 16, 1);
           ROLLBACK TRANSACTION;
       END
   END
END;
GO
