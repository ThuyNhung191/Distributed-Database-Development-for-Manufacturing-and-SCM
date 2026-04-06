import React, { useState, useEffect } from 'react';
import { Layout, Menu, Typography, Card, Row, Col, Table, Input, Button, Statistic, Alert, Space, Spin, message, Select, Modal, DatePicker } from 'antd';
import {
  AppstoreOutlined,
  SearchOutlined,
  WarningOutlined,
  DollarOutlined,
  FileDoneOutlined,
  SafetyCertificateOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  ExperimentOutlined,
  CalculatorOutlined,
  LineChartOutlined,
  SettingOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer, Label } from 'recharts';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;

const API_BASE = 'http://localhost:5000/api';

const App = () => {
  const [currentMenu, setCurrentMenu] = useState('mb-products');
  const [loading, setLoading] = useState(false);

  // States
  const [dashboardData, setDashboardData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stockResult, setStockResult] = useState([]);
  const [searchMaVT, setSearchMaVT] = useState('');
  const [khoValue, setKhoValue] = useState(null);
  const [searchMaKho, setSearchMaKho] = useState('');
  const [phieuNhap, setPhieuNhap] = useState([]);
  const [demoSecurityMsg, setDemoSecurityMsg] = useState(null);

  // New states
  const [thongKeMaVT, setThongKeMaVT] = useState('');
  const [thongKeResult, setThongKeResult] = useState([]);

  const [tongPhieu2025, setTongPhieu2025] = useState(null);
  const [countYear, setCountYear] = useState(2025);
  const [triggerMsg, setTriggerMsg] = useState(null);

  const [mbStock, setMbStock] = useState([]);
  const [mbSearchText, setMbSearchText] = useState('');

  const [mtStock, setMtStock] = useState([]);
  const [mtSearchText, setMtSearchText] = useState('');

  const [mnStock, setMnStock] = useState([]);
  const [mnSearchText, setMnSearchText] = useState('');

  const [mtAlerts, setMtAlerts] = useState([]);
  const [mtDuplicates, setMtDuplicates] = useState([]);
  const [newVatTu, setNewVatTu] = useState({ TenVT: '', MaKho: '', SoLuong: 1 });
  const [mtPhieuThang, setMtPhieuThang] = useState([]);
  const [mtPhieuDateRange, setMtPhieuDateRange] = useState(null);
  const [spTonKhoResult, setSpTonKhoResult] = useState([]);
  const [spMaVT, setSpMaVT] = useState('');

  // DEMO TRIGGER ĐỊNH MỨC
  const [dinhMucList, setDinhMucList] = useState([]);
  const [dinhMucModalVisible, setDinhMucModalVisible] = useState(false);
  const [currentDinhMuc, setCurrentDinhMuc] = useState(null);
  const [dinhMucSearchText, setDinhMucSearchText] = useState('');

  const handleTraCuuSP = async () => {
    if (!spMaVT) { message.warning('Vui lòng nhập Mã Vật Tư!'); return; }
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/tracuu-tonkho-sp?MaVT=${spMaVT}`);
      setSpTonKhoResult(res.data.data);
      if (res.data.data.length === 0) message.info('Không tìm thấy vật tư này tại bất kỳ kho nào.');
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi tra cứu');
    }
    setLoading(false);
  };

  const [sumTonKhoResult, setSumTonKhoResult] = useState([]);
  const [sumMaVT, setSumMaVT] = useState('');
  const [sumSite, setSumSite] = useState('');

  const handleSumTonKho = async (site) => {
    if (!sumMaVT) { message.warning('Vui lòng nhập Mã Vật Tư!'); return; }
    setLoading(true);
    try {
      const endpoint = site === 'mb' ? 'sum-tonkho-mb' : 'sum-tonkho-mt';
      const res = await axios.get(`${API_BASE}/${endpoint}?MaVT=${sumMaVT}`);
      setSumTonKhoResult(res.data.data);
      setSumSite(res.data.site);
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi thống kê');
    }
    setLoading(false);
  };

  const [giaTriTonKhoResult, setGiaTriTonKhoResult] = useState([]);
  const [giaTriMaKho, setGiaTriMaKho] = useState('');

  const handleTinhGiaTri = async () => {
    if (!giaTriMaKho) { message.warning('Vui lòng nhập Mã Kho!'); return; }
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/giatri-tonkho-mt?MaKho=${giaTriMaKho}`);
      setGiaTriTonKhoResult(res.data.data);
      if (res.data.data.length === 0) message.info('Không tìm thấy dữ liệu tồn kho cho mã kho này.');
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi tính giá trị');
    }
    setLoading(false);
  };

  const handleThemVatTu = async () => {
    if (!newVatTu.TenVT || !newVatTu.MaKho || newVatTu.SoLuong <= 0) {
      return message.warning('Vui lòng nhập Tên Vật Tư, Kho và Số lượng > 0');
    }
    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE}/vattu-mientrung`, newVatTu);
      message.success(res.data.message);
      setNewVatTu({ TenVT: '', MaKho: '', SoLuong: 1 });
      // Tự động chuyển sang trang Kho Miền Trung
      setCurrentMenu('mt-products');
      setTimeout(() => fetchMtStock(), 300);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Lỗi thêm vật tư';
      if (errMsg.includes('trùng') || errMsg.includes('tồn tại')) {
        Modal.error({
          title: 'Vật tư đã tồn tại',
          content: 'Tên Vật Tư này đã có trong hệ thống Miền Trung. Vui lòng nhập tên khác.',
          okText: 'Đã hiểu'
        });
      } else {
        message.error(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchDinhMuc = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/dinhmuc`);
      setDinhMucList(res.data.data);
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi lấy định mức');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDinhMuc = async () => {
    try {
      setLoading(true);
      await axios.put(`${API_BASE}/dinhmuc`, {
        MaThanhPham: currentDinhMuc.MaThanhPham,
        MaNguyenLieu: currentDinhMuc.MaNguyenLieu,
        SoLuongCan: currentDinhMuc.SoLuongCan
      });
      message.success('Cập nhật định mức thành công!');
      setDinhMucModalVisible(false);
      fetchDinhMuc();
    } catch (err) {
      Modal.error({
        title: 'Bảo Vệ Định Mức Vật Tư',
        content: err.response?.data?.message || 'Lỗi từ SQL Server Trigger chặn UPDATE',
        okText: 'Đã Hiểu',
        okButtonProps: { danger: true }
      });
    } finally {
      setLoading(false);
    }
  };

  const [importData, setImportData] = useState({
    LoaiPhieu: 'Nhập', MaPhieu: '', MaKho: '', MaVT: '', SoLuong: 1, DienGiai: ''
  });

  const handleImportSubmit = async (khuVuc) => {
    if (!importData.MaPhieu || !importData.MaKho || !importData.MaVT || importData.SoLuong <= 0) {
      return message.warning('Vui lòng điền đủ Mã Phiếu, Kho, Vật Tư và Số lượng > 0');
    }
    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE}/phieunhap`, {
        ...importData, KhuVuc: khuVuc, NgayNX: new Date().toISOString().split('T')[0]
      });
      message.success(res.data.message);
      setImportData({ LoaiPhieu: 'Nhập', MaPhieu: '', MaKho: '', MaVT: '', SoLuong: 1, DienGiai: '' });

      // Auto-refresh: chuyển sang trang Kho Sản Phẩm của miền vừa nhập/xuất
      const regionProductMap = { 'MN': 'mn-products', 'MB': 'mb-products', 'MT': 'mt-products' };
      const targetMenu = regionProductMap[khuVuc];
      if (targetMenu) {
        setCurrentMenu(targetMenu);
        // Gọi lại hàm fetch tương ứng sau 300ms để đảm bảo menu đã chuyển
        setTimeout(() => {
          if (khuVuc === 'MN') fetchMnStock();
          if (khuVuc === 'MB') fetchMbStock();
          if (khuVuc === 'MT') fetchMtStock();
        }, 300);
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Lỗi lập phiếu');
    } finally {
      setLoading(false);
    }
  };

  const handleThongKe = async () => {
    if (!thongKeMaVT) return message.warning('Nhập Mã Vật Tư');
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/thongke/${thongKeMaVT}`);
      setThongKeResult(res.data.data);
    } catch (err) { message.error('Lỗi thống kê'); }
    setLoading(false);
  };

  const handleCountPhieu = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/dem-phieu?year=${countYear}`);
      setTongPhieu2025(res.data.data);
    } catch (err) { message.error('Lỗi đếm phiếu'); }
    setLoading(false);
  };

  const handleTestTrigger = async () => {
    setLoading(true);
    setTriggerMsg(null);
    try {
      const res = await axios.post(`${API_BASE}/test-trigger`);
      setTriggerMsg({ type: 'success', text: res.data.message });
    } catch (err) {
      setTriggerMsg({ type: 'error', text: err.response?.data?.message || err.message });
    }
    setLoading(false);
  };

  const handleTestTriggerDelete = async () => {
    setLoading(true);
    setTriggerMsg(null);
    try {
      const res = await axios.delete(`${API_BASE}/test-trigger`);
      setTriggerMsg({ type: 'success', text: res.data.message });
    } catch (err) {
      setTriggerMsg({ type: 'error', text: err.response?.data?.message || err.message });
    }
    setLoading(false);
  };

  const fetchMbStock = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/tonkho-mienbac`);
      setMbStock(res.data.data);
    } catch (err) { message.error('Lỗi lấy dữ liệu Kho Miền Bắc'); }
    setLoading(false);
  };

  const fetchMtStock = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/tonkho-mientrung`);
      setMtStock(res.data.data);
    } catch (err) { message.error('Lỗi lấy dữ liệu Kho Miền Trung'); }
    setLoading(false);
  };

  const fetchMnStock = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/tonkho-miennam`);
      setMnStock(res.data.data);
    } catch (err) { message.error('Lỗi lấy dữ liệu Kho Miền Nam'); }
    setLoading(false);
  };


  // 6. Demo Phân Mảnh Dọc
  const handleDemoSecurity = async () => {
    setLoading(true);
    setDemoSecurityMsg(null);
    try {
      const res = await axios.get(`${API_BASE}/demo-phanmanh`);
      setDemoSecurityMsg({
        type: 'success',
        text: `Kết quả chạy thử:\n1. Khi gõ lệnh tìm bảng Giá Vốn ở Miền Bắc: Hoàn toàn văng lỗi "${res.data.errorTaiMienBac}" vì Bảng không hề tồn tại ở Bắc.\n2. Khi gọi Linked Server vào Miền Nam: Lấy thành công ${res.data.tongSoBanGhiMienNam} mã vật tư!\n\n=> Bằng chứng rành rành cho yêu cầu đề: Dữ liệu này chỉ được LƯU VẬT LÝ duy nhất ở Miền Nam.`
      });
    } catch (err) {
      setDemoSecurityMsg({ type: 'error', text: 'Có lỗi phía CSDL hoặc Linked Server đang sập.' });
    }
    setLoading(false);
  };


  // 1. Dashboard API call (Distributed SUM)
  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/dashboard`);

      const rawData = res.data.data;
      const mn = rawData.find(d => d.KhuVuc === 'MN') || { Nhap: 0, Xuat: 0 };
      const mb = rawData.find(d => d.KhuVuc === 'MB') || { Nhap: 0, Xuat: 0 };
      const mt = rawData.find(d => d.KhuVuc === 'MT') || { Nhap: 0, Xuat: 0 };

      const chartData = [
        { name: 'Miền Bắc', 'Tổng Nhập': mb.Nhap, 'Tổng Xuất': mb.Xuat },
        { name: 'Miền Trung', 'Tổng Nhập': mt.Nhap, 'Tổng Xuất': mt.Xuat },
        { name: 'Miền Nam', 'Tổng Nhập': mn.Nhap, 'Tổng Xuất': mn.Xuat }
      ];

      setDashboardData(chartData);

      const res2 = await axios.get(`${API_BASE}/dem-phieu`);
      setTongPhieu2025(res2.data.data.TongPhieuToanQuoc);

    } catch (err) {
      message.error('Lỗi Dashboard');
    }
    setLoading(false);
  };

  // 2. Tra cứu tồn API (Distributed SP)
  const handleSearchStock = async () => {
    if (!searchMaVT) return message.warning('Vui lòng nhập Mã Vật Tư');
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/tonkho/${searchMaVT}`);
      setStockResult(res.data.data);
    } catch (err) {
      message.error('Lỗi tra cứu tồn kho');
    }
    setLoading(false);
  };

  // 3. Cảnh báo hết hàng
  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/canhbao`);
      setAlerts(res.data.data);
    } catch (err) {
      message.error('Lỗi lấy cảnh báo');
    }
    setLoading(false);
  };

  // 4. Giá trị kho (Local JOIN Remote)
  const handleKhoValue = async () => {
    if (!searchMaKho) return message.warning('Vui lòng nhập Mã Kho (VD: KHO_B2)');
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/giatri/${searchMaKho}`);
      setKhoValue(res.data.data);
    } catch (err) {
      message.error('Lỗi tính giá trị kho');
    }
    setLoading(false);
  };

  // 5c. Phiếu nhập kho Miền Trung (có lọc ngày)
  const fetchMtPhieuThang = async (dates) => {
    setLoading(true);
    try {
      let url = `${API_BASE}/phieunhap-thang-mt`;
      const range = dates === undefined ? mtPhieuDateRange : dates;
      if (range && range[0] && range[1]) {
        const start = range[0].format('YYYY-MM-DD');
        const end = range[1].format('YYYY-MM-DD');
        url += `?startDate=${start}&endDate=${end}`;
      }
      const res = await axios.get(url);
      setMtPhieuThang(res.data.data);
    } catch (err) {
      message.error('Lỗi lấy phiếu nhập');
    }
    setLoading(false);
  };

  // 5a. Cảnh báo tồn kho Miền Trung
  const fetchMtAlerts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/canhbao-mientrung`);
      setMtAlerts(res.data.data);
    } catch (err) {
      message.error('Lỗi lấy cảnh báo Miền Trung');
    }
    setLoading(false);
  };

  // 5b. Vật tư trùng tên Miền Trung
  const fetchMtDuplicates = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/vattu-trung-mientrung`);
      setMtDuplicates(res.data.data);
    } catch (err) {
      message.error('Lỗi lấy vật tư trùng tên');
    }
    setLoading(false);
  };

  // 5. Phiếu nhập miền Trung (Linked Server View)
  const fetchPhieuNhap = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/phieunhap`);
      setPhieuNhap(res.data.data);
    } catch (err) {
      message.error('Lỗi lấy phiếu nhập Miền Trung');
    }
    setLoading(false);
  };

  // Load data based on menu
  useEffect(() => {
    if (currentMenu === 'chart') fetchDashboard();
    if (currentMenu === 'alerts') fetchAlerts();
    if (currentMenu === 'mt-alerts') fetchMtAlerts();
    if (currentMenu === 'mt-duplicate') fetchMtDuplicates();
    if (currentMenu === 'mt-phieu-thang') fetchMtPhieuThang();
    if (currentMenu === 'phieu') fetchPhieuNhap();
    if (currentMenu === 'mb-products') fetchMbStock();
    if (currentMenu === 'mt-products') fetchMtStock();
    if (currentMenu === 'mn-products') fetchMnStock();
  }, [currentMenu]);

  // Auto-refresh: tự động cập nhật dữ liệu mỗi 10 giây
  useEffect(() => {
    const refreshData = () => {
      if (currentMenu === 'chart') fetchDashboard();
      if (currentMenu === 'alerts') fetchAlerts();
      if (currentMenu === 'mt-alerts') fetchMtAlerts();
      if (currentMenu === 'mt-duplicate') fetchMtDuplicates();
      if (currentMenu === 'mt-phieu-thang') fetchMtPhieuThang();
      if (currentMenu === 'mb-products') fetchMbStock();
      if (currentMenu === 'mt-products') fetchMtStock();
      if (currentMenu === 'mn-products') fetchMnStock();
      if (currentMenu === 'mn-dinhmuc') fetchDinhMuc();
    };
    const interval = setInterval(refreshData, 10000);
    return () => clearInterval(interval);
  }, [currentMenu, mtPhieuDateRange]);

  useEffect(() => {
    if (currentMenu === 'mn-dinhmuc') fetchDinhMuc();
  }, [currentMenu]);

  // Menu items config (Nhóm theo 3 quyền hạn Server)
  const menuItems = [
    {
      key: 'server-mn',
      icon: <DatabaseOutlined />,
      label: 'Trụ Sở Miền Nam',
      children: [
        { key: 'mn-products', icon: <AppstoreOutlined />, label: 'Kho Sản Phẩm (Tất cả)' },
        { key: 'mn-import', icon: <FileDoneOutlined />, label: 'Lập Phiếu Nhập/Xuất Kho' },
        { key: 'mn-dinhmuc', icon: <SettingOutlined />, label: 'Quản Lý Định Mức' },
        { key: 'chart', icon: <LineChartOutlined />, label: 'Biểu đồ Tồn kho Toàn quốc' },
        { key: 'thongke', icon: <BarChartOutlined />, label: 'Thống Kê 1 Vật Tư' },
        { key: 'value', icon: <DollarOutlined />, label: 'Tính Giá Trị Kho' },
        { key: 'search', icon: <SearchOutlined />, label: 'Tra Cứu Vật Tư' }
      ]
    },
    {
      key: 'server-mb',
      icon: <DatabaseOutlined />,
      label: 'Chi Nhánh Miền Bắc',
      children: [
        { key: 'mb-products', icon: <AppstoreOutlined />, label: 'Kho Sản Phẩm (Tất cả)' },
        { key: 'mb-import', icon: <FileDoneOutlined />, label: 'Lập Phiếu Nhập/Xuất Kho' },
        { key: 'alerts', icon: <WarningOutlined />, label: 'Cảnh Báo Hết Hàng' },
        { key: 'mb-tracuu-sp', icon: <SearchOutlined />, label: 'Tra Cứu Tồn Kho' },
        { key: 'mb-sum-tonkho', icon: <BarChartOutlined />, label: 'Thống Kê Tồn Kho Toàn Quốc' }
      ]
    },
    {
      key: 'server-mt',
      icon: <DatabaseOutlined />,
      label: 'Chi Nhánh Miền Trung',
      children: [
        { key: 'mt-products', icon: <AppstoreOutlined />, label: 'Kho Sản Phẩm (Tất cả)' },
        { key: 'mt-import', icon: <FileDoneOutlined />, label: 'Lập Phiếu Nhập/Xuất Kho' },
        { key: 'mt-alerts', icon: <WarningOutlined />, label: 'Cảnh Báo Tồn Kho (Cục bộ)' },
        { key: 'mt-duplicate', icon: <SearchOutlined />, label: 'Vật Tư Trùng Tên' },
        { key: 'mt-addvt', icon: <AppstoreOutlined />, label: 'Thêm Vật Tư Mới' },
        { key: 'mt-phieu-thang', icon: <FileDoneOutlined />, label: 'Phiếu Nhập Kho Tháng Này' },
        { key: 'mt-giatri-tonkho', icon: <DollarOutlined />, label: 'Tính Giá Trị Kho' },
        { key: 'mt-sum-tonkho', icon: <BarChartOutlined />, label: 'Thống Kê Tồn Kho Toàn Quốc' },
        { key: 'count', icon: <CalculatorOutlined />, label: 'Đếm Số Phiếu Theo Năm' }
      ]
    }
  ];

  const getBreadcrumb = () => {
    for (const group of menuItems) {
      if (group.key === currentMenu) return group.label;
      const child = group.children?.find(c => c.key === currentMenu);
      if (child) return `${group.label} / ${child.label}`;
    }
    return '';
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={250}>
        <div style={{ padding: '16px', color: 'white', textAlign: 'center' }}>
          <Title level={4} style={{ color: 'white', margin: 0 }}>VietTech SCM</Title>
          <Text style={{ color: '#aaa', fontSize: 12 }}>Phân tán SQL Server</Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[currentMenu]}
          onClick={(e) => setCurrentMenu(e.key)}
          items={menuItems}
        />
      </Sider>

      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', fontSize: 20, fontWeight: 'bold' }}>
          {getBreadcrumb()}
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', minHeight: 280 }}>
          <Spin spinning={loading}>

            {/* LẬP PHIẾU NHẬP KHO */}
            {['mn-import', 'mb-import', 'mt-import'].includes(currentMenu) && (
              <Card title={`Lập Phiếu Nhập/Xuất Kho Hàng  - ${currentMenu === 'mn-import' ? 'Trụ Sở Miền Nam' : currentMenu === 'mb-import' ? 'Chi Nhánh Miền Bắc' : 'Chi Nhánh Miền Trung'}`}>
                <div style={{ maxWidth: 500, margin: '20px 20px' }}>
                  <Space direction="vertical" style={{ width: '100%' }} size="large">
                    <Select
                      placeholder="Chọn Loại Phiếu"
                      value={importData.LoaiPhieu || 'Nhập'}
                      onChange={val => setImportData({ ...importData, LoaiPhieu: val })}
                      style={{ width: '100%' }}
                      options={[
                        { label: 'Phiếu Nhập ', value: 'Nhập' },
                        { label: 'Phiếu Xuất ', value: 'Xuất' }
                      ]}
                    />
                    <Input placeholder="Mã Phiếu (VD: PN001)" value={importData.MaPhieu} onChange={e => setImportData({ ...importData, MaPhieu: e.target.value })} />
                    <Input placeholder="Mã hoặc Tên Kho (VD: KN031 hoặc Kho Tân Bình)" value={importData.MaKho} onChange={e => setImportData({ ...importData, MaKho: e.target.value })} />
                    <Input placeholder="Mã hoặc Tên Vật Tư " value={importData.MaVT} onChange={e => setImportData({ ...importData, MaVT: e.target.value })} />
                    <Input type="number" min={1} placeholder="Số Lượng (VD: 100)" value={importData.SoLuong} onChange={e => setImportData({ ...importData, SoLuong: e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value, 10) || 1) })} />
                    <Input.TextArea placeholder="Diễn Giải" rows={3} value={importData.DienGiai} onChange={e => setImportData({ ...importData, DienGiai: e.target.value })} />
                    <Button type="primary" block size="large" onClick={() => handleImportSubmit(currentMenu.split('-')[0].toUpperCase())}> LƯU VÀO DATABASE CỤC BỘ NÀY </Button>
                  </Space>
                </div>
              </Card>
            )}

            {/* BIỂU ĐỒ ĐƯỜNG TOÀN QUỐC (MIỀN NAM) */}
            {currentMenu === 'chart' && (
              <div>
                <Card title="Tổng hợp Lượng Nhập / Xuất Của 3 Miền (Biểu Đồ Cột)">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={dashboardData} margin={{ top: 20, right: 30, left: 20, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" />

                      <XAxis dataKey="name">
                        <Label value="Năm 2025" offset={-15} position="insideBottom" style={{ fontWeight: 'bold' }} />
                      </XAxis>
                      <YAxis />

                      <Tooltip formatter={(value) => `${value} đơn vị`} />

                      <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '20px' }} />

                      <Bar dataKey="Tổng Nhập" fill="#1890ff" />
                      <Bar dataKey="Tổng Xuất" fill="#f5222d" />
                    </BarChart>
                  </ResponsiveContainer>
                  <div style={{ marginTop: 20, textAlign: 'center' }}>
                    <Text type="secondary">* Dữ liệu được thực thi phân tán từ Local (Miền Nam) và Linked Servers (Miền Bắc, Miền Trung)</Text>
                  </div>
                </Card>
              </div>
            )}

            {/* TRA CỨU */}
            {currentMenu === 'search' && (
              <div>
                <Card>
                  <Space>
                    <Input
                      placeholder="Nhập mã Vật Tư (VD: VT001)"
                      value={searchMaVT}
                      onChange={(e) => setSearchMaVT(e.target.value)}
                      style={{ width: 300 }}
                    />
                    <Button type="primary" icon={<SearchOutlined />} onClick={handleSearchStock}>
                      Tìm kiếm Toàn Quốc
                    </Button>
                  </Space>
                </Card>
                <Table
                  dataSource={stockResult}
                  rowKey={(record) => record.Site + record.MaKho}
                  style={{ marginTop: 20 }}
                  columns={[
                    { title: 'Site (Nguồn DB)', dataIndex: 'Site', key: 'Site' },
                    { title: 'Khu Vực', dataIndex: 'KhuVuc', key: 'KhuVuc' },
                    { title: 'Tên Kho', dataIndex: 'TenKho', key: 'TenKho' },
                    { title: 'Số lượng tồn', dataIndex: 'SoLuongTon', key: 'SoLuongTon', align: 'right' }
                  ]}
                />
              </div>
            )}

            {/* CẢNH BÁO */}
            {currentMenu === 'alerts' && (
              <div>
                {/* Header thống kê */}
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #ff4d4f 0%, #cf1322 100%)', borderRadius: 12, border: 'none' }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Sản phẩm cần nhập thêm</span>} value={alerts.length} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>mặt hàng</span>} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)', borderRadius: 12, border: 'none' }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Tổng thiếu hụt</span>} value={alerts.reduce((sum, a) => sum + Math.max(0, (a.MinStock || 0) - (a.SoLuongTon || 0)), 0)} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>đơn vị</span>} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)', borderRadius: 12, border: 'none' }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Trạng thái hệ thống</span>} value={alerts.length === 0 ? 'An toàn' : 'Cần xử lý'} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} />
                    </Card>
                  </Col>
                </Row>

                {/* Banner cảnh báo */}
                {alerts.length > 0 ? (
                  <Alert
                    message={<span style={{ fontWeight: 600, fontSize: 16 }}>⚠️ Phát hiện vật tư dưới ngưỡng an toàn</span>}
                    description={`Có ${alerts.length} mặt hàng tại kho Miền Bắc đang có số lượng tồn thấp hơn mức MinStock. Cần nhập thêm hàng ngay!`}
                    type="error" showIcon
                    style={{ marginBottom: 24, borderRadius: 10, borderLeft: '5px solid #ff4d4f' }}
                  />
                ) : (
                  <Alert
                    message={<span style={{ fontWeight: 600, fontSize: 16 }}>✅ Kho Miền Bắc an toàn</span>}
                    description="Tất cả vật tư đều có số lượng tồn đạt hoặc vượt mức an toàn. Hệ thống hoạt động ổn định."
                    type="success" showIcon
                    style={{ marginBottom: 24, borderRadius: 10, borderLeft: '5px solid #52c41a' }}
                  />
                )}

                {/* Bảng dữ liệu */}
                <Card title={<span style={{ fontSize: 16, fontWeight: 600 }}>📋 Chi tiết cảnh báo tồn kho — Miền Bắc</span>} style={{ borderRadius: 12 }}>
                  <Table
                    dataSource={alerts}
                    rowKey={(r) => r.MaKho + r.MaVT}
                    pagination={{ pageSize: 10 }}
                    columns={[
                      {
                        title: 'Kho', dataIndex: 'TenKho', key: 'TenKho', width: 180,
                        render: (text, record) => (
                          <div>
                            <div style={{ fontWeight: 600 }}>{text}</div>
                            <div style={{ color: '#999', fontSize: 12 }}>{record.MaKho}</div>
                          </div>
                        )
                      },
                      {
                        title: 'Vật Tư', dataIndex: 'TenVT', key: 'TenVT', width: 200,
                        render: (text) => <Text strong>{text}</Text>
                      },
                      {
                        title: 'Tồn / Ngưỡng', key: 'progress', width: 280,
                        render: (_, record) => {
                          const percent = record.MinStock > 0 ? Math.round((record.SoLuongTon / record.MinStock) * 100) : 0;
                          const color = percent <= 30 ? '#ff4d4f' : percent <= 70 ? '#faad14' : '#52c41a';
                          return (
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text type="danger" strong>{record.SoLuongTon}</Text>
                                <Text type="secondary">/ {record.MinStock}</Text>
                              </div>
                              <div style={{ background: '#f0f0f0', borderRadius: 10, height: 10, overflow: 'hidden' }}>
                                <div style={{ width: `${Math.min(percent, 100)}%`, height: '100%', background: `linear-gradient(90deg, ${color}, ${color}dd)`, borderRadius: 10, transition: 'width 0.6s ease' }} />
                              </div>
                            </div>
                          );
                        }
                      },
                      {
                        title: 'Mức độ', key: 'severity', width: 120, align: 'center',
                        render: (_, record) => {
                          const percent = record.MinStock > 0 ? Math.round((record.SoLuongTon / record.MinStock) * 100) : 0;
                          if (percent <= 30) return <span style={{ background: '#fff1f0', color: '#cf1322', border: '1px solid #ffa39e', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Nguy hiểm</span>;
                          if (percent <= 70) return <span style={{ background: '#fffbe6', color: '#d48806', border: '1px solid #ffe58f', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Cảnh báo</span>;
                          return <span style={{ background: '#f6ffed', color: '#389e0d', border: '1px solid #b7eb8f', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Ổn định</span>;
                        }
                      },
                      {
                        title: 'Cần nhập thêm', key: 'need', width: 130, align: 'right',
                        render: (_, record) => {
                          const need = Math.max(0, (record.MinStock || 0) - (record.SoLuongTon || 0));
                          return <Text strong style={{ color: need > 0 ? '#cf1322' : '#389e0d', fontSize: 16 }}>+{need}</Text>;
                        }
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

            {/* CẢNH BÁO TỒN KHO MIỀN TRUNG */}
            {currentMenu === 'mt-alerts' && (
              <div>
                {mtAlerts.length > 0 ? (
                  <Alert message="Cảnh Báo Tồn Kho Miền Trung" description={`Có ${mtAlerts.length} mã vật tư dưới ngưỡng an toàn (MinStock).`} type="error" showIcon style={{ marginBottom: 20 }} />
                ) : (
                  <Alert
                    message="Tình trạng kho Miền Trung ổn định"
                    description="Tất cả vật tư đều đạt hoặc vượt mức tồn kho an toàn."
                    type="success"
                    showIcon
                    style={{ marginBottom: 20 }}
                  />
                )}
                <Table
                  dataSource={mtAlerts}
                  rowKey={(r) => r.MaKho + r.TenVT}
                  columns={[
                    { title: 'Mã Kho', dataIndex: 'MaKho', key: 'MaKho' },
                    { title: 'Tên Kho', dataIndex: 'TenKho', key: 'TenKho' },
                    { title: 'Vật Tư', dataIndex: 'TenVT', key: 'TenVT' },
                    {
                      title: 'Tồn Thực Tế', dataIndex: 'SoLuongTon', key: 'SoLuongTon',
                      render: (text) => <Text type="danger" strong>{text}</Text>
                    },
                    { title: 'Ngưỡng An Toàn', dataIndex: 'MinStock', key: 'MinStock' }
                  ]}
                />
              </div>
            )}

            {/* VẬT TƯ TRÙNG TÊN MIỀN TRUNG */}
            {currentMenu === 'mt-duplicate' && (
              <div>
                {mtDuplicates.length > 0 ? (
                  <Alert message="Phát hiện Vật Tư trùng tên" description={`Có ${mtDuplicates.length} bản ghi vật tư có tên trùng lặp trong hệ thống Miền Trung.`} type="warning" showIcon style={{ marginBottom: 20 }} />
                ) : (
                  <Alert message="Không có vật tư trùng tên" description="Tất cả vật tư trong Miền Trung đều có tên duy nhất." type="success" showIcon style={{ marginBottom: 20 }} />
                )}
                <Table
                  dataSource={mtDuplicates}
                  rowKey="MaVT"
                  columns={[
                    { title: 'Mã Vật Tư', dataIndex: 'MaVT', key: 'MaVT' },
                    {
                      title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT',
                      render: (text) => <Text type="warning" strong>{text}</Text>
                    }
                  ]}
                />
              </div>
            )}

            {/* PHIẾU NHẬP KHO THÁNG NÀY - MIỀN TRUNG */}
            {currentMenu === 'mt-phieu-thang' && (
              <div>
                {/* Header thống kê */}
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Tổng phiếu nhập</span>} value={mtPhieuThang.length} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>phiếu</span>} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Số kho tiếp nhận</span>} value={[...new Set(mtPhieuThang.map(p => p.MaKho))].length} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>kho</span>} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #13c2c2 0%, #08979c 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Kỳ báo cáo</span>} value={mtPhieuDateRange ? 'Tuỳ chỉnh' : `T${new Date().getMonth() + 1}/${new Date().getFullYear()}`} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} />
                    </Card>
                  </Col>
                </Row>

                {/* Bộ lọc */}
                <Card style={{ borderRadius: 12, marginBottom: 24, background: '#fafafa' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>📅 Lọc theo khoảng thời gian:</span>
                    <DatePicker.RangePicker
                      format="DD/MM/YYYY"
                      value={mtPhieuDateRange}
                      onChange={(dates) => { setMtPhieuDateRange(dates); fetchMtPhieuThang(dates); }}
                      style={{ width: 320 }}
                      size="large"
                    />
                    <Button type="primary" ghost size="large" onClick={() => { setMtPhieuDateRange(null); fetchMtPhieuThang(null); }}>🔄 Xem tháng hiện tại</Button>
                  </div>
                </Card>

                {/* Bảng dữ liệu */}
                <Card title={<span style={{ fontSize: 16, fontWeight: 600 }}>📋 Danh sách Phiếu Nhập Kho — Miền Trung</span>} style={{ borderRadius: 12 }}>
                  <Table
                    dataSource={mtPhieuThang}
                    rowKey="MaPhieu"
                    pagination={{ pageSize: 10 }}
                    columns={[
                      {
                        title: 'STT', key: 'stt', width: 60, align: 'center',
                        render: (_, __, index) => <span style={{ fontWeight: 600, color: '#999' }}>{index + 1}</span>
                      },
                      {
                        title: 'Mã Phiếu', dataIndex: 'MaPhieu', key: 'MaPhieu', width: 140,
                        render: (text) => <span style={{ background: '#e6f7ff', color: '#096dd9', padding: '4px 12px', borderRadius: 6, fontWeight: 700, fontSize: 13 }}>{text}</span>
                      },
                      {
                        title: 'Ngày Nhập', dataIndex: 'NgayNX', key: 'NgayNX', width: 150,
                        render: (text) => (
                          <div>
                            <div style={{ fontWeight: 600 }}>{new Date(text).toLocaleDateString('vi-VN')}</div>
                            <div style={{ color: '#999', fontSize: 11 }}>{(() => { const d = new Date(text); const days = Math.floor((new Date() - d) / 86400000); return days === 0 ? 'Hôm nay' : `${days} ngày trước`; })()}</div>
                          </div>
                        )
                      },
                      {
                        title: 'Kho Nhận Hàng', dataIndex: 'TenKho', key: 'TenKho', width: 220,
                        render: (text, record) => (
                          <div>
                            <div style={{ fontWeight: 600 }}>{text || '—'}</div>
                            <div style={{ color: '#999', fontSize: 12 }}>{record.MaKho}</div>
                          </div>
                        )
                      },
                      {
                        title: 'Diễn Giải', dataIndex: 'DienGiai', key: 'DienGiai',
                        render: (text) => <span style={{ color: '#595959' }}>{text || '—'}</span>
                      },
                      {
                        title: 'Loại', key: 'type', width: 120, align: 'center',
                        render: () => <span style={{ background: '#f6ffed', color: '#389e0d', border: '1px solid #b7eb8f', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>Nhập kho</span>
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

            {/* THÊM VẬT TƯ MỚI MIỀN TRUNG (TEST TRIGGER) */}
            {currentMenu === 'mt-addvt' && (
              <Card title="Thêm Vật Tư Mới vào Miền Trung (Có Trigger chống trùng tên)">
                <Alert message="Trigger trg_ChongTrungTenVT" description="Nếu bạn nhập Tên Vật Tư đã tồn tại, SQL Server sẽ tự động chặn và báo lỗi!" type="info" showIcon style={{ marginBottom: 20 }} />
                <div style={{ maxWidth: 500, margin: '20px 0' }}>
                  <Space direction="vertical" style={{ width: '100%' }} size="large">
                    <Input placeholder="Tên Vật Tư (VD: Xi măng PCB30)" value={newVatTu.TenVT} onChange={e => setNewVatTu({ ...newVatTu, TenVT: e.target.value })} />
                    <Input placeholder="Mã hoặc Tên Kho (VD: KT001 hoặc Kho Đà Nẵng)" value={newVatTu.MaKho} onChange={e => setNewVatTu({ ...newVatTu, MaKho: e.target.value })} />
                    <Input type="number" min={1} placeholder="Số Lượng (VD: 100)" value={newVatTu.SoLuong} onChange={e => setNewVatTu({ ...newVatTu, SoLuong: e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value, 10) || 1) })} />
                    <Button type="primary" block size="large" onClick={handleThemVatTu}>THÊM VẬT TƯ VÀO DATABASE MIỀN TRUNG</Button>
                  </Space>
                </div>
              </Card>
            )}

            {/* TÍNH GIÁ TRỊ KHO */}
            {currentMenu === 'value' && (
              <div>
                <Card title="Phân tích: Join Phân Tán (Local Kho + Remote Giá Vốn Ở Miền Nam)">
                  <Space>
                    <Input
                      placeholder="Mã Kho (VD: KHO_B2)"
                      value={searchMaKho}
                      onChange={(e) => setSearchMaKho(e.target.value)}
                    />
                    <Button type="primary" onClick={handleKhoValue}>Xem chi phí</Button>
                  </Space>
                </Card>
                <Table
                  dataSource={khoValue}
                  rowKey="MaVT"
                  style={{ marginTop: 20 }}
                  columns={[
                    { title: 'Mã Vật Tư', dataIndex: 'MaVT', key: 'MaVT' },
                    { title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT' },
                    { title: 'Tồn Kho (Bắc)', dataIndex: 'SoLuongTon', key: 'SoLuongTon' },
                    {
                      title: 'Đơn Giá (Remote Nam)', dataIndex: 'GiaVon', key: 'GiaVon',
                      render: (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val)
                    },
                    {
                      title: 'Tổng Giá Trị (VNĐ)', dataIndex: 'TongGiaTri', key: 'TongGiaTri',
                      render: (val) => <Text strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val)}</Text>
                    }
                  ]}
                />
              </div>
            )}

            {/* PHIẾU NHẬP (TRUNG) */}
            {currentMenu === 'phieu' && (
              <div>
                <Card title="Danh sách phiếu nhập tháng này tại Kho Miền Trung (Bắc -> Gọi Linked -> Trung)">
                  <Table
                    dataSource={phieuNhap}
                    rowKey="MaPhieu"
                    columns={[
                      { title: 'Mã Phiếu', dataIndex: 'MaPhieu', key: 'MaPhieu' },
                      { title: 'Mã Kho (MT)', dataIndex: 'MaKho', key: 'MaKho' },
                      { title: 'Người Lập', dataIndex: 'NguoiLap', key: 'NguoiLap' },
                      {
                        title: 'Ngày Lập', dataIndex: 'NgayLap', key: 'NgayLap',
                        render: (val) => new Date(val).toLocaleDateString('vi-VN')
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

            {/* TÍNH GIÁ TRỊ TỒN KHO - MIỀN TRUNG */}
            {currentMenu === 'mt-giatri-tonkho' && (
              <div>
                {/* Header thống kê */}
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  <Col span={12}>
                    <Card style={{ background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Số mã vật tư trong kho</span>} value={giaTriTonKhoResult.length} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>mã</span>} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card style={{ background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Tổng Thành Tiền (Giá Thực Tế)</span>} value={giaTriTonKhoResult.reduce((s, r) => s + (r.ThanhTien_GiaThucTe || 0), 0)} valueStyle={{ color: '#fff', fontSize: 30, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>VNĐ</span>} />
                    </Card>
                  </Col>
                </Row>

                {/* Thanh tìm kiếm */}
                <Card style={{ borderRadius: 12, marginBottom: 24, background: '#fafafa' }}>
                  <Alert message={<span style={{ fontWeight: 600 }}>💰 Tính Giá Trị Tồn Kho bằng Stored Procedure <code>usp_TinhGiaTriTonKho</code> tại Site Miền Trung</span>} description="SP tự động kết nối sang Site Miền Nam (SCM_GLOBAL) qua Linked Server để lấy cột GiaThucTe, sau đó JOIN với SoLuongTon tại Miền Trung để tính Thành Tiền." type="info" showIcon style={{ marginBottom: 20, borderRadius: 10 }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>🏗 Mã Kho (Local):</span>
                    <Input
                      placeholder="Nhập Mã Kho (VD: K016, K017...)"
                      value={giaTriMaKho}
                      onChange={(e) => setGiaTriMaKho(e.target.value.toUpperCase())}
                      onPressEnter={handleTinhGiaTri}
                      style={{ width: 300 }}
                      size="large"
                    />
                    <Button type="primary" size="large" icon={<CalculatorOutlined />} loading={loading} onClick={handleTinhGiaTri}>
                      Tính Toán Giá Trị
                    </Button>
                  </div>
                </Card>

                {/* Kết quả */}
                {giaTriTonKhoResult.length > 0 && (
                  <Card title={<span style={{ fontSize: 16, fontWeight: 600 }}>📋 Bảng Định Giá Kho: <span style={{ color: '#1890ff' }}>{giaTriMaKho}</span> — {giaTriTonKhoResult[0]?.TenKho}</span>} style={{ borderRadius: 12 }}>
                    <Table
                      dataSource={giaTriTonKhoResult}
                      rowKey="MaVT"
                      pagination={false}
                      scroll={{ x: 1000 }}
                      columns={[
                        {
                          title: 'Mã VT', dataIndex: 'MaVT', key: 'MaVT', width: 100, fixed: 'left',
                          render: (text) => <span style={{ background: '#f5f5f5', padding: '3px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13 }}>{text}</span>
                        },
                        { title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT', width: 200, fixed: 'left', render: (text) => <Text strong>{text}</Text> },
                        {
                          title: 'Tồn Kho (Local)', dataIndex: 'SoLuongTon', key: 'SoLuongTon', width: 120, align: 'right',
                          render: (val) => <span style={{ background: '#e6f7ff', color: '#096dd9', padding: '4px 12px', borderRadius: 20, fontWeight: 700 }}>{val.toLocaleString()}</span>
                        },
                        {
                          title: 'Giá Thực Tế (Remote)', dataIndex: 'GiaThucTe', key: 'GiaThucTe', width: 160, align: 'right',
                          render: (val) => <Text style={{ color: '#d46b08', fontWeight: 600 }}>{val.toLocaleString()} đ</Text>
                        },
                        {
                          title: 'Thành Tiền (Giá Thực Tế)', dataIndex: 'ThanhTien_GiaThucTe', key: 'ThanhTien_GiaThucTe', width: 180, align: 'right',
                          render: (val) => <Text strong style={{ color: '#389e0d', fontSize: 16 }}>{val.toLocaleString()} đ</Text>
                        }
                      ]}
                      summary={() => {
                        const totalThucTe = giaTriTonKhoResult.reduce((s, r) => s + (r.ThanhTien_GiaThucTe || 0), 0);
                        return (
                          <Table.Summary.Row style={{ background: '#fafafa' }}>
                            <Table.Summary.Cell colSpan={4} index={0}><Text strong style={{ fontSize: 15, float: 'right' }}>TỔNG CỘNG:</Text></Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right"><Text strong style={{ fontSize: 18, color: '#389e0d' }}>{totalThucTe.toLocaleString()} đ</Text></Table.Summary.Cell>
                          </Table.Summary.Row>
                        );
                      }}
                    />
                  </Card>
                )}
              </div>
            )}

            {/* THỐNG KÊ SUM TỒN KHO TOÀN QUỐC (Linked Server) */}
            {(currentMenu === 'mb-sum-tonkho' || currentMenu === 'mt-sum-tonkho') && (
              <div>
                {/* Header thống kê */}
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  {sumTonKhoResult.map((item, i) => {
                    const gradients = [
                      'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                      'linear-gradient(135deg, #fa8c16 0%, #d46b08 100%)',
                      'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)'
                    ];
                    return (
                      <Col span={8} key={item.MaKhuVuc}>
                        <Card style={{ background: gradients[i] || gradients[0], borderRadius: 12, border: 'none', minHeight: 130 }}>
                          <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>{item.MaKhuVuc}</span>} value={item.TongSoLuongTon} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>đơn vị</span>} />
                        </Card>
                      </Col>
                    );
                  })}
                  {sumTonKhoResult.length === 0 && [0, 1, 2].map(i => (
                    <Col span={8} key={i}>
                      <Card style={{ background: '#f0f0f0', borderRadius: 12, border: 'none', minHeight: 130 }}>
                        <Statistic title={<span style={{ color: '#999', fontSize: 14 }}>{['Miền Bắc', 'Miền Trung', 'Miền Nam'][i]}</span>} value="—" valueStyle={{ color: '#bfbfbf', fontSize: 36, fontWeight: 700 }} />
                      </Card>
                    </Col>
                  ))}
                </Row>

                {/* Thanh tìm kiếm */}
                <Card style={{ borderRadius: 12, marginBottom: 24, background: '#fafafa' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>🔍 Mã Vật Tư:</span>
                    <Input
                      placeholder="Nhập Mã Vật Tư (VD: VT001)"
                      value={sumMaVT}
                      onChange={(e) => setSumMaVT(e.target.value.toUpperCase())}
                      onPressEnter={() => handleSumTonKho(currentMenu === 'mb-sum-tonkho' ? 'mb' : 'mt')}
                      style={{ width: 300 }}
                      size="large"
                    />
                    <Button type="primary" size="large" icon={<SearchOutlined />} loading={loading} onClick={() => handleSumTonKho(currentMenu === 'mb-sum-tonkho' ? 'mb' : 'mt')}>
                      Thống Kê Toàn Quốc
                    </Button>

                  </div>
                </Card>

                {/* Kết quả */}
                {sumTonKhoResult.length > 0 && (
                  <Card title={<span style={{ fontSize: 16, fontWeight: 600 }}>📊 SUM(SoLuongTon) theo khu vực — Vật tư <span style={{ color: '#1890ff' }}>{sumMaVT}</span> {sumSite && <span style={{ fontSize: 13, color: '#999' }}>(Query từ {sumSite})</span>}</span>} style={{ borderRadius: 12 }}>
                    <Table
                      dataSource={sumTonKhoResult}
                      rowKey="MaKhuVuc"
                      pagination={false}
                      columns={[
                        {
                          title: 'Mã Khu Vực', dataIndex: 'MaKhuVuc', key: 'MaKhuVuc', width: 180,
                          render: (text) => {
                            const colors = { 'Miền Bắc': { bg: '#e6f7ff', color: '#096dd9', border: '#91d5ff' }, 'Miền Trung': { bg: '#fff7e6', color: '#d46b08', border: '#ffd591' }, 'Miền Nam': { bg: '#f6ffed', color: '#389e0d', border: '#b7eb8f' } };
                            const c = colors[text] || { bg: '#f0f0f0', color: '#666', border: '#d9d9d9' };
                            return <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}`, padding: '4px 16px', borderRadius: 20, fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' }}>{text}</span>;
                          }
                        },
                        {
                          title: 'Tổng Số Lượng Tồn (SUM)', dataIndex: 'TongSoLuongTon', key: 'TongSoLuongTon',
                          render: (val) => {
                            const max = Math.max(...sumTonKhoResult.map(r => r.TongSoLuongTon), 1);
                            const pct = Math.round((val / max) * 100);
                            return (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                <Text strong style={{ fontSize: 20, minWidth: 80 }}>{val.toLocaleString()}</Text>
                                <div style={{ flex: 1, background: '#f0f0f0', borderRadius: 8, height: 24, overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: val > 0 ? 'linear-gradient(90deg, #1890ff, #69c0ff)' : '#f0f0f0', borderRadius: 8, transition: 'width 0.6s ease', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8 }}>
                                    {pct > 15 && <span style={{ color: '#fff', fontSize: 11, fontWeight: 600 }}>{pct}%</span>}
                                  </div>
                                </div>
                              </div>
                            );
                          }
                        }
                      ]}
                      summary={() => {
                        const total = sumTonKhoResult.reduce((s, r) => s + (r.TongSoLuongTon || 0), 0);
                        return (
                          <Table.Summary.Row style={{ background: '#fafafa' }}>
                            <Table.Summary.Cell><Text strong style={{ fontSize: 15 }}>TỔNG TOÀN QUỐC</Text></Table.Summary.Cell>
                            <Table.Summary.Cell><Text strong style={{ fontSize: 22, color: '#1890ff' }}>{total.toLocaleString()}</Text></Table.Summary.Cell>
                          </Table.Summary.Row>
                        );
                      }}
                    />
                  </Card>
                )}
              </div>
            )}

            {/* TRA CỨU TỒN KHO (Stored Procedure usp_TraCuuTonKho) */}
            {currentMenu === 'mb-tracuu-sp' && (
              <div>
                {/* Header */}
                <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Kho có hàng</span>} value={spTonKhoResult.length} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>kho</span>} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Tổng tồn toàn quốc</span>} value={spTonKhoResult.reduce((s, r) => s + (r.SoLuongTon || 0), 0)} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>đơn vị</span>} />
                    </Card>
                  </Col>
                  <Col span={8}>
                    <Card style={{ background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)', borderRadius: 12, border: 'none', minHeight: 130 }}>
                      <Statistic title={<span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Khu vực có hàng</span>} value={[...new Set(spTonKhoResult.map(r => r.KhuVuc))].length} valueStyle={{ color: '#fff', fontSize: 36, fontWeight: 700 }} suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16 }}>/ 3 vùng</span>} />
                    </Card>
                  </Col>
                </Row>

                {/* Ô tìm kiếm */}
                <Card style={{ borderRadius: 12, marginBottom: 24, background: '#fafafa' }}>
                  <Space size="large">
                    <Input
                      placeholder="Nhập Mã Vật Tư (VD: VT001, VT010...)"
                      value={spMaVT}
                      onChange={(e) => setSpMaVT(e.target.value.toUpperCase())}
                      onPressEnter={handleTraCuuSP}
                      style={{ width: 350 }}
                      size="large"
                    />
                    <Button type="primary" size="large" icon={<SearchOutlined />} onClick={handleTraCuuSP} loading={loading}>Tra Cứu Toàn Quốc</Button>
                  </Space>
                </Card>

                {/* Kết quả */}
                {spTonKhoResult.length > 0 && (
                  <Card title={<span style={{ fontSize: 16, fontWeight: 600 }}>📋 Kết quả: Vật tư <span style={{ color: '#1890ff' }}>{spMaVT}</span> — Sắp xếp SoLuongTon giảm dần</span>} style={{ borderRadius: 12 }}>
                    <Table
                      dataSource={spTonKhoResult}
                      rowKey={(r) => r.KhuVuc + r.MaKho}
                      pagination={false}
                      columns={[
                        {
                          title: 'STT', key: 'stt', width: 60, align: 'center',
                          render: (_, __, i) => <span style={{ fontWeight: 600, color: '#999' }}>{i + 1}</span>
                        },
                        {
                          title: 'Khu Vực', dataIndex: 'KhuVuc', key: 'KhuVuc', width: 150,
                          render: (text) => {
                            const colors = { 'Miền Bắc': { bg: '#e6f7ff', color: '#096dd9', border: '#91d5ff' }, 'Miền Trung': { bg: '#fff7e6', color: '#d46b08', border: '#ffd591' }, 'Miền Nam': { bg: '#f6ffed', color: '#389e0d', border: '#b7eb8f' } };
                            const c = colors[text] || { bg: '#f0f0f0', color: '#666', border: '#d9d9d9' };
                            return <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}`, padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{text}</span>;
                          }
                        },
                        {
                          title: 'Mã Kho', dataIndex: 'MaKho', key: 'MaKho', width: 120,
                          render: (text) => <span style={{ background: '#f5f5f5', padding: '3px 10px', borderRadius: 6, fontWeight: 600, fontSize: 13 }}>{text}</span>
                        },
                        { title: 'Tên Kho', dataIndex: 'TenKho', key: 'TenKho', render: (text) => <Text strong>{text}</Text> },
                        {
                          title: 'Số Lượng Tồn', dataIndex: 'SoLuongTon', key: 'SoLuongTon', width: 160, align: 'right',
                          render: (val) => <Text strong style={{ fontSize: 18, color: val >= 100 ? '#389e0d' : val >= 50 ? '#d48806' : '#cf1322' }}>{val.toLocaleString()}</Text>
                        }
                      ]}
                    />
                  </Card>
                )}
              </div>
            )}

            {/* DEMO BẢO MẬT */}
            {currentMenu === 'security' && (
              <div>
                <Card title="Chiếu theo Yêu Cầu Đề: Giá Vốn Lưu DUY NHẤT Tại Miền Nam">
                  <Text>
                    Mô phỏng minh chứng dữ liệu Giá Vốn được Phân Mảnh Dọc (Vertical Fragmentation).
                    Máy chủ Miền Bắc hoàn toàn không chứa bảng này ở ổ cứng, muốn xuất báo cáo phải "nhờ" Linked Server kéo mạng xuyên qua Miền Nam.
                  </Text>
                  <br /><br />
                  <Button type="primary" danger icon={<SafetyCertificateOutlined />} onClick={handleDemoSecurity}>
                    Run Demo Chứng Minh Phân Mảnh Dọc
                  </Button>

                  {demoSecurityMsg && (
                    <Alert
                      message={demoSecurityMsg.type === 'success' ? 'Minh Chứng Thành Công!' : 'Có Lỗi'}
                      description={<span style={{ whiteSpace: 'pre-wrap' }}>{demoSecurityMsg.text}</span>}
                      type={demoSecurityMsg.type}
                      showIcon
                      style={{ marginTop: 20 }}
                    />
                  )}
                </Card>
              </div>
            )}

            {/* THONG KE 1 VAT TU */}
            {currentMenu === 'thongke' && (
              <div>
                <Card title="Thống Kê Tổng Số Lượng Tồn Kho SUM() Xuyên Trạm (Linked Server)">
                  <Space>
                    <Input
                      placeholder="Nhập mã Vật Tư (VD: VT001)"
                      value={thongKeMaVT}
                      onChange={(e) => setThongKeMaVT(e.target.value)}
                    />
                    <Button type="primary" icon={<BarChartOutlined />} onClick={handleThongKe}>Thống Kê Global SUM</Button>
                  </Space>
                  <Table
                    dataSource={thongKeResult}
                    rowKey="KhuVuc"
                    style={{ marginTop: 20 }}
                    columns={[
                      { title: 'Khu Vực', dataIndex: 'KhuVuc', key: 'KhuVuc' },
                      {
                        title: 'Tổng Tồn (SUM)', dataIndex: 'TongTon', key: 'TongTon',
                        render: (val) => <Text strong type="success">{val}</Text>
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

            {/* DEM PHIEU OPENQUERY */}
            {currentMenu === 'count' && (
              <div className="fade-in">
                <Card 
                  title={<span style={{ fontSize: 20, fontWeight: 700, color: '#1890ff' }}><CalculatorOutlined /> Phân Tích Lượng Giao Dịch Toàn Quốc Năm {countYear}</span>}
                  bordered={false}
                  style={{ borderRadius: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}
                >
                  <div style={{ textAlign: 'center', marginBottom: 32, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
                    <Input 
                      type="number"
                      value={countYear}
                      onChange={e => setCountYear(e.target.value)}
                      style={{ width: 150, height: 50, fontSize: 18, borderRadius: 25, textAlign: 'center' }}
                      prefix={<span style={{color: '#bfbfbf'}}>Năm:</span>}
                    />
                    <Button 
                      type="primary" 
                      icon={<CalculatorOutlined />} 
                      size="large"
                      onClick={handleCountPhieu}
                      style={{ height: 50, fontSize: 16, borderRadius: 25, padding: '0 40px', boxShadow: '0 4px 15px rgba(24,144,255,0.4)', fontWeight: 600 }}
                      loading={loading}
                    >
                      Kích Hoạt Quét Dữ Liệu
                    </Button>
                  </div>

                  {Array.isArray(tongPhieu2025) && tongPhieu2025.length > 0 && (
                    <div style={{ background: '#f8fafc', padding: 24, borderRadius: 12 }}>
                      <Row gutter={[24, 24]}>
                        <Col span={24}>
                          <Typography.Title level={4} style={{ textAlign: 'center', marginBottom: 20, color: '#334155' }}>Kết Quả Quét Theo Thời Gian Thực</Typography.Title>
                        </Col>
                        {tongPhieu2025.map((item, idx) => {
                          let color1 = '#1890ff', color2 = '#096dd9';
                          if (item.KhuVuc.includes('Bắc')) { color1 = '#10b981'; color2 = '#059669'; } // Xanh ngọc
                          else if (item.KhuVuc.includes('Nam')) { color1 = '#f43f5e'; color2 = '#e11d48'; } // Đỏ hồng
                          
                          return (
                            <Col span={8} key={idx}>
                              <Card 
                                style={{ 
                                  background: `linear-gradient(135deg, ${color1} 0%, ${color2} 100%)`, 
                                  borderRadius: 16, 
                                  border: 'none',
                                  boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                                  transition: 'transform 0.3s ease'
                                }}
                                hoverable
                              >
                                <Statistic 
                                  title={<span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 16, fontWeight: 500 }}>{item.KhuVuc}</span>} 
                                  value={item.TongPhieu} 
                                  valueStyle={{ color: '#fff', fontSize: 42, fontWeight: 700 }} 
                                  suffix={<span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, fontWeight: 400 }}>Phiếu</span>}
                                />
                              </Card>
                            </Col>
                          );
                        })}
                        
                        <Col span={24}>
                          <Card 
                            style={{ 
                              background: 'linear-gradient(90deg, #1e293b 0%, #0f172a 100%)', 
                              borderRadius: 16, 
                              border: 'none',
                              marginTop: 10,
                              textAlign: 'center',
                              boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
                            }}
                          >
                            <Statistic 
                              title={<span style={{ color: '#94a3b8', fontSize: 18, fontWeight: 600, letterSpacing: 2 }}>TỔNG GIAO DỊCH TOÀN HỆ THỐNG</span>} 
                              value={tongPhieu2025.reduce((a, b) => a + b.TongPhieu, 0)} 
                              valueStyle={{ color: '#38bdf8', fontSize: 64, fontWeight: 800, textShadow: '0 2px 10px rgba(56,189,248,0.3)' }} 
                              suffix={<span style={{ color: '#cbd5e1', fontSize: 20, marginLeft: 10 }}>Phiếu Nhập/Xuất</span>}
                            />
                          </Card>
                        </Col>
                      </Row>
                    </div>
                  )}
                </Card>
              </div>
            )}



            {/* KHO MIENT BAC PRODUCTS */}
            {currentMenu === 'mb-products' && (
              <div>
                <Card title="Tất cả Vật Tư / Sản Phẩm tại Miền Bắc"
                  extra={<Statistic title="Tổng Tồn Kho (Miền Bắc)" value={mbStock.reduce((sum, item) => sum + item.SoLuongTon, 0)} valueStyle={{ color: '#1890ff', fontSize: 16 }} />}
                >
                  <Input.Search
                    placeholder="Tìm kiếm Tên vật tư hoặc Mã vật tư..."
                    allowClear
                    size="large"
                    onChange={e => setMbSearchText(e.target.value)}
                    style={{ width: 400, marginBottom: 20 }}
                  />
                  <Table
                    dataSource={mbStock.filter(item =>
                      item.TenVT.toLowerCase().includes(mbSearchText.toLowerCase()) ||
                      item.MaVT.toLowerCase().includes(mbSearchText.toLowerCase())
                    )}
                    rowKey={(r) => r.MaVT + r.TenKho}
                    columns={[
                      { title: 'Mã Vật Tư', dataIndex: 'MaVT', key: 'MaVT' },
                      { title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT' },
                      { title: 'Kho Chứa', dataIndex: 'TenKho', key: 'TenKho' },
                      { title: 'Mã CN', dataIndex: 'MaCN', key: 'MaCN' },
                      {
                        title: 'Số Lượng Tồn', dataIndex: 'SoLuongTon', key: 'SoLuongTon', align: 'right',
                        render: (val) => <Text strong>{val}</Text>
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

            {/* KHO MIENT TRUNG PRODUCTS */}
            {currentMenu === 'mt-products' && (
              <div>
                <Card title="Tất cả Vật Tư / Sản Phẩm tại Miền Trung"
                  extra={<Statistic title="Tổng Tồn Kho (Miền Trung)" value={mtStock.reduce((sum, item) => sum + item.SoLuongTon, 0)} valueStyle={{ color: '#1890ff', fontSize: 16 }} />}
                >
                  <Input.Search
                    placeholder="Tìm kiếm Tên vật tư hoặc Mã vật tư..."
                    allowClear
                    size="large"
                    onChange={e => setMtSearchText(e.target.value)}
                    style={{ width: 400, marginBottom: 20 }}
                  />
                  <Table
                    dataSource={mtStock.filter(item =>
                      item.TenVT.toLowerCase().includes(mtSearchText.toLowerCase()) ||
                      item.MaVT.toLowerCase().includes(mtSearchText.toLowerCase())
                    )}
                    rowKey={(r) => r.MaVT + r.TenKho}
                    columns={[
                      { title: 'Mã Vật Tư', dataIndex: 'MaVT', key: 'MaVT' },
                      { title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT' },
                      { title: 'Kho Chứa', dataIndex: 'TenKho', key: 'TenKho' },
                      { title: 'Mã CN', dataIndex: 'MaCN', key: 'MaCN' },
                      {
                        title: 'Số Lượng Tồn', dataIndex: 'SoLuongTon', key: 'SoLuongTon', align: 'right',
                        render: (val) => <Text strong>{val}</Text>
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

            {/* QUẢN LÝ ĐỊNH MỨC - DEMO TRIGGER BẢO VỆ */}
            {currentMenu === 'mn-dinhmuc' && (
              <div>
                <Card title="Quản Lý Định Mức" extra={<Button type="primary" onClick={fetchDinhMuc} icon={<SettingOutlined />}>Tải Lại</Button>}>
                  <Input.Search
                    placeholder="Tìm kiếm Mã Thành Phẩm, Mã Vật Tư hoặc Tên Vật Tư..."
                    allowClear
                    size="large"
                    onChange={e => setDinhMucSearchText(e.target.value)}
                    style={{ width: 450, marginBottom: 20 }}
                  />
                  <Table
                    dataSource={dinhMucList.filter(item =>
                      (item.MaThanhPham && item.MaThanhPham.toLowerCase().includes(dinhMucSearchText.toLowerCase())) ||
                      (item.MaNguyenLieu && item.MaNguyenLieu.toLowerCase().includes(dinhMucSearchText.toLowerCase())) ||
                      (item.TenVT && item.TenVT.toLowerCase().includes(dinhMucSearchText.toLowerCase()))
                    )}
                    rowKey={r => `${r.MaThanhPham}-${r.MaNguyenLieu}`}
                    pagination={true}
                    columns={[
                      { title: 'Mã TP', dataIndex: 'MaThanhPham', key: 'MaThanhPham', render: text => <Text strong>{text}</Text> },
                      { title: 'Mã NL', dataIndex: 'MaNguyenLieu', key: 'MaNguyenLieu' },
                      { title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT' },
                      { title: 'Số Lượng Cần', dataIndex: 'SoLuongCan', key: 'SoLuongCan', render: val => <Text type="success" strong>{val}</Text> },
                      { title: 'Tỷ Lệ', dataIndex: 'TyLeHaoHut', key: 'TyLeHaoHut' },
                      {
                        title: 'Số Lệnh Đang Sản Xuất',
                        dataIndex: 'SoLenhDangChay',
                        key: 'SoLenhDangChay',
                        render: val => val > 0 ? <Text type="danger" strong>{val} lệnh</Text> : <Text type="secondary">0 lệnh</Text>
                      },
                      {
                        title: 'Thao Tác',
                        key: 'action',
                        render: (_, record) => (
                          <Button type="primary" danger={record.SoLenhDangChay > 0} icon={<SettingOutlined />} onClick={() => {
                            setCurrentDinhMuc(record);
                            setDinhMucModalVisible(true);
                          }}>
                            Sửa Số Lượng
                          </Button>
                        )
                      }
                    ]}
                  />
                </Card>

                {/* MODAL CẬP NHẬT ĐỊNH MỨC */}
                <Modal
                  title={<span><SettingOutlined /> Cập Nhật Định Mức</span>}
                  open={dinhMucModalVisible}
                  onOk={handleUpdateDinhMuc}
                  confirmLoading={loading}
                  onCancel={() => setDinhMucModalVisible(false)}
                  okText="Cập nhật"
                  cancelText="Hủy"
                >
                  {currentDinhMuc && (
                    <div style={{ marginTop: 20 }}>
                      <Alert
                        message={currentDinhMuc.SoLenhDangChay > 0 ? "Cảnh Báo: Có vật tư đang sản xuất chạy!" : "An Toàn: Không có vật tư sản xuất."}
                        type={currentDinhMuc.SoLenhDangChay > 0 ? "error" : "success"} showIcon style={{ marginBottom: 16 }}
                      />
                      <Row gutter={[16, 16]}>
                        <Col span={12}>
                          <Text strong>Mã Thành Phẩm:</Text>
                          <Input value={currentDinhMuc.MaThanhPham} disabled style={{ marginTop: 8 }} />
                        </Col>
                        <Col span={12}>
                          <Text strong>Mã Nguyên Liệu:</Text>
                          <Input value={currentDinhMuc.MaNguyenLieu} disabled style={{ marginTop: 8 }} />
                        </Col>
                        <Col span={24}>
                          <Text strong>Số Lượng Cần (Mới):</Text>
                          <Input
                            type="number"
                            value={currentDinhMuc.SoLuongCan}
                            onChange={(e) => setCurrentDinhMuc({ ...currentDinhMuc, SoLuongCan: e.target.value })}
                            style={{ marginTop: 8 }}
                          />
                        </Col>
                        <Col span={24}>
                          <Text strong>Số Lệnh Sản Xuất Đang Chạy (Toàn Quốc):</Text>
                          <Input value={currentDinhMuc.SoLenhDangChay + " lệnh"} disabled style={{ marginTop: 8 }} />
                        </Col>
                      </Row>
                    </div>
                  )}
                </Modal>
              </div>
            )}

            {/* KHO MIENT NAM PRODUCTS */}
            {currentMenu === 'mn-products' && (
              <div>
                <Card title="Tất cả Vật Tư / Sản Phẩm tại Miền Nam"
                  extra={<Statistic title="Tổng Tồn Kho (Miền Nam)" value={mnStock.reduce((sum, item) => sum + item.SoLuongTon, 0)} valueStyle={{ color: '#1890ff', fontSize: 16 }} />}
                >
                  <Input.Search
                    placeholder="Tìm kiếm Tên vật tư hoặc Mã vật tư..."
                    allowClear
                    size="large"
                    onChange={e => setMnSearchText(e.target.value)}
                    style={{ width: 400, marginBottom: 20 }}
                  />
                  <Table
                    dataSource={mnStock.filter(item =>
                      item.TenVT.toLowerCase().includes(mnSearchText.toLowerCase()) ||
                      item.MaVT.toLowerCase().includes(mnSearchText.toLowerCase())
                    )}
                    rowKey={(r) => r.MaVT + r.TenKho}
                    columns={[
                      { title: 'Mã Vật Tư', dataIndex: 'MaVT', key: 'MaVT' },
                      { title: 'Tên Vật Tư', dataIndex: 'TenVT', key: 'TenVT' },
                      { title: 'Kho Chứa', dataIndex: 'TenKho', key: 'TenKho' },
                      { title: 'Mã CN', dataIndex: 'MaCN', key: 'MaCN' },
                      {
                        title: 'Số Lượng Tồn', dataIndex: 'SoLuongTon', key: 'SoLuongTon', align: 'right',
                        render: (val) => <Text strong>{val}</Text>
                      }
                    ]}
                  />
                </Card>
              </div>
            )}

          </Spin>
        </Content>
      </Layout>
    </Layout>
  );
};

export default App;
