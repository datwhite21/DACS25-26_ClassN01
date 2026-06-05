import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Mail, Phone, Calendar, CreditCard, Ticket, Armchair, Luggage, Plane, Hotel, MapPin, CheckCircle2, Clock, Download, ChevronLeft, Award, RefreshCw, X, ShieldCheck } from 'lucide-react';

export default function UserProfileDashboard({ currentUser, onBack, onOpenAuth }) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'bookings'
  const [bookingTab, setBookingTab] = useState('flights'); // 'flights' | 'hotels'
  
  const [flightBookings, setFlightBookings] = useState([]);
  const [hotelBookings, setHotelBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [selectedFlightBooking, setSelectedFlightBooking] = useState(null);
  const [selectedHotelBooking, setSelectedHotelBooking] = useState(null);

  const [payingBookingId, setPayingBookingId] = useState(null);
  const [payingHotelId, setPayingHotelId] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const fetchUserBookings = () => {
    if (!currentUser || !currentUser.email) return;
    setLoading(true);
    setError('');
    
    Promise.all([
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/user?email=${currentUser.email}`),
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings/user?email=${currentUser.email}`)
    ])
      .then(([flightRes, hotelRes]) => {
        setFlightBookings(flightRes.data);
        setHotelBookings(hotelRes.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Lỗi tải lịch sử đặt vé:", err);
        setError("Không thể tải lịch sử giao dịch. Vui lòng kiểm tra kết nối mạng.");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (currentUser) {
      fetchUserBookings();
    }
  }, [currentUser]);

  // Determine loyalty tier
  const totalBookingsCount = flightBookings.length + hotelBookings.length;
  let loyaltyTier = 'MEMBER';
  let tierColor = 'from-slate-500 to-slate-700';
  let tierName = 'Thành viên Đồng';
  
  if (totalBookingsCount >= 7) {
    loyaltyTier = 'GOLD';
    tierColor = 'from-amber-400 via-yellow-500 to-amber-600';
    tierName = 'Thành viên Vàng';
  } else if (totalBookingsCount >= 3) {
    loyaltyTier = 'SILVER';
    tierColor = 'from-indigo-400 via-slate-350 to-indigo-650';
    tierName = 'Thành viên Bạc';
  }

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

  const handlePayFlightBooking = async (bookingId) => {
    setIsProcessingPayment(true);
    setPayingBookingId(bookingId);
    try {
      // Simulate bank delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${bookingId}/pay`);
      fetchUserBookings();
      // If modal is open, update it
      if (selectedFlightBooking && selectedFlightBooking.id === bookingId) {
        setSelectedFlightBooking(prev => ({ ...prev, status: 'PAID' }));
      }
    } catch (err) {
      console.error(err);
      alert("Thanh toán thất bại, vui lòng thử lại.");
    } finally {
      setIsProcessingPayment(false);
      setPayingBookingId(null);
    }
  };

  const handlePayHotelBooking = async (bookingId) => {
    setIsProcessingPayment(true);
    setPayingHotelId(bookingId);
    try {
      // Simulate bank delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings/${bookingId}/pay`);
      fetchUserBookings();
      // If modal is open, update it
      if (selectedHotelBooking && selectedHotelBooking.id === bookingId) {
        setSelectedHotelBooking(prev => ({ ...prev, status: 'PAID' }));
      }
    } catch (err) {
      console.error(err);
      alert("Thanh toán thất bại, vui lòng thử lại.");
    } finally {
      setIsProcessingPayment(false);
      setPayingHotelId(null);
    }
  };

  if (!currentUser) {
    return (
      <div className="w-full max-w-md mx-auto py-24 text-center space-y-6">
        <div className="glass-panel rounded-3xl p-8 border-slate-200 space-y-4 shadow-xl">
          <h3 className="text-xl font-bold text-slate-850">Bạn chưa đăng nhập</h3>
          <p className="text-slate-500 text-xs font-semibold">Vui lòng đăng nhập để xem thông tin hồ sơ cá nhân và lịch sử đặt vé.</p>
          <button
            onClick={onOpenAuth}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 rounded-xl transition-all shadow-md cursor-pointer"
          >
            Đăng nhập ngay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 text-left">
      
      {/* Header and Back Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs text-slate-550 hover:text-slate-850 transition-colors mb-2 font-bold cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Quay lại trang chủ
          </button>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-900 bg-clip-text text-transparent">
            Trang cá nhân thành viên
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 font-semibold">Quản lý hồ sơ thành viên và vé/phòng đã giao dịch với VibeFlight</p>
        </div>
        <button
          onClick={fetchUserBookings}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl transition-all duration-200 border border-slate-200 font-semibold text-xs disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Tải lại lịch sử đặt chỗ
        </button>
      </div>

      {/* Main layout: Sidebar and content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel rounded-3xl p-5 border-slate-200 space-y-6 text-center">
            
            {/* User Profile Avatar Card */}
            <div className="space-y-3">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 via-purple-650 to-violet-600 mx-auto flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-indigo-650/20">
                {currentUser.fullName ? currentUser.fullName[0].toUpperCase() : '?'}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-lg">{currentUser.fullName}</h3>
                <span className="text-[10px] bg-slate-100 text-slate-650 px-2 py-0.5 rounded border border-slate-200 font-bold uppercase tracking-wider mt-1 inline-block">
                  Mã thành viên: #{100000 + currentUser.id}
                </span>
              </div>
            </div>

            {/* Virtual Membership Loyalty Card */}
            <div className={`p-4 rounded-2xl bg-gradient-to-r ${tierColor} text-left relative overflow-hidden shadow-lg border border-white/10`}>
              {/* Decorative circle glow */}
              <div className="absolute right-[-10%] top-[-10%] w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-white/70 block">Thành viên ưu tú</span>
                  <span className="text-sm font-extrabold text-white block">{tierName}</span>
                </div>
                <Award className="h-5 w-5 text-white/80" />
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <span className="text-[8px] text-white/60 block uppercase">Tổng số giao dịch</span>
                  <span className="text-base font-black text-white">{totalBookingsCount} lượt đặt</span>
                </div>
                <div className="text-[9px] font-black uppercase text-white/90 bg-white/15 px-2 py-0.5 rounded backdrop-blur-sm">
                  VIBE CLUB
                </div>
              </div>
            </div>

            {/* General Tabs navigation */}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <User className="h-4 w-4" />
                <span>Thông tin hồ sơ</span>
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  activeTab === 'bookings'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Ticket className="h-4 w-4" />
                <span>Lịch sử đặt chỗ</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Content Panel */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: Profile details */}
          {activeTab === 'profile' && (
            <div className="glass-panel rounded-3xl p-6 border-slate-200 space-y-5 animate-in fade-in duration-200 bg-white/80 backdrop-blur-md">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
                <User className="h-5 w-5 text-indigo-600" />
                Hồ sơ thành viên
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-400">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-extrabold block">Họ và tên</span>
                  <div className="text-sm font-bold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-150 flex items-center gap-2.5">
                    <User className="h-4 w-4 text-slate-400" />
                    <span>{currentUser.fullName}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-extrabold block">Địa chỉ Email</span>
                  <div className="text-sm font-bold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-150 flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span>{currentUser.email}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-extrabold block">Số điện thoại liên kết</span>
                  <div className="text-sm font-bold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-150 flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span>{currentUser.phone || 'Chưa liên kết số điện thoại'}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-extrabold block">Ngày tham gia</span>
                  <div className="text-sm font-bold text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-150 flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span>{currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('vi-VN') : 'Mới tham gia'}</span>
                  </div>
                </div>
              </div>

              {/* Secure Notice */}
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-start gap-3 mt-4">
                <ShieldCheck className="h-5 w-5 text-indigo-650 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <h4 className="font-bold text-indigo-950">Tài khoản được bảo vệ bảo mật</h4>
                  <p className="text-slate-600 leading-relaxed font-medium">
                    Thông tin tài khoản của bạn được bảo mật tuyệt đối theo chính sách bảo vệ người tiêu dùng VibeFlight. Email và số điện thoại của bạn sẽ được sử dụng để tự động điền khi đặt vé máy bay hoặc phòng khách sạn mới.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Bookings History */}
          {activeTab === 'bookings' && (
            <div className="glass-panel rounded-3xl p-6 border-slate-200 space-y-6 animate-in fade-in duration-200 bg-white/80 backdrop-blur-md">
              
              {/* Header and subtabs */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-indigo-600" />
                  Lịch sử giao dịch đặt chỗ
                </h2>

                <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setBookingTab('flights')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      bookingTab === 'flights'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-650 hover:text-slate-900 hover:bg-white/50'
                    }`}
                  >
                    <Plane className="h-3.5 w-3.5 transform rotate-45" />
                    <span>Vé Máy Bay ({flightBookings.length})</span>
                  </button>
                  <button
                    onClick={() => setBookingTab('hotels')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      bookingTab === 'hotels'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-655 hover:text-slate-900 hover:bg-white/50'
                    }`}
                  >
                    <Hotel className="h-3.5 w-3.5" />
                    <span>Khách Sạn ({hotelBookings.length})</span>
                  </button>
                </div>
              </div>

              {/* List Representation */}
              {loading ? (
                <div className="py-16 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="text-slate-500 text-xs mt-3 font-semibold">Đang tải lịch sử giao dịch...</p>
                </div>
              ) : error ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-650 text-xs">
                  <span>{error}</span>
                </div>
              ) : bookingTab === 'flights' ? (
                
                /* = FLIGHT BOOKINGS HISTORY LIST = */
                flightBookings.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 italic text-xs font-medium">
                    Bạn chưa có giao dịch mua vé máy bay nào.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {flightBookings.map((b) => (
                      <div key={b.id} className="p-4 rounded-2xl bg-white border border-slate-150 hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        
                        {/* Route and Code info */}
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 text-xs">
                              {b.bookingCode}
                            </span>
                            <span className="text-xs text-slate-500 font-semibold">• Khởi hành: {new Date(b.flight.departureTime).toLocaleDateString('vi-VN')}</span>
                          </div>
                          
                          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 mt-1">
                            <span>{b.flight.departureAirport.city} ({b.flight.departureAirport.code})</span>
                            <Plane className="h-3 w-3 transform rotate-90 text-indigo-600" />
                            <span>{b.flight.arrivalAirport.city} ({b.flight.arrivalAirport.code})</span>
                          </h4>
                          
                          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{b.flight.airline} | Hạng {b.ticketType} | Ghế {b.seatNumber || 'N/A'}</p>
                        </div>

                        {/* Status, Price and view Details */}
                        <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 font-bold block">Tổng thanh toán</span>
                            <span className="font-extrabold text-slate-800 text-sm block">{formatPrice(b.totalPrice)}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {b.status === 'PENDING' ? (
                              <button
                                onClick={() => handlePayFlightBooking(b.id)}
                                disabled={isProcessingPayment}
                                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-black text-[11px] px-3 py-1.5 rounded-lg shadow-sm transition-all duration-150 flex items-center gap-1 cursor-pointer"
                              >
                                {payingBookingId === b.id ? (
                                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-slate-900"></div>
                                ) : (
                                  <>
                                    <CreditCard className="h-3.5 w-3.5" />
                                    <span>Thanh toán</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Đã mua
                              </span>
                            )}

                            <button
                              onClick={() => setSelectedFlightBooking(b)}
                              className="text-xs font-bold px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                            >
                              Chi tiết
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )
              ) : (
                
                /* = HOTEL BOOKINGS HISTORY LIST = */
                hotelBookings.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 italic text-xs font-medium">
                    Bạn chưa có giao dịch đặt phòng khách sạn nào.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {hotelBookings.map((b) => (
                      <div key={b.id} className="p-4 rounded-2xl bg-white border border-slate-150 hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        
                        {/* Hotel info */}
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 text-xs">
                              {b.bookingCode}
                            </span>
                            <span className="text-xs text-slate-500 font-semibold">• Nhận: {new Date(b.checkInDate).toLocaleDateString('vi-VN')}</span>
                          </div>
                          
                          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 mt-1">
                            <Hotel className="h-4 w-4 text-indigo-600" />
                            <span>{b.hotel.name}</span>
                          </h4>
                          
                          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{b.hotel.city} | {b.roomType} | {b.roomsCount} phòng, {b.guestsCount} khách</p>
                        </div>

                        {/* Status, Price, and View Voucher */}
                        <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 font-bold block">Tổng thanh toán</span>
                            <span className="font-extrabold text-slate-800 text-sm block">{formatPrice(b.totalPrice)}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {b.status === 'PENDING' ? (
                              <button
                                onClick={() => handlePayHotelBooking(b.id)}
                                disabled={isProcessingPayment}
                                className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-black text-[11px] px-3 py-1.5 rounded-lg shadow-sm transition-all duration-150 flex items-center gap-1 cursor-pointer"
                              >
                                {payingHotelId === b.id ? (
                                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-slate-900"></div>
                                ) : (
                                  <>
                                    <CreditCard className="h-3.5 w-3.5" />
                                    <span>Thanh toán</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <span className="text-[10px] font-extrabold text-indigo-650 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100 inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Đã thanh toán
                              </span>
                            )}

                            <button
                              onClick={() => setSelectedHotelBooking(b)}
                              className="text-xs font-bold px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                            >
                              Voucher
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )
              )}

            </div>
          )}

        </div>
      </div>

      {/* FLIGHT TICKET DETAIL MODAL (Allow user to view boarding pass and download/print) */}
      {selectedFlightBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] bg-white">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-150 flex items-center justify-between bg-slate-50/80">
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <Ticket className="h-5 w-5 text-indigo-650" />
                Chi Tiết Vé Máy Bay
              </h3>
              <button
                onClick={() => setSelectedFlightBooking(null)}
                className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Modal Body / Boarding Pass */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              
              {/* Boarding Pass Ticket Component (Styled neatly for printing) */}
              <div id="user-flight-ticket-print" className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 relative overflow-hidden shadow-sm print:border-none print:shadow-none print:bg-white print:text-black">
                
                {/* Header route logo */}
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Plane className="h-4.5 w-4.5 text-indigo-650 transform rotate-45" />
                    <span className="font-extrabold text-sm text-slate-850 print:text-black">VibeFlight Boarding Pass</span>
                  </div>
                  <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 text-sm print:bg-slate-200 print:text-black">
                    {selectedFlightBooking.bookingCode}
                  </span>
                </div>

                {/* Airport code and route */}
                <div className="flex justify-between items-center">
                  <div className="text-left">
                    <span className="text-[28px] font-black text-slate-800 leading-none block print:text-black">{selectedFlightBooking.flight.departureAirport.code}</span>
                    <span className="text-xs text-slate-400 block mt-1 font-bold">{selectedFlightBooking.flight.departureAirport.city}</span>
                  </div>
                  <div className="flex flex-col items-center flex-1 px-4">
                    <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider">{selectedFlightBooking.flight.airline}</span>
                    <div className="w-full flex items-center justify-between gap-1.5 my-1.5">
                      <div className="h-0.5 flex-1 bg-slate-200 border-dashed border-b print:border-slate-400"></div>
                      <Plane className="h-4 w-4 text-indigo-650 transform rotate-90" />
                      <div className="h-0.5 flex-1 bg-slate-200 border-dashed border-b print:border-slate-400"></div>
                    </div>
                    <span className="text-[9px] text-slate-500 font-extrabold">{selectedFlightBooking.flight.flightNumber}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[28px] font-black text-slate-800 leading-none block print:text-black">{selectedFlightBooking.flight.arrivalAirport.code}</span>
                    <span className="text-xs text-slate-400 block mt-1 font-bold">{selectedFlightBooking.flight.arrivalAirport.city}</span>
                  </div>
                </div>

                {/* Seat, Ticket Class, Flight Time */}
                <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-150/60 text-xs print:bg-slate-100 print:text-black">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold">Hạng vé</span>
                    <strong className="text-slate-800 print:text-black uppercase text-[11px] font-extrabold">{selectedFlightBooking.ticketType || 'N/A'}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold">Số ghế</span>
                    <strong className="text-indigo-650 print:text-black text-[11px] font-extrabold">{selectedFlightBooking.seatNumber || 'N/A'}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold">Giờ khởi hành</span>
                    <strong className="text-slate-800 print:text-black text-[10px] font-extrabold">{formatDate(selectedFlightBooking.flight.departureTime)}</strong>
                  </div>
                </div>

                {/* Customer name and phone */}
                <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-4 text-xs text-slate-400 print:text-black">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold">Người đặt vé</span>
                    <strong className="text-slate-700 uppercase print:text-black font-extrabold">{selectedFlightBooking.customerName}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-bold">Số điện thoại liên hệ</span>
                    <span className="font-extrabold text-slate-700 print:text-black">{selectedFlightBooking.customerPhone}</span>
                  </div>
                </div>

                {/* Passengers List details */}
                {selectedFlightBooking.passengers && selectedFlightBooking.passengers.length > 0 && (
                  <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-left">
                    <span className="text-[9px] text-slate-400 block uppercase font-extrabold tracking-wider">Thông tin hành khách</span>
                    <div className="space-y-1">
                      {selectedFlightBooking.passengers.map((p, idx) => (
                        <div key={p.id || idx} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-150 print:border-slate-300">
                          <span className="font-bold text-slate-850 uppercase text-[10px] print:text-black">{formatPassengerName(p.lastName, p.firstName)}</span>
                          <span className="text-[9px] text-slate-400 font-extrabold uppercase">{p.passengerType === 'ADULT' ? 'Người lớn' : 'Trẻ em'} | {p.gender === 'MALE' ? 'Nam' : 'Nữ'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Baggage Info */}
                {(() => {
                  let baggageObj = null;
                  try {
                    if (selectedFlightBooking.baggageInfo) {
                      baggageObj = JSON.parse(selectedFlightBooking.baggageInfo);
                    }
                  } catch (e) {
                    console.error(e);
                  }
                  if (!baggageObj || (baggageObj.outbound === 0 && (!baggageObj.inbound || baggageObj.inbound === 0))) return null;
                  return (
                    <div className="border-t border-slate-100 pt-3 text-xs text-slate-400 flex items-center justify-between print:text-black">
                      <span className="text-[9px] text-slate-400 font-bold">Hành lý ký gửi bổ sung</span>
                      <span className="font-extrabold text-slate-700 print:text-black">
                        Chiều đi: +{baggageObj.outbound || 0} kg {baggageObj.inbound > 0 ? `| Chiều về: +${baggageObj.inbound} kg` : ''}
                      </span>
                    </div>
                  );
                })()}

                {/* Ticket status & price */}
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1">
                    {selectedFlightBooking.status === 'PAID' ? (
                      <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100">
                        ĐÃ THANH TOÁN
                      </span>
                    ) : (
                      <span className="text-[9px] font-extrabold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-100">
                        CHỜ THANH TOÁN
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block">Tổng số tiền</span>
                    <strong className="text-emerald-600 text-sm block font-black">{formatPrice(selectedFlightBooking.totalPrice)}</strong>
                  </div>
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-slate-150 flex justify-between items-center bg-slate-50/80">
              <div className="flex gap-2 w-full">
                {selectedFlightBooking.status === 'PENDING' ? (
                  <button
                    onClick={() => handlePayFlightBooking(selectedFlightBooking.id)}
                    disabled={isProcessingPayment}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black py-2.5 rounded-xl transition-all text-xs cursor-pointer shadow-sm"
                  >
                    {isProcessingPayment ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-900"></div>
                    ) : (
                      <>
                        <CreditCard className="h-4.5 w-4.5" />
                        <span>Thanh toán ngay</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const printContent = document.getElementById('user-flight-ticket-print').innerHTML;
                      const originalContent = document.body.innerHTML;
                      document.body.innerHTML = printContent;
                      window.print();
                      document.body.innerHTML = originalContent;
                      window.location.reload(); // Quick restore React state safely
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-650 hover:bg-indigo-750 text-white py-2.5 rounded-xl transition-all text-xs cursor-pointer shadow-sm"
                  >
                    <Download className="h-4.5 w-4.5" />
                    <span>Lưu vé (In)</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedFlightBooking(null)}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all font-bold text-xs cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* HOTEL VOUCHER DETAIL MODAL */}
      {selectedHotelBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="glass-panel w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh] bg-white">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-150 flex items-center justify-between bg-slate-50/80">
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <Hotel className="h-5 w-5 text-indigo-600" />
                Phiếu Xác Nhận Đặt Phòng
              </h3>
              <button
                onClick={() => setSelectedHotelBooking(null)}
                className="p-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Modal Body / Hotel Voucher */}
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              
              {/* Hotel Voucher Box (Neat for printing) */}
              <div id="user-hotel-voucher-print" className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 relative overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black shadow-sm">
                
                {/* Header voucher info */}
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Hotel className="h-4.5 w-4.5 text-indigo-650" />
                    <span className="font-extrabold text-sm text-slate-850 print:text-black">VibeFlight Hotel Voucher</span>
                  </div>
                  <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 text-sm print:bg-slate-200 print:text-black">
                    {selectedHotelBooking.bookingCode}
                  </span>
                </div>

                {/* Hotel name & location */}
                <div className="space-y-1.5 text-left">
                  <h4 className="font-extrabold text-slate-800 text-base print:text-black">{selectedHotelBooking.hotel.name}</h4>
                  <p className="text-xs text-slate-500 flex items-start gap-1 font-semibold">
                    <MapPin className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5 print:text-black" />
                    <span>{selectedHotelBooking.hotel.address}</span>
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 font-bold">
                    <Ticket className="h-4 w-4 text-indigo-655 shrink-0 print:text-black" />
                    <span>Hạng phòng: {selectedHotelBooking.roomType} ({selectedHotelBooking.roomsCount} phòng)</span>
                  </p>
                </div>

                {/* Booking schedule */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-150/60 text-xs print:bg-slate-100 print:text-black">
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Nhận phòng</span>
                    <strong className="text-slate-800 print:text-black font-extrabold">{new Date(selectedHotelBooking.checkInDate).toLocaleDateString('vi-VN')}</strong>
                    <span className="text-[8px] text-slate-400 block mt-0.5">Từ 14:00</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Trả phòng</span>
                    <strong className="text-slate-800 print:text-black font-extrabold">{new Date(selectedHotelBooking.checkOutDate).toLocaleDateString('vi-VN')}</strong>
                    <span className="text-[8px] text-slate-400 block mt-0.5">Trước 12:00</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Trạng thái</span>
                    {selectedHotelBooking.status === 'PAID' ? (
                      <span className="text-[8px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 print:border-slate-400 inline-block mt-0.5">
                        ĐÃ THANH TOÁN
                      </span>
                    ) : (
                      <span className="text-[8px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100 print:border-slate-400 inline-block mt-0.5">
                        CHỜ THANH TOÁN
                      </span>
                    )}
                  </div>
                </div>

                {/* Guest info */}
                <div className="border-t border-slate-100 pt-3 space-y-1 text-xs text-slate-400 print:text-black text-left">
                  <span className="text-[9px] text-slate-400 block uppercase font-extrabold">Thông tin liên lạc & Khách ở</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold">Họ và tên khách</span>
                      <strong className="text-slate-700 uppercase print:text-black font-extrabold">{selectedHotelBooking.customerName}</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold">Số điện thoại</span>
                      <span className="font-extrabold text-slate-700 print:text-black">{selectedHotelBooking.customerPhone}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold">Địa chỉ email</span>
                      <span className="text-slate-700 print:text-black font-semibold">{selectedHotelBooking.customerEmail}</span>
                    </div>
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-500 print:text-black">Tổng giá trị đặt phòng (Đã bao gồm thuế & phí)</span>
                  <span className="font-black text-emerald-600 text-base">{formatPrice(selectedHotelBooking.totalPrice)}</span>
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-slate-150 flex justify-between items-center bg-slate-50/80">
              <div className="flex gap-2 w-full">
                {selectedHotelBooking.status === 'PENDING' ? (
                  <button
                    onClick={() => handlePayHotelBooking(selectedHotelBooking.id)}
                    disabled={isProcessingPayment}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-black py-2.5 rounded-xl transition-all text-xs cursor-pointer shadow-sm"
                  >
                    {isProcessingPayment ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-900"></div>
                    ) : (
                      <>
                        <CreditCard className="h-4.5 w-4.5" />
                        <span>Thanh toán ngay</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const printContent = document.getElementById('user-hotel-voucher-print').innerHTML;
                      const originalContent = document.body.innerHTML;
                      document.body.innerHTML = printContent;
                      window.print();
                      document.body.innerHTML = originalContent;
                      window.location.reload(); // Quick restore React state safely
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-650 hover:bg-indigo-750 text-white py-2.5 rounded-xl transition-all text-xs cursor-pointer shadow-sm"
                  >
                    <Download className="h-4.5 w-4.5" />
                    <span>Lưu phiếu voucher (In)</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedHotelBooking(null)}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all font-bold text-xs cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
