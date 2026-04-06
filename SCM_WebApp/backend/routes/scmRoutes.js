const express = require('express');
const router = express.Router();
const scmController = require('../controllers/scmController');

// 4.1 Tra cứu tồn kho toàn quốc
router.get('/tonkho/:maVT', scmController.traCuuTonKho);

// 4.2 Cảnh báo hết hàng
router.get('/canhbao', scmController.layCanhBaoHetHang);

// 4.3 Tính giá trị kho (Local + Remote Value)
router.get('/giatri/:maKho', scmController.tinhGiaTriKho);

// 4.4 Lấy phiếu nhập miền trung qua Linked Server
router.get('/phieunhap', scmController.layPhieuNhapMienTrung);
router.post('/phieunhap', scmController.taoPhieuNhap);

// 4.5 Dashboard
router.get('/dashboard', scmController.layDashboardTongTon);

// 4.6 Demo bảo mật phân mảnh dọc
router.get('/demo-phanmanh', scmController.demoPhanManh);

// 4.7 Thống kê Vật Tư cụ thể bằng SUM
router.get('/thongke/:maVT', scmController.thongKeVatTu);

// 4.8 Count Phiếu năm 2025 OPENQUERY
router.get('/dem-phieu', scmController.demPhieu2025);

// 4.9 Test Trigger DinhMuc (UPDATE)
router.post('/test-trigger', scmController.testTrigger);

// 4.9b Test Trigger DinhMuc (DELETE)
router.delete('/test-trigger', scmController.testTriggerDelete);

// 4.10 Lấy toàn bộ tồn kho Miền Bắc
router.get('/tonkho-mienbac', scmController.tonKhoMienBac);

// 4.11 Lấy toàn bộ tồn kho Miền Trung
router.get('/tonkho-mientrung', scmController.tonKhoMienTrung);

// 4.12 Lấy toàn bộ tồn kho Miền Nam
router.get('/tonkho-miennam', scmController.tonKhoMienNam);

// 4.14 Cảnh báo tồn kho Miền Trung
router.get('/canhbao-mientrung', scmController.canhBaoMienTrung);

// 4.15 Vật tư trùng tên Miền Trung
router.get('/vattu-trung-mientrung', scmController.vatTuTrungMienTrung);

// 4.16 Thêm vật tư Miền Trung (test trigger)
router.post('/vattu-mientrung', scmController.themVatTuMienTrung);

// 4.17 Phiếu nhập tháng này Miền Trung
router.get('/phieunhap-thang-mt', scmController.phieuNhapThangNayMT);

// 4.18 Tra cứu tồn kho toàn quốc (SP)
router.get('/tracuu-tonkho-sp', scmController.traCuuTonKhoSP);

// 4.19 Thống kê SUM tồn kho toàn quốc (từ MB)
router.get('/sum-tonkho-mb', scmController.sumTonKhoTuMB);

// 4.20 Thống kê SUM tồn kho toàn quốc (từ MT)
router.get('/sum-tonkho-mt', scmController.sumTonKhoTuMT);

// 4.21 Tính giá trị tồn kho (SP tại MT)
router.get('/giatri-tonkho-mt', scmController.tinhGiaTriTonKhoMT);

module.exports = router;

// [MIỀN NAM] Quản Lý Định Mức (Trigger Demo)
router.get('/dinhmuc', scmController.getDinhMuc);
router.put('/dinhmuc', scmController.updateDinhMuc);
