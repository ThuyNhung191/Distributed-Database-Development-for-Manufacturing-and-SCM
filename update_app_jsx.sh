#!/bin/bash
sed -i '' "s/MaPhieu: '', MaKho: '', MaVT: '', SoLuong: 1, DienGiai: ''/LoaiPhieu: 'Nhập', MaPhieu: '', MaKho: '', MaVT: '', SoLuong: 1, DienGiai: ''/g" /Users/macos/Documents/PhanTan/SCM_WebApp/frontend/src/App.jsx
sed -i '' "s/setImportData({ MaPhieu: '', MaKho: '', MaVT: '', SoLuong: 1, DienGiai: '' });/setImportData({ LoaiPhieu: 'Nhập', MaPhieu: '', MaKho: '', MaVT: '', SoLuong: 1, DienGiai: '' });/g" /Users/macos/Documents/PhanTan/SCM_WebApp/frontend/src/App.jsx
sed -i '' "s/label: 'Lập Phiếu Nhập Kho'/label: 'Lập Phiếu Nhập\/Xuất Kho'/g" /Users/macos/Documents/PhanTan/SCM_WebApp/frontend/src/App.jsx
