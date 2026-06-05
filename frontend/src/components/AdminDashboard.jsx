import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { CreditCard, DollarSign, ListOrdered, Clock, RefreshCw, Search, AlertCircle, Plane, CheckCircle2, Lock, User, LogIn, Armchair, Ticket, LogOut, Users, Luggage, X, Globe, Calendar, Shield } from 'lucide-react';

export default function AdminDashboard({ isLoggedIn, onLoginSuccess, onLogout }) {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBookingForModal, setSelectedBookingForModal] = useState(null);

  // Dashboard active tab
  const [dashboardTab, setDashboardTab] = useState('flights'); // 'flights' | 'hotels'
  const [hotelBookings, setHotelBookings] = useState([]);
  const [filteredHotelBookings, setFilteredHotelBookings] = useState([]);
  
  // Login states
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, PENDING, PAID
  const [searchTerm, setSearchTerm] = useState('');

  // Airport states
  const [airports, setAirports] = useState([]);
  const [filteredAirports, setFilteredAirports] = useState([]);
  const [showAirportModal, setShowAirportModal] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState(null);
  const [airportCodeInput, setAirportCodeInput] = useState('');
  const [airportNameInput, setAirportNameInput] = useState('');
  const [airportCityInput, setAirportCityInput] = useState('');
  const [airportError, setAirportError] = useState('');
  const [airportSaving, setAirportSaving] = useState(false);

  // Flight states
  const [flightsList, setFlightsList] = useState([]);
  const [filteredFlightsList, setFilteredFlightsList] = useState([]);
  const [showFlightModal, setShowFlightModal] = useState(false);
  const [selectedFlightForEdit, setSelectedFlightForEdit] = useState(null);
  const [flightNumInput, setFlightNumInput] = useState('');
  const [airlineInput, setAirlineInput] = useState('');
  const [depAirportInput, setDepAirportInput] = useState('');
  const [arrAirportInput, setArrAirportInput] = useState('');
  const [depTimeInput, setDepTimeInput] = useState('');
  const [arrTimeInput, setArrTimeInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [totalSeatsInput, setTotalSeatsInput] = useState('');
  const [flightError, setFlightError] = useState('');
  const [flightSaving, setFlightSaving] = useState(false);

  // Coupon states
  const [couponsList, setCouponsList] = useState([]);
  const [filteredCouponsList, setFilteredCouponsList] = useState([]);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [selectedCouponForEdit, setSelectedCouponForEdit] = useState(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponDescInput, setCouponDescInput] = useState('');
  const [couponDiscountInput, setCouponDiscountInput] = useState(10);
  const [couponCategoryInput, setCouponCategoryInput] = useState('ALL');
  const [couponQtyInput, setCouponQtyInput] = useState(100);
  const [couponActiveInput, setCouponActiveInput] = useState(true);
  const [couponError, setCouponError] = useState('');
  const [couponSaving, setCouponSaving] = useState(false);
  const [couponExpiryInput, setCouponExpiryInput] = useState('');

  const formatExpiryDate = (dateStr) => {
    if (!dateStr) return 'Vô hạn';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const isExpired = (expiryDateStr) => {
    if (!expiryDateStr) return false;
    const today = new Date();
    today.setHours(0,0,0,0);
    const exp = new Date(expiryDateStr);
    exp.setHours(0,0,0,0);
    return exp < today;
  };

  // Stats
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalBookings: 0,
    pendingCount: 0,
    paidCount: 0
  });

  const fetchAllData = () => {
    if (!isLoggedIn) return;
    setLoading(true);
    setError('');
    Promise.all([
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/bookings`),
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings/admin`),
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/airports`),
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/flights`),
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/admin`)
    ]).then(([bookingsRes, hotelBookingsRes, airportsRes, flightsRes, couponsRes]) => {
      setBookings(bookingsRes.data);
      setHotelBookings(hotelBookingsRes.data);
      setAirports(airportsRes.data);
      setFlightsList(flightsRes.data);
      setCouponsList(couponsRes.data || []);
      setLoading(false);
    }).catch(err => {
      console.error("Lỗi tải dữ liệu quản trị:", err);
      setError("Không thể tải danh sách dữ liệu quản trị. Vui lòng kiểm tra kết nối Backend.");
      setLoading(false);
    });
  };

  // Handle Airport Filtering
  useEffect(() => {
    let result = airports;
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(a =>
        a.code.toLowerCase().includes(term) ||
        a.name.toLowerCase().includes(term) ||
        a.city.toLowerCase().includes(term)
      );
    }
    setFilteredAirports(result);
  }, [airports, searchTerm, dashboardTab]);

  // Handle Flight Filtering
  useEffect(() => {
    let result = flightsList;
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(f =>
        f.flightNumber.toLowerCase().includes(term) ||
        f.airline.toLowerCase().includes(term) ||
        f.departureAirport.code.toLowerCase().includes(term) ||
        f.departureAirport.city.toLowerCase().includes(term) ||
        f.arrivalAirport.code.toLowerCase().includes(term) ||
        f.arrivalAirport.city.toLowerCase().includes(term)
      );
    }
    setFilteredFlightsList(result);
  }, [flightsList, searchTerm, dashboardTab]);

  // Handle Coupon Filtering
  useEffect(() => {
    let result = couponsList;
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(c =>
        c.code.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term) ||
        c.category.toLowerCase().includes(term)
      );
    }
    setFilteredCouponsList(result);
  }, [couponsList, searchTerm, dashboardTab]);

  // Coupon CRUD functions
  const handleOpenCouponModal = (coupon = null) => {
    setSelectedCouponForEdit(coupon);
    if (coupon) {
      setCouponCodeInput(coupon.code);
      setCouponDescInput(coupon.description);
      setCouponDiscountInput(coupon.discountPercent);
      setCouponCategoryInput(coupon.category);
      setCouponQtyInput(coupon.quantity);
      setCouponActiveInput(coupon.isActive);
      setCouponExpiryInput(coupon.expiryDate || '');
    } else {
      setCouponCodeInput('');
      setCouponDescInput('');
      setCouponDiscountInput(10);
      setCouponCategoryInput('ALL');
      setCouponQtyInput(100);
      setCouponActiveInput(true);
      setCouponExpiryInput('');
    }
    setCouponError('');
    setShowCouponModal(true);
  };

  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    if (!couponCodeInput.trim() || !couponDescInput.trim() || couponDiscountInput === undefined || couponQtyInput === undefined) {
      setCouponError("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (couponDiscountInput <= 0 || couponDiscountInput > 100) {
      setCouponError("Phần trăm chiết khấu phải nằm trong khoảng từ 1% đến 100%.");
      return;
    }
    if (couponQtyInput < 0) {
      setCouponError("Số lượng không thể là số âm.");
      return;
    }
    setCouponSaving(true);
    setCouponError('');
    
    const payload = {
      code: couponCodeInput.trim().toUpperCase(),
      description: couponDescInput.trim(),
      discountPercent: parseInt(couponDiscountInput),
      category: couponCategoryInput,
      quantity: parseInt(couponQtyInput),
      isActive: couponActiveInput,
      expiryDate: couponExpiryInput ? couponExpiryInput : null
    };

    try {
      if (selectedCouponForEdit) {
        // Update existing coupon
        const res = await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/admin/${selectedCouponForEdit.id}`, payload);
        setCouponsList(prev => prev.map(c => c.id === selectedCouponForEdit.id ? res.data : c));
      } else {
        // Create new coupon
        const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/admin`, payload);
        setCouponsList(prev => [res.data, ...prev]);
      }
      setShowCouponModal(false);
    } catch (err) {
      setCouponError(err.response?.data?.error || "Đã xảy ra lỗi khi lưu mã giảm giá.");
    } finally {
      setCouponSaving(false);
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa mã giảm giá này không?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/admin/${id}`);
      setCouponsList(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || "Không thể xóa mã giảm giá.");
    }
  };

  // Airport CRUD functions
  const handleOpenAirportModal = (airport = null) => {
    setSelectedAirport(airport);
    if (airport) {
      setAirportCodeInput(airport.code);
      setAirportNameInput(airport.name);
      setAirportCityInput(airport.city);
    } else {
      setAirportCodeInput('');
      setAirportNameInput('');
      setAirportCityInput('');
    }
    setAirportError('');
    setShowAirportModal(true);
  };

  const handleSaveAirport = async (e) => {
    e.preventDefault();
    if (!airportCodeInput.trim() || !airportNameInput.trim() || !airportCityInput.trim()) {
      setAirportError("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (airportCodeInput.trim().length !== 3) {
      setAirportError("Mã sân bay phải có đúng 3 ký tự.");
      return;
    }
    setAirportSaving(true);
    setAirportError('');
    try {
      const payload = {
        code: airportCodeInput.trim().toUpperCase(),
        name: airportNameInput.trim(),
        city: airportCityInput.trim()
      };
      if (selectedAirport) {
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/admin/airports/${selectedAirport.id}`, payload);
      } else {
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/admin/airports`, payload);
      }
      setShowAirportModal(false);
      fetchAllData();
    } catch (err) {
      console.error(err);
      setAirportError(err.response?.data?.error || "Đã xảy ra lỗi khi lưu thông tin sân bay.");
    } finally {
      setAirportSaving(false);
    }
  };

  const handleDeleteAirport = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa sân bay này?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/admin/airports/${id}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Không thể xóa sân bay. Sân bay có thể đang được sử dụng trong các chuyến bay.");
    }
  };

  // Flight CRUD functions
  const handleOpenFlightModal = (flight = null) => {
    setSelectedFlightForEdit(flight);
    if (flight) {
      setFlightNumInput(flight.flightNumber);
      setAirlineInput(flight.airline);
      setDepAirportInput(flight.departureAirport.id);
      setArrAirportInput(flight.arrivalAirport.id);
      
      // Parse ISO LocalDateTime format (yyyy-MM-ddTHH:mm:ss) into HTML5 format (yyyy-MM-ddTHH:mm)
      const depDate = flight.departureTime ? flight.departureTime.substring(0, 16) : '';
      const arrDate = flight.arrivalTime ? flight.arrivalTime.substring(0, 16) : '';
      setDepTimeInput(depDate);
      setArrTimeInput(arrDate);
      
      setPriceInput(flight.price);
      setTotalSeatsInput(flight.totalSeats);
    } else {
      setFlightNumInput('');
      setAirlineInput('');
      setDepAirportInput('');
      setArrAirportInput('');
      setDepTimeInput('');
      setArrTimeInput('');
      setPriceInput('');
      setTotalSeatsInput('');
    }
    setFlightError('');
    setShowFlightModal(true);
  };

  const handleSaveFlight = async (e) => {
    e.preventDefault();
    if (!flightNumInput.trim() || !airlineInput.trim() || !depAirportInput || !arrAirportInput || !depTimeInput || !arrTimeInput || !priceInput || !totalSeatsInput) {
      setFlightError("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (parseInt(depAirportInput) === parseInt(arrAirportInput)) {
      setFlightError("Sân bay đi và sân bay đến không được trùng nhau.");
      return;
    }
    setFlightSaving(true);
    setFlightError('');
    try {
      const payload = {
        flightNumber: flightNumInput.trim().toUpperCase(),
        airline: airlineInput.trim(),
        departureAirportId: parseInt(depAirportInput),
        arrivalAirportId: parseInt(arrAirportInput),
        departureTime: depTimeInput,
        arrivalTime: arrTimeInput,
        price: parseFloat(priceInput),
        totalSeats: parseInt(totalSeatsInput)
      };
      if (selectedFlightForEdit) {
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/admin/flights/${selectedFlightForEdit.id}`, payload);
      } else {
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/admin/flights`, payload);
      }
      setShowFlightModal(false);
      fetchAllData();
    } catch (err) {
      console.error(err);
      setFlightError(err.response?.data?.error || "Đã xảy ra lỗi khi lưu chuyến bay.");
    } finally {
      setFlightSaving(false);
    }
  };

  const handleDeleteFlight = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa chuyến bay này?")) return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/admin/flights/${id}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Không thể xóa chuyến bay. Có thể chuyến bay đã có khách hàng đặt chỗ.");
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/admin/bookings/${bookingId}/status`, {
        status: newStatus
      });
      fetchAllData();
      if (selectedBookingForModal && selectedBookingForModal.id === bookingId) {
        setSelectedBookingForModal(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái đặt chỗ:", err);
      alert(err.response?.data?.error || "Không thể cập nhật trạng thái đặt chỗ.");
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchAllData();
    }
  }, [isLoggedIn]);

  // Handle filtering
  useEffect(() => {
    if (dashboardTab === 'flights') {
      let result = bookings;
      if (statusFilter !== 'ALL') {
        result = result.filter(b => b.status === statusFilter);
      }
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        result = result.filter(b => 
          b.bookingCode.toLowerCase().includes(term) ||
          b.customerName.toLowerCase().includes(term) ||
          b.customerEmail.toLowerCase().includes(term) ||
          b.customerPhone.includes(term) ||
          b.flight.flightNumber.toLowerCase().includes(term) ||
          b.flight.airline.toLowerCase().includes(term) ||
          (b.seatNumber && b.seatNumber.toLowerCase().includes(term)) ||
          (b.ticketType && b.ticketType.toLowerCase().includes(term))
        );
      }
      setFilteredBookings(result);
    } else if (dashboardTab === 'hotels') {
      let result = hotelBookings;
      if (statusFilter !== 'ALL') {
        result = result.filter(b => b.status === statusFilter);
      }
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        result = result.filter(b => 
          b.bookingCode.toLowerCase().includes(term) ||
          b.customerName.toLowerCase().includes(term) ||
          b.customerEmail.toLowerCase().includes(term) ||
          b.customerPhone.includes(term) ||
          b.hotel.name.toLowerCase().includes(term) ||
          b.hotel.city.toLowerCase().includes(term) ||
          (b.roomType && b.roomType.toLowerCase().includes(term))
        );
      }
      setFilteredHotelBookings(result);
    }
  }, [bookings, hotelBookings, statusFilter, searchTerm, dashboardTab]);

  // Handle stats calculation dynamically based on selected tab
  useEffect(() => {
    const activeData = dashboardTab === 'flights' ? bookings : (dashboardTab === 'hotels' ? hotelBookings : []);
    let revenue = 0;
    let pending = 0;
    let paid = 0;

    activeData.forEach(b => {
      if (b.status === 'PAID') {
        revenue += b.totalPrice;
        paid++;
      } else {
        pending++;
      }
    });

    setStats({
      totalRevenue: revenue,
      totalBookings: activeData.length,
      pendingCount: pending,
      paidCount: paid
    });
  }, [bookings, hotelBookings, dashboardTab]);

  const handlePay = async (bookingId) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${bookingId}/pay`);
      fetchAllData();
    } catch (err) {
      console.error("Lỗi thanh toán vé máy bay:", err);
      alert("Lỗi khi cập nhật thanh toán vé máy bay.");
    }
  };

  const handlePayHotel = async (bookingId) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings/${bookingId}/pay`);
      fetchAllData();
    } catch (err) {
      console.error("Lỗi thanh toán đặt phòng khách sạn:", err);
      alert("Lỗi khi cập nhật thanh toán đặt phòng khách sạn.");
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput.trim()) {
      setLoginError('Vui lòng nhập đầy đủ tài khoản và mật khẩu.');
      return;
    }

    setLoggingIn(true);
    setLoginError('');

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/admin/login`, {
        username: usernameInput,
        password: passwordInput
      });

      if (response.data.success) {
        onLoginSuccess();
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Sai tên đăng nhập hoặc mật khẩu. Vui lòng kiểm tra lại.';
      setLoginError(errMsg);
    } finally {
      setLoggingIn(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPassengerName = (lastName, firstName) => {
    if (!lastName) return firstName || '';
    if (!firstName) return lastName || '';
    
    const ln = lastName.trim().toUpperCase();
    const fn = firstName.trim().toUpperCase();
    
    if (ln === fn) {
      return ln;
    }
    
    if (ln.includes(fn)) {
      return ln;
    }
    if (fn.includes(ln)) {
      return fn;
    }
    
    return `${ln} ${fn}`;
  };

  // RENDER LOGIN FORM
  if (!isLoggedIn) {
    return (
      <div className="w-full max-w-md mx-auto py-12 sm:py-24">
        {/* Back Link */}
        <div className="mb-6 text-left">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 transition-colors"
          >
            &larr; Quay lại trang chủ khách hàng
          </button>
        </div>

        <div className="glass-panel rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          {/* Accent light decoration */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full pointer-events-none"></div>
          
          <div className="text-center mb-8">
            <div className="inline-flex bg-indigo-50 p-3.5 rounded-2xl text-indigo-600 border border-indigo-100 mb-3 shadow-lg">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-black text-slate-800">Đăng Nhập Admin</h2>
            <p className="text-sm text-slate-500 mt-1.5">Vui lòng đăng nhập để truy cập trang quản trị</p>
          </div>

          {loginError && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-650 text-sm flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tên đăng nhập</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="admin"
                  className="glass-input w-full pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mật khẩu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="glass-input w-full pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/20 hover:shadow-blue-500/35 flex items-center justify-center gap-2 transform active:scale-98"
            >
              {loggingIn ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Xác nhận đăng nhập</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // RENDER ADMIN DASHBOARD
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      
      {/* Admin Navigation Header Bar */}
      <div className="flex items-center justify-between pb-5 border-b border-slate-200">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setDashboardTab('flights')}>
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-500/20">
            <Plane className="h-5 w-5 transform rotate-45" />
          </div>
          <span className="font-extrabold text-lg bg-gradient-to-r from-slate-800 via-indigo-900 to-blue-900 bg-clip-text text-transparent">
            VibeFlight Admin
          </span>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 text-xs font-bold text-red-650 bg-red-55 border border-red-100 px-4 py-2 rounded-xl transition-colors hover:bg-red-100/60 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Dashboard Title & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-900 bg-clip-text text-transparent">
            Bảng Quản Trị Hệ Thống
          </h1>
          <p className="text-slate-550 text-xs mt-1 font-semibold">Theo dõi hoạt động giao dịch đặt vé & quản lý doanh thu</p>
        </div>
        <button
          onClick={fetchAllData}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-850 rounded-xl transition-all duration-200 border border-slate-200 font-semibold text-xs disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Tải lại dữ liệu
        </button>
      </div>

      {/* Service Selection Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => { setDashboardTab('flights'); setStatusFilter('ALL'); setSearchTerm(''); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-250 cursor-pointer shrink-0 ${
            dashboardTab === 'flights'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-slate-50'
          }`}
        >
          <Ticket className="h-4 w-4" />
          <span>Đặt Vé Máy Bay</span>
        </button>
        <button
          onClick={() => { setDashboardTab('hotels'); setStatusFilter('ALL'); setSearchTerm(''); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-250 cursor-pointer shrink-0 ${
            dashboardTab === 'hotels'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Đặt Phòng Khách Sạn</span>
        </button>
        <button
          onClick={() => { setDashboardTab('airports'); setSearchTerm(''); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-250 cursor-pointer shrink-0 ${
            dashboardTab === 'airports'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-slate-50'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span>Quản Lý Sân Bay</span>
        </button>
        <button
          onClick={() => { setDashboardTab('flights_catalog'); setSearchTerm(''); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-250 cursor-pointer shrink-0 ${
            dashboardTab === 'flights_catalog'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-slate-50'
          }`}
        >
          <Plane className="h-4 w-4 transform rotate-45" />
          <span>Quản Lý Chuyến Bay</span>
        </button>
        <button
          onClick={() => { setDashboardTab('coupons'); setSearchTerm(''); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-250 cursor-pointer shrink-0 ${
            dashboardTab === 'coupons'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-white text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-slate-50'
          }`}
        >
          <Ticket className="h-4 w-4 transform -rotate-45" />
          <span>Quản Lý Mã Giảm Giá</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Section */}
      {(dashboardTab === 'flights' || dashboardTab === 'hotels') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-300">
          {/* Stat Revenue */}
          <div className="glass-panel rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Doanh thu tổng</span>
                <span className="text-2xl font-black text-emerald-600 mt-2 block">{formatPrice(stats.totalRevenue)}</span>
              </div>
              <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl border border-emerald-200">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
            <div className="text-[10px] text-slate-500 mt-3 font-semibold">{dashboardTab === 'flights' ? 'Doanh thu từ vé trạng thái PAID' : 'Doanh thu từ đặt phòng trạng thái PAID'}</div>
          </div>

          {/* Stat Total Bookings */}
          <div className="glass-panel rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Tổng số lượt đặt</span>
                <span className="text-2xl font-black text-slate-800 mt-2 block">{stats.totalBookings} đơn đặt</span>
              </div>
              <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl border border-blue-200">
                <ListOrdered className="h-5 w-5" />
              </div>
            </div>
            <div className="text-[10px] text-slate-500 mt-3 font-semibold">{dashboardTab === 'flights' ? 'Tất cả đơn vé bay trên hệ thống' : 'Tất cả đơn đặt phòng trên hệ thống'}</div>
          </div>

          {/* Stat Paid Count */}
          <div className="glass-panel rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Đã thanh toán</span>
                <span className="text-2xl font-black text-blue-600 mt-2 block">{stats.paidCount} đơn</span>
              </div>
              <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl border border-blue-200">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <div className="text-[10px] text-blue-650 font-semibold mt-3">Giao dịch thanh toán thành công</div>
          </div>

          {/* Stat Pending Count */}
          <div className="glass-panel rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Chờ thanh toán</span>
                <span className="text-2xl font-black text-amber-600 mt-2 block">{stats.pendingCount} đơn</span>
              </div>
              <div className="bg-amber-50 text-amber-600 p-2.5 rounded-xl border border-amber-200">
                <Clock className="h-5 w-5" />
              </div>
            </div>
            <div className="text-[10px] text-amber-650 font-semibold mt-3">Đang đợi khách hàng thanh toán</div>
          </div>
        </div>
      )}

      {/* Filter and Table container */}
      <div className="glass-panel rounded-3xl shadow-xl overflow-hidden bg-white border border-slate-200">
        {/* Filter controls */}
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative w-full md:max-w-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder={
                dashboardTab === 'flights'
                  ? "Tìm tên, email, ghế, loại vé..."
                  : dashboardTab === 'hotels'
                  ? "Tìm tên, email, khách sạn, loại phòng..."
                  : dashboardTab === 'airports'
                  ? "Tìm mã, tên, thành phố..."
                  : dashboardTab === 'coupons'
                  ? "Tìm mã, mô tả, danh mục..."
                  : "Tìm hãng, số hiệu, thành phố, mã..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input w-full pl-9 pr-4 py-2 text-sm focus:ring-1"
            />
          </div>

          {(dashboardTab === 'flights' || dashboardTab === 'hotels') && (
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              {['ALL', 'PENDING', 'PAID'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`text-xs font-bold uppercase tracking-wider px-3.5 py-2.5 rounded-xl transition-all duration-200 shrink-0 ${
                    statusFilter === status
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  {status === 'ALL' ? 'Tất cả' : status === 'PENDING' ? 'Chờ thanh toán' : 'Đã thanh toán'}
                </button>
              ))}
            </div>
          )}

          {dashboardTab === 'airports' && (
            <button
              onClick={() => handleOpenAirportModal()}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-md text-xs cursor-pointer"
            >
              + Thêm sân bay
            </button>
          )}

          {dashboardTab === 'flights_catalog' && (
            <button
              onClick={() => handleOpenFlightModal()}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-md text-xs cursor-pointer"
            >
              + Thêm chuyến bay
            </button>
          )}

          {dashboardTab === 'coupons' && (
            <button
              onClick={() => handleOpenCouponModal()}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl transition-all duration-200 shadow-md text-xs cursor-pointer"
            >
              + Thêm mã giảm giá
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center bg-white">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            <p className="text-slate-500 text-sm mt-3 font-semibold">Đang truy xuất giao dịch...</p>
          </div>
        ) : dashboardTab === 'flights' ? (
          filteredBookings.length === 0 ? (
            <div className="py-20 text-center text-slate-500 bg-white">
              <AlertCircle className="h-8 w-8 mx-auto text-slate-400 mb-3" />
              <p className="font-semibold text-sm">Không tìm thấy đơn đặt vé nào phù hợp</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white animate-in fade-in duration-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                    <th className="p-4 sm:p-5">Mã Đặt Chỗ</th>
                    <th className="p-4 sm:p-5">Người Đặt</th>
                    <th className="p-4 sm:p-5">Hành Khách</th>
                    <th className="p-4 sm:p-5">Chuyến Bay / Hãng</th>
                    <th className="p-4 sm:p-5">Hạng vé & Ghế</th>
                    <th className="p-4 sm:p-5">Khởi Hành</th>
                    <th className="p-4 sm:p-5">Tổng Giá</th>
                    <th className="p-4 sm:p-5 text-center">Trạng Thái</th>
                    <th className="p-4 sm:p-5 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">
                        <span className="bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                          {b.bookingCode}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="font-bold text-slate-800 leading-normal">{b.customerName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{b.customerPhone}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{b.customerEmail}</div>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="flex flex-col gap-1 items-start">
                          {b.adultsCount !== undefined && b.adultsCount !== null && (
                            <span className="text-xs font-semibold text-slate-600">
                              {b.adultsCount} NL {b.childrenCount > 0 ? `+ ${b.childrenCount} TE` : ''}
                            </span>
                          )}
                          <button
                            onClick={() => setSelectedBookingForModal(b)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 transition-all cursor-pointer"
                          >
                            <Users className="h-3 w-3" />
                            Chi tiết
                          </button>
                        </div>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="font-semibold text-slate-800 flex items-center gap-1">
                          <span>{b.flight.flightNumber}</span>
                          <span className="text-[10px] text-slate-500 font-normal">({b.flight.airline})</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-bold">
                          <span>{b.flight.departureAirport.code}</span>
                          <Plane className="h-3 w-3 transform rotate-90 text-blue-500" />
                          <span>{b.flight.arrivalAirport.code}</span>
                        </div>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="flex flex-col gap-1 items-start">
                          {b.ticketType ? (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                              b.ticketType === 'SKYBOSS' 
                                ? 'bg-amber-55 text-amber-700 border-amber-200'
                                : b.ticketType === 'DELUXE'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                              <Ticket className="h-3 w-3" />
                              {b.ticketType}
                            </span>
                          ) : (
                            <span className="text-slate-500 text-xs italic">Không rõ hạng vé</span>
                          )}
                          {b.seatNumber ? (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-600 font-bold bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              <Armchair className="h-3.5 w-3.5 text-blue-500" />
                              Ghế: {b.seatNumber}
                            </span>
                          ) : (
                            <span className="text-slate-500 text-xs italic">Không chọn ghế</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 sm:p-5 text-xs text-slate-600">
                        {formatDate(b.flight.departureTime)}
                      </td>
                      <td className="p-4 sm:p-5 font-bold text-slate-800">
                        {formatPrice(b.totalPrice)}
                      </td>
                      <td className="p-4 sm:p-5 text-center">
                        {b.status === 'PAID' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            Đã thanh toán
                          </span>
                        ) : b.status === 'PENDING' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                            <Clock className="h-3 w-3" />
                            Chờ thanh toán
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
                            <X className="h-3 w-3" />
                            Hủy vé
                          </span>
                        )}
                      </td>
                      <td className="p-4 sm:p-5 text-right">
                        <select
                          value={b.status}
                          onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value)}
                          className="bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-xs font-bold px-2 py-1.5 text-slate-700 cursor-pointer outline-none transition-all"
                        >
                          <option value="PENDING">Chờ thanh toán</option>
                          <option value="PAID">Đã thanh toán</option>
                          <option value="CANCELLED">Hủy vé</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : dashboardTab === 'hotels' ? (
          filteredHotelBookings.length === 0 ? (
            <div className="py-20 text-center text-slate-500 bg-white">
              <AlertCircle className="h-8 w-8 mx-auto text-slate-400 mb-3" />
              <p className="font-semibold text-sm">Không tìm thấy đơn đặt phòng nào phù hợp</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white animate-in fade-in duration-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                    <th className="p-4 sm:p-5">Mã Đơn</th>
                    <th className="p-4 sm:p-5">Người Đặt</th>
                    <th className="p-4 sm:p-5">Khách Sạn / Thành Phố</th>
                    <th className="p-4 sm:p-5">Hạng Phòng & Số Lượng</th>
                    <th className="p-4 sm:p-5">Thời Gian Lưu Trú</th>
                    <th className="p-4 sm:p-5">Tổng Giá</th>
                    <th className="p-4 sm:p-5 text-center">Trạng Thái</th>
                    <th className="p-4 sm:p-5 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {filteredHotelBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">
                        <span className="bg-blue-50 px-2 py-1 rounded border border-blue-200">
                          {b.bookingCode}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="font-bold text-slate-800 leading-normal">{b.customerName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{b.customerPhone}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[150px]">{b.customerEmail}</div>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="font-semibold text-slate-800">{b.hotel.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{b.hotel.city}</div>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="font-semibold text-slate-700">{b.roomType}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{b.roomsCount} phòng, {b.guestsCount} khách</div>
                      </td>
                      <td className="p-4 sm:p-5 text-xs text-slate-600">
                        <div>Nhận: {new Date(b.checkInDate).toLocaleDateString('vi-VN')}</div>
                        <div className="mt-0.5">Trả: {new Date(b.checkOutDate).toLocaleDateString('vi-VN')}</div>
                      </td>
                      <td className="p-4 sm:p-5 font-bold text-slate-800">
                        {formatPrice(b.totalPrice)}
                      </td>
                      <td className="p-4 sm:p-5 text-center">
                        {b.status === 'PAID' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" />
                            Đã thanh toán
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                            <Clock className="h-3 w-3" />
                            Chờ thanh toán
                          </span>
                        )}
                      </td>
                      <td className="p-4 sm:p-5 text-right">
                        {b.status === 'PENDING' ? (
                          <button
                            onClick={() => handlePayHotel(b.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-1.5 px-3 rounded-lg transition-all duration-150 flex items-center gap-1.5 ml-auto cursor-pointer"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Thanh toán
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 font-semibold italic">Không có thao tác</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : dashboardTab === 'airports' ? (
          filteredAirports.length === 0 ? (
            <div className="py-20 text-center text-slate-500 bg-white">
              <AlertCircle className="h-8 w-8 mx-auto text-slate-400 mb-3" />
              <p className="font-semibold text-sm">Không tìm thấy sân bay nào phù hợp</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white animate-in fade-in duration-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                    <th className="p-4 sm:p-5">Mã Sân Bay</th>
                    <th className="p-4 sm:p-5">Thành Phố</th>
                    <th className="p-4 sm:p-5">Tên Sân Bay</th>
                    <th className="p-4 sm:p-5 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {filteredAirports.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">
                        <span className="bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                          {a.code}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5 font-semibold text-slate-800">{a.city}</td>
                      <td className="p-4 sm:p-5 text-slate-600">{a.name}</td>
                      <td className="p-4 sm:p-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenAirportModal(a)}
                            className="bg-slate-100 hover:bg-slate-200 text-blue-600 border border-slate-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer animate-duration-150"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => handleDeleteAirport(a.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer animate-duration-150"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : dashboardTab === 'flights_catalog' ? (
          filteredFlightsList.length === 0 ? (
            <div className="py-20 text-center text-slate-500 bg-white">
              <AlertCircle className="h-8 w-8 mx-auto text-slate-400 mb-3" />
              <p className="font-semibold text-sm">Không tìm thấy chuyến bay nào phù hợp</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white animate-in fade-in duration-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                    <th className="p-4 sm:p-5">Số Hiệu</th>
                    <th className="p-4 sm:p-5">Hãng Bay</th>
                    <th className="p-4 sm:p-5">Hành Trình</th>
                    <th className="p-4 sm:p-5">Khởi Hành</th>
                    <th className="p-4 sm:p-5">Hạ Cánh</th>
                    <th className="p-4 sm:p-5">Giá Vé Gốc</th>
                    <th className="p-4 sm:p-5">Ghế Trống / Tổng</th>
                    <th className="p-4 sm:p-5 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {filteredFlightsList.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">
                        <span className="bg-blue-50 px-2 py-1 rounded border border-blue-200">
                          {f.flightNumber}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5 font-semibold text-slate-800">{f.airline}</td>
                      <td className="p-4 sm:p-5 text-slate-600">
                        <div className="flex items-center gap-1 font-semibold">
                          <span className="font-extrabold text-slate-800">{f.departureAirport?.code}</span>
                          <span className="text-[10px] text-slate-500">({f.departureAirport?.city})</span>
                          <Plane className="h-3 w-3 transform rotate-90 text-blue-500" />
                          <span className="font-extrabold text-slate-800">{f.arrivalAirport?.code}</span>
                          <span className="text-[10px] text-slate-500">({f.arrivalAirport?.city})</span>
                        </div>
                      </td>
                      <td className="p-4 sm:p-5 text-xs text-slate-500">{formatDate(f.departureTime)}</td>
                      <td className="p-4 sm:p-5 text-xs text-slate-500">{formatDate(f.arrivalTime)}</td>
                      <td className="p-4 sm:p-5 font-bold text-emerald-600">{formatPrice(f.price)}</td>
                      <td className="p-4 sm:p-5 font-semibold text-slate-705">
                        {f.availableSeats} / {f.totalSeats}
                      </td>
                      <td className="p-4 sm:p-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenFlightModal(f)}
                            className="bg-slate-100 hover:bg-slate-200 text-blue-600 border border-slate-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer animate-duration-150"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => handleDeleteFlight(f.id)}
                            className="bg-red-50 hover:bg-red-105 text-red-600 border border-red-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer animate-duration-150"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          filteredCouponsList.length === 0 ? (
            <div className="py-20 text-center text-slate-500 bg-white animate-in fade-in duration-300">
              <AlertCircle className="h-8 w-8 mx-auto text-slate-400 mb-3" />
              <p className="font-semibold text-sm">Không tìm thấy mã giảm giá nào phù hợp</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white animate-in fade-in duration-300">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500 tracking-wider">
                    <th className="p-4 sm:p-5">Mã Giảm Giá</th>
                    <th className="p-4 sm:p-5">Mô Tả</th>
                    <th className="p-4 sm:p-5">Chiết Khấu</th>
                    <th className="p-4 sm:p-5">Áp Dụng Cho</th>
                    <th className="p-4 sm:p-5">Hạn Sử Dụng</th>
                    <th className="p-4 sm:p-5">Số Lượng</th>
                    <th className="p-4 sm:p-5 text-center">Trạng Thái</th>
                    <th className="p-4 sm:p-5 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
                  {filteredCouponsList.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 sm:p-5 font-mono font-bold text-blue-600">
                        <span className="bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                          {c.code}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5 font-semibold text-slate-800">{c.description}</td>
                      <td className="p-4 sm:p-5 font-black text-orange-600">{c.discountPercent}% OFF</td>
                      <td className="p-4 sm:p-5">
                        <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                          {c.category === 'ALL' ? 'Tất cả' : c.category === 'FLIGHT' ? 'Vé Máy Bay' : 'Khách Sạn'}
                        </span>
                      </td>
                      <td className="p-4 sm:p-5">
                        <div className="font-semibold text-slate-800">
                          {formatExpiryDate(c.expiryDate)}
                        </div>
                        {isExpired(c.expiryDate) && (
                          <span className="inline-block mt-1 text-[9px] font-black uppercase text-red-600 bg-red-50 border border-red-150 px-1.5 py-0.5 rounded">
                            Hết hạn
                          </span>
                        )}
                      </td>
                      <td className="p-4 sm:p-5 font-bold text-slate-700">{c.quantity}</td>
                      <td className="p-4 sm:p-5 text-center">
                        {c.isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/50">
                            Hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                            Đã tắt
                          </span>
                        )}
                      </td>
                      <td className="p-4 sm:p-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenCouponModal(c)}
                            className="bg-slate-100 hover:bg-slate-200 text-blue-600 border border-slate-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => handleDeleteCoupon(c.id)}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold py-1.5 px-3 rounded-lg transition-all cursor-pointer"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
      {/* Passenger & Baggage Details Modal */}
      {selectedBookingForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600 border border-blue-200">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
                    Chi Tiết Đặt Vé: <span className="font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-base border border-blue-200">{selectedBookingForModal.bookingCode}</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Quản lý và tra cứu thông tin hành khách & hành lý đi cùng</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBookingForModal(null)}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1">
              
              {/* Flight Summary info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Chuyến bay</span>
                  <span className="font-bold text-slate-800 text-sm">{selectedBookingForModal.flight.flightNumber}</span>
                  <span className="text-xs text-slate-500 block">({selectedBookingForModal.flight.airline})</span>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Hành trình</span>
                  <span className="font-bold text-slate-800 text-sm flex items-center gap-1 mt-0.5">
                    {selectedBookingForModal.flight.departureAirport.code} 
                    <Plane className="h-3 w-3 transform rotate-90 text-blue-500" /> 
                    {selectedBookingForModal.flight.arrivalAirport.code}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Hạng vé & Ghế</span>
                  <span className="font-bold text-slate-800 text-xs block mt-0.5">
                    {selectedBookingForModal.ticketType || 'N/A'} - Ghế {selectedBookingForModal.seatNumber || 'Chưa chọn'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Khởi hành</span>
                  <span className="font-semibold text-slate-600 text-xs block mt-0.5">
                    {formatDate(selectedBookingForModal.flight.departureTime)}
                  </span>
                </div>
              </div>

              {/* Baggage details */}
              <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                  <Luggage className="h-4 w-4 text-blue-500" />
                  Hành lý ký gửi bổ sung
                </h3>
                
                {(() => {
                  let baggageObj = null;
                  try {
                    if (selectedBookingForModal.baggageInfo) {
                      baggageObj = JSON.parse(selectedBookingForModal.baggageInfo);
                    }
                  } catch (e) {
                    console.error(e);
                  }

                  if (!baggageObj || (baggageObj.outbound === 0 && (!baggageObj.inbound || baggageObj.inbound === 0))) {
                    return (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 italic">
                        Không đăng ký thêm hành lý ký gửi.
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-semibold text-slate-500 block">Chiều đi</span>
                          <span className="font-bold text-slate-800 text-sm">{baggageObj.outbound > 0 ? `+${baggageObj.outbound} kg` : 'Không đăng ký'}</span>
                        </div>
                      </div>
                      
                      {selectedBookingForModal.flight.isRoundtrip && (
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                          <div>
                            <span className="text-[10px] font-semibold text-slate-500 block">Chiều về</span>
                            <span className="font-bold text-slate-800 text-sm">{baggageObj.inbound > 0 ? `+${baggageObj.inbound} kg` : 'Không đăng ký'}</span>
                          </div>
                        </div>
                      )}

                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-semibold text-blue-600 block">Tổng chi phí hành lý</span>
                          <span className="font-bold text-blue-600 text-sm">{formatPrice(baggageObj.totalPrice || 0)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Passengers details list */}
              <div>
                <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                  <Users className="h-4 w-4 text-blue-500" />
                  Danh sách hành khách đi cùng ({selectedBookingForModal.passengers?.length || 0})
                </h3>

                {!selectedBookingForModal.passengers || selectedBookingForModal.passengers.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center italic">
                    Chưa có thông tin chi tiết hành khách đi cùng trong hệ thống.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedBookingForModal.passengers.map((p, idx) => {
                      const isAdult = p.passengerType === 'ADULT';
                      return (
                        <div key={p.id || idx} className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-colors space-y-3.5 relative overflow-hidden">
                          {/* Accent bar */}
                          <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${isAdult ? 'bg-blue-500' : 'bg-amber-500'}`}></div>
                          
                          {/* Top Row: Name and Type */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pl-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                                {idx + 1}
                              </span>
                              <h4 className="font-bold text-slate-800 uppercase text-base">
                                {formatPassengerName(p.lastName, p.firstName)}
                              </h4>
                            </div>
                            <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                              isAdult 
                                ? 'bg-blue-50 text-blue-600 border border-blue-200' 
                                : 'bg-amber-50 text-amber-600 border border-amber-200'
                            }`}>
                              {isAdult ? 'Người lớn' : 'Trẻ em'}
                            </span>
                          </div>

                          {/* Info Grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pl-2">
                            <div>
                              <span className="text-slate-500 block mb-0.5">Giới tính</span>
                              <span className="font-bold text-slate-700">{p.gender === 'MALE' ? 'Nam' : 'Nữ'}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block mb-0.5">Ngày sinh</span>
                              <span className="font-bold text-slate-700 flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                {p.dob}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block mb-0.5">Quốc tịch</span>
                              <span className="font-bold text-slate-700 flex items-center gap-1">
                                <Globe className="h-3.5 w-3.5 text-slate-400" />
                                {p.nationality || 'N/A'}
                              </span>
                            </div>
                          </div>

                          {/* Travel documents / Guardian info */}
                          <div className="pt-3 border-t border-slate-200 text-xs pl-2">
                            {isAdult ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="flex items-center gap-2">
                                  <Shield className="h-4 w-4 text-blue-500" />
                                  <div>
                                    <span className="text-slate-500 block text-[10px]">Số Hộ Chiếu</span>
                                    <span className="font-mono font-bold text-slate-700">{p.passportNumber || 'N/A'}</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-blue-500" />
                                  <div>
                                    <span className="text-slate-500 block text-[10px]">Ngày hết hạn hộ chiếu</span>
                                    <span className="font-bold text-slate-700">{p.passportExpiry || 'N/A'}</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 space-y-2">
                                <div className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider flex items-center gap-1">
                                  <Shield className="h-3.5 w-3.5" />
                                  Thông tin người giám hộ đi cùng
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  <div>
                                    <span className="text-slate-500 block text-[10px]">Họ & tên giám hộ</span>
                                    <span className="font-bold text-slate-700 uppercase">{p.guardianName || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 block text-[10px]">Số giấy tờ (CCCD/HC)</span>
                                    <span className="font-mono font-bold text-slate-700">{p.guardianDocNumber || 'N/A'}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 block text-[10px]">Ngày hết hạn giấy tờ</span>
                                    <span className="font-bold text-slate-700">{p.guardianDocExpiry || 'N/A'}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Trạng thái đơn:</span>
                <select
                  value={selectedBookingForModal.status}
                  onChange={(e) => handleUpdateBookingStatus(selectedBookingForModal.id, e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl text-xs font-bold px-3 py-2 focus:border-blue-500 text-slate-700 outline-none cursor-pointer"
                >
                  <option value="PENDING">Chờ thanh toán (PENDING)</option>
                  <option value="PAID">Đã thanh toán (PAID)</option>
                  <option value="CANCELLED">Hủy vé (CANCELLED)</option>
                </select>
              </div>
              <button
                onClick={() => setSelectedBookingForModal(null)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all font-semibold text-xs cursor-pointer"
              >
                Đóng
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Airport Modal */}
      {showAirportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-extrabold text-slate-800">
                {selectedAirport ? "Sửa Sân Bay" : "Thêm Sân Bay Mới"}
              </h2>
              <button
                onClick={() => setShowAirportModal(false)}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAirport}>
              <div className="p-6 space-y-4">
                {airportError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{airportError}</span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mã sân bay (IATA)</label>
                  <input
                    type="text"
                    maxLength={3}
                    placeholder="VD: SGN, HAN"
                    required
                    value={airportCodeInput}
                    onChange={(e) => setAirportCodeInput(e.target.value.toUpperCase())}
                    className="glass-input w-full px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tên sân bay</label>
                  <input
                    type="text"
                    placeholder="VD: Sân bay Tân Sơn Nhất"
                    required
                    value={airportNameInput}
                    onChange={(e) => setAirportNameInput(e.target.value)}
                    className="glass-input w-full px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Thành phố</label>
                  <input
                    type="text"
                    placeholder="VD: TP. Hồ Chí Minh"
                    required
                    value={airportCityInput}
                    onChange={(e) => setAirportCityInput(e.target.value)}
                    className="glass-input w-full px-4 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="p-6 border-t border-slate-200 flex justify-end gap-3 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setShowAirportModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={airportSaving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {airportSaving ? "Đang lưu..." : "Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Flight Modal */}
      {showFlightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-extrabold text-slate-800">
                {selectedFlightForEdit ? "Sửa Chuyến Bay" : "Thêm Chuyến Bay Mới"}
              </h2>
              <button
                onClick={() => setShowFlightModal(false)}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFlight}>
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                {flightError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-650 text-xs flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{flightError}</span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Số hiệu chuyến bay</label>
                    <input
                      type="text"
                      placeholder="VD: VN213"
                      required
                      value={flightNumInput}
                      onChange={(e) => setFlightNumInput(e.target.value.toUpperCase())}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Hãng hàng không</label>
                    <input
                      type="text"
                      placeholder="VD: Vietnam Airlines"
                      required
                      value={airlineInput}
                      onChange={(e) => setAirlineInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sân bay đi</label>
                    <select
                      required
                      value={depAirportInput}
                      onChange={(e) => setDepAirportInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm bg-white text-slate-800"
                    >
                      <option value="">Chọn sân bay đi</option>
                      {airports.map(a => (
                        <option key={a.id} value={a.id}>{a.code} - {a.city} ({a.name})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Sân bay đến</label>
                    <select
                      required
                      value={arrAirportInput}
                      onChange={(e) => setArrAirportInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm bg-white text-slate-800"
                    >
                      <option value="">Chọn sân bay đến</option>
                      {airports.map(a => (
                        <option key={a.id} value={a.id}>{a.code} - {a.city} ({a.name})</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Giờ đi</label>
                    <input
                      type="datetime-local"
                      required
                      value={depTimeInput}
                      onChange={(e) => setDepTimeInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Giờ đến</label>
                    <input
                      type="datetime-local"
                      required
                      value={arrTimeInput}
                      onChange={(e) => setArrTimeInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Giá vé gốc (VND)</label>
                    <input
                      type="number"
                      placeholder="VD: 1500000"
                      required
                      min={0}
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Tổng số ghế</label>
                    <input
                      type="number"
                      placeholder="VD: 180"
                      required
                      min={1}
                      value={totalSeatsInput}
                      onChange={(e) => setTotalSeatsInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-slate-200 flex justify-end gap-3 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setShowFlightModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={flightSaving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {flightSaving ? "Đang lưu..." : "Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-extrabold text-slate-800">
                {selectedCouponForEdit ? "Sửa Mã Giảm Giá" : "Thêm Mã Giảm Giá Mới"}
              </h2>
              <button
                onClick={() => setShowCouponModal(false)}
                className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCoupon}>
              <div className="p-6 space-y-4">
                {couponError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{couponError}</span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mã giảm giá</label>
                  <input
                    type="text"
                    placeholder="VD: NEWUSER10"
                    required
                    value={couponCodeInput}
                    onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                    className="glass-input w-full px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mô tả</label>
                  <input
                    type="text"
                    placeholder="VD: Giảm 10% cho khách hàng mới"
                    required
                    value={couponDescInput}
                    onChange={(e) => setCouponDescInput(e.target.value)}
                    className="glass-input w-full px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Chiết khấu (%)</label>
                    <input
                      type="number"
                      placeholder="10"
                      required
                      min={1}
                      max={100}
                      value={couponDiscountInput}
                      onChange={(e) => setCouponDiscountInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Số lượng</label>
                    <input
                      type="number"
                      placeholder="100"
                      required
                      min={0}
                      value={couponQtyInput}
                      onChange={(e) => setCouponQtyInput(e.target.value)}
                      className="glass-input w-full px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Áp dụng cho</label>
                  <select
                    value={couponCategoryInput}
                    onChange={(e) => setCouponCategoryInput(e.target.value)}
                    className="glass-input w-full px-4 py-2.5 text-sm bg-white text-slate-800"
                  >
                    <option value="ALL">Tất cả dịch vụ</option>
                    <option value="FLIGHT">Chỉ Vé Máy Bay</option>
                    <option value="HOTEL">Chỉ Khách Sạn</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Ngày hết hạn (không bắt buộc)</label>
                  <input
                    type="date"
                    value={couponExpiryInput}
                    onChange={(e) => setCouponExpiryInput(e.target.value)}
                    className="glass-input w-full px-4 py-2.5 text-sm bg-white text-slate-800"
                  />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="couponActiveInput"
                    checked={couponActiveInput}
                    onChange={(e) => setCouponActiveInput(e.target.checked)}
                    className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="couponActiveInput" className="text-sm font-semibold text-slate-700 cursor-pointer select-none">
                    Kích hoạt hoạt động
                  </label>
                </div>
              </div>
              <div className="p-6 border-t border-slate-200 flex justify-end gap-3 bg-slate-50/50">
                <button
                  type="button"
                  onClick={() => setShowCouponModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={couponSaving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {couponSaving ? "Đang lưu..." : "Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
