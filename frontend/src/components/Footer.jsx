import React from 'react';
import { Phone, Mail, MapPin, ShieldCheck, HelpCircle } from 'lucide-react';

const VietnamFlag = () => (
  <svg viewBox="0 0 30 20" className="w-5 h-3.5 rounded-sm inline-block shadow-sm mr-2 align-middle">
    <rect width="30" height="20" fill="#da251d" />
    <polygon points="15,4 16.2,8.5 20.8,8.5 17.1,11.2 18.5,15.8 15,13 11.5,15.8 12.9,11.2 9.2,8.5 13.8,8.5" fill="#ffff00" />
  </svg>
);

export default function Footer() {
  return (
    <footer id="ve-chung-toi" className="bg-slate-100 border-t border-slate-200 text-slate-600 text-xs mt-auto">
      {/* Upper links section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          
          {/* Column 1: Hỗ trợ */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">Hỗ trợ</h4>
            <ul className="space-y-2 text-slate-550">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Quản lý các chuyến đi của bạn</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Dịch vụ khách hàng</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Trung tâm thông tin bảo mật</a></li>
            </ul>
          </div>

          {/* Column 2: Khám phá thêm */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">Khám phá thêm</h4>
            <ul className="space-y-2 text-slate-550">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Chương trình thành viên Genius</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Ưu đãi theo mùa và dịp lễ</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Bài viết về du lịch</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">VibeFlight dành cho Doanh Nghiệp</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Traveller Review Awards</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Cho thuê xe hơi</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Tìm chuyến bay</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Đặt nhà hàng</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">VibeFlight dành cho Đại Lý Du Lịch</a></li>
            </ul>
          </div>

          {/* Column 3: Điều khoản và cài đặt */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">Điều khoản và cài đặt</h4>
            <ul className="space-y-2 text-slate-550">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Chính sách Bảo mật</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Điều khoản dịch vụ</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Chính sách về Khả năng tiếp cận</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Chính sách chống Nô lệ Hiện đại</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Chính sách về Quyền con người</a></li>
            </ul>
          </div>

          {/* Column 4: Dành cho đối tác */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">Dành cho đối tác</h4>
            <ul className="space-y-2 text-slate-550">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Đăng nhập vào trang Extranet</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Trợ giúp đối tác</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Đăng chỗ nghỉ của Quý vị</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Trở thành đối tác phân phối</a></li>
            </ul>
          </div>

          {/* Column 5: Về chúng tôi */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">Về chúng tôi</h4>
            <ul className="space-y-2 text-slate-550">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Về VibeFlight.com</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Chúng tôi hoạt động như thế nào</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Du lịch bền vững</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Truyền thông</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Cơ hội việc làm</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Quan hệ cổ đông</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Liên hệ công ty</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Hướng dẫn và báo cáo nội dung</a></li>
            </ul>
          </div>

        </div>

        {/* Flag bar */}
        <div className="border-t border-slate-200 mt-10 pt-6 flex items-center">
          <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 inline-flex items-center shadow-sm">
            <VietnamFlag />
            <span className="font-semibold text-xs">Tiếng Việt</span>
          </div>
        </div>
      </div>

      {/* Official contact details section */}
      <div className="bg-slate-200/40 border-t border-slate-200/80 py-8 text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            
            {/* Left: Contact Info */}
            <div className="space-y-2.5">
              <h5 className="font-extrabold text-slate-700 text-sm">HỆ THỐNG ĐẶT VÉ MÁY BAY & KHÁCH SẠN TRỰC TUYẾN VIBEFLIGHT</h5>
              <div className="space-y-1.5 text-xs text-slate-605">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-650 shrink-0" />
                  <span>Trụ sở: Tòa nhà VibeFlight, 144 Xuân Thủy, Cầu Giấy, Hà Nội</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-blue-650 shrink-0" />
                  <span>Hotline: <strong className="text-slate-800">1900 6868</strong> (Hỗ trợ 24/7)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-650 shrink-0" />
                  <span>Email: <a href="mailto:support@vibeflight.com" className="text-blue-600 hover:underline">support@vibeflight.com</a></span>
                </div>
              </div>
            </div>

            {/* Right: Business License & Trust Marks */}
            <div className="space-y-2 text-left md:text-right max-w-md">
              <div className="flex items-center md:justify-end gap-2 text-blue-600 text-xs font-bold">
                <ShieldCheck className="h-4 w-4" />
                <span>Hệ thống bảo mật giao dịch SSL 256-bit</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                © 2026 VibeFlight. Bảo lưu mọi quyền. Giấy phép kinh doanh dịch vụ lữ hành quốc tế số 01-1234/2026/TCDL-GPKLH cấp bởi Tổng cục Du lịch Việt Nam.
              </p>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}
