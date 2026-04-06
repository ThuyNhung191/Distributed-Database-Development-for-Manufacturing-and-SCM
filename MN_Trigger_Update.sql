USE SCM_GLOBAL;
GO
ALTER TRIGGER tr_BaoVeDinhMuc ON DinhMuc
FOR UPDATE, DELETE AS
BEGIN
   IF OBJECT_ID('LenhSanXuat', 'U') IS NOT NULL
   BEGIN
       IF EXISTS(SELECT 1 FROM LenhSanXuat WHERE TrangThai='DangChay') 
          OR EXISTS(SELECT 1 FROM MB_SERVER.SCM_MB.dbo.LenhSanXuat WHERE TrangThai='DangChay') 
          OR EXISTS(SELECT 1 FROM MT_SERVER.SCM_MT.dbo.LenhSanXuat WHERE TrangThai='DangChay')
       BEGIN
           RAISERROR('Khong the SUA hoac XOA Dinh Muc vi he thong dang co LenhSanXuat dang thuc hien (DangChay) tren Toan Quoc!', 16, 1);
           ROLLBACK TRANSACTION;
       END
   END
END;
GO
