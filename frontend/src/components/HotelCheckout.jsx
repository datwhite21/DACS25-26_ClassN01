import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plane, User, Phone, Mail, CreditCard, ChevronLeft, CheckCircle2, Ticket, Printer, ShieldCheck, Bed, Hotel, Calendar, Sparkles, MapPin, Users, Download } from 'lucide-react';

export default function HotelCheckout({ hotel, searchParams, currentUser, onOpenAuth, onBack, onBookingSuccess }) {
  const { city = '', checkIn = '', checkOut = '', adults = 2, children = 0, rooms = 1 } = searchParams || {};

  const calculateNights = (inDate, outDate) => {
    if (!inDate || !outDate) return 1;
    const d1 = new Date(inDate);
    const d2 = new Date(outDate);
    const diff = d2.getTime() - d1.getTime();
    const nights = Math.ceil(diff / (1000 * 3600 * 24));
    return nights > 0 ? nights : 1;
  };

  const nights = calculateNights(checkIn, checkOut);

  // Checkout Steps:
  // 1: Select Room Type (Deluxe vs Executive Suite)
  // 2: Contact / Guest Info
  // 3: Payment
  // 4: Success Voucher
  const [step, setStep] = useState(1);

  // States
  const [roomType, setRoomType] = useState('DELUXE'); // DELUXE, SUITE
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+84');
  const [email, setEmail] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);
  
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  // Coupon states
  const [myCoupons, setMyCoupons] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');

  // Fetch claimed coupons
  useEffect(() => {
    if (currentUser && currentUser.id) {
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/my-coupons?userId=${currentUser.id}`)
        .then(res => {
          const valid = (res.data || []).filter(mc => !mc.isUsed && (mc.coupon.category === 'ALL' || mc.coupon.category === 'HOTEL'));
          setMyCoupons(valid);
        })
        .catch(err => console.error("Error loading coupons:", err));
    } else {
      setMyCoupons([]);
      setAppliedCoupon(null);
    }
  }, [currentUser]);

  // Payment mock states
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCVV, setCardCVV] = useState('123');

  // Auto-fill user contact info if logged in
  useEffect(() => {
    if (currentUser) {
      if (currentUser.fullName) setName(currentUser.fullName);
      if (currentUser.email) setEmail(currentUser.email);
      if (currentUser.phone) {
        const rawPhone = currentUser.phone.trim();
        if (rawPhone.startsWith('+84')) {
          setPhonePrefix('+84');
          setPhone(rawPhone.replace('+84', '').trim());
        } else if (rawPhone.startsWith('0')) {
          setPhonePrefix('+84');
          setPhone(rawPhone.substring(1));
        } else {
          setPhone(rawPhone);
        }
      }
    }
  }, [currentUser]);

  const getDeluxeDescription = () => {
    if (!hotel) return 'Phòng rộng 35m², 1 giường đôi King-size hoặc 2 giường đơn. Ban công rộng hướng toàn cảnh phố cổ Hà Nội, đầy đủ tiện nghi hiện đại, minibar và bồn tắm sang trọng.';
    const city = hotel.city || '';
    let viewText = 'hướng toàn cảnh phố cổ Hà Nội';
    if (city.includes('Hồ Chí Minh') || city.includes('Saigon') || city.includes('HCM')) {
      viewText = 'hướng toàn cảnh thành phố Hồ Chí Minh nhộn nhịp';
    } else if (city.includes('Đà Nẵng')) {
      viewText = 'hướng toàn cảnh biển Đà Nẵng thơ mộng';
    } else if (city.includes('Phú Quốc')) {
      viewText = 'hướng toàn cảnh đảo ngọc Phú Quốc tuyệt đẹp';
    } else if (city.includes('Nha Trang')) {
      viewText = 'hướng toàn cảnh vịnh biển Nha Trang xanh mát';
    } else if (city.includes('Hà Nội')) {
      viewText = 'hướng toàn cảnh phố cổ Hà Nội cổ kính';
    } else {
      viewText = `hướng toàn cảnh thành phố ${city}`;
    }
    return `Phòng rộng 35m², 1 giường đôi King-size hoặc 2 giường đơn. Ban công rộng ${viewText}, đầy đủ tiện nghi hiện đại, minibar và bồn tắm sang trọng.`;
  };

  const ROOM_DETAILS = {
    DELUXE: {
      name: 'Phòng Deluxe Hướng Phố',
      extraPrice: 0,
      description: getDeluxeDescription()
    },
    SUITE: {
      name: 'Phòng Executive Suite Thượng Hạng',
      extraPrice: 1200000, // + 1.2M per room per night
      description: 'Phòng Suite cao cấp rộng 65m², có phòng khách riêng biệt và ban công lớn hướng hồ/biển. Bao gồm quyền đặc quyền sử dụng Executive Club Lounge, trà chiều và ăn sáng buffet cao cấp.'
    }
  };

  const getPricePerNight = (type) => {
    return hotel.averagePrice + ROOM_DETAILS[type].extraPrice;
  };

  const getTotalPrice = (type) => {
    return getPricePerNight(type) * nights * rooms;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError('Vui lòng điền đầy đủ thông tin khách lưu trú.');
      return;
    }
    setError('');
    setStep(3); // Go to Payment
  };

  const handleCreateBooking = async () => {
    setSubmitting(true);
    setError('');

    try {
      // Create hotel booking in backend
      const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings`, {
        hotelId: hotel.id,
        customerName: name,
        customerEmail: email,
        customerPhone: `${phonePrefix} ${phone}`,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestsCount: adults + children,
        roomsCount: rooms,
        roomType: ROOM_DETAILS[roomType].name,
        totalPrice: getTotalPrice(roomType),
        couponCode: appliedCoupon ? appliedCoupon.coupon.code : null
      });
      setCreatedBooking(response.data);
      setStep(3); // Wait, this actually should happen prior to payment step, let's keep it clean
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Có lỗi xảy ra khi tạo đơn đặt phòng.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayBooking = async (e) => {
    if (e) e.preventDefault();
    setPaying(true);
    setError('');

    try {
      const bookingRes = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings`, {
        hotelId: hotel.id,
        customerName: name,
        customerEmail: email,
        customerPhone: `${phonePrefix} ${phone}`,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestsCount: adults + children,
        roomsCount: rooms,
        roomType: ROOM_DETAILS[roomType].name,
        totalPrice: getTotalPrice(roomType),
        couponCode: appliedCoupon ? appliedCoupon.coupon.code : null
      });

      const newBooking = bookingRes.data;

      // Simulate bank gateway delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // 2. Pay the booking
      const payRes = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/hotel-bookings/${newBooking.id}/pay`);
      setCreatedBooking(payRes.data);
      setStep(4); // Success Voucher
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Thanh toán thất bại. Vui lòng kiểm tra lại thẻ.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
      
      {/* Left 2 Columns: Checkout Steps */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Stepper Header */}
        {step < 4 && (
          <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg border-slate-800">
            <button
              onClick={() => {
                if (step === 1) onBack();
                else setStep(step - 1);
              }}
              disabled={submitting || paying}
              className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition-colors text-xs border border-slate-800 disabled:opacity-50 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Quay lại</span>
            </button>

            {/* Steps text */}
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className={step === 1 ? 'text-indigo-400' : 'text-slate-400'}>1. Chọn Phòng</span>
              <span>&rarr;</span>
              <span className={step === 2 ? 'text-indigo-400' : 'text-slate-400'}>2. Thông Tin Khách</span>
              <span>&rarr;</span>
              <span className={step === 3 ? 'text-indigo-400' : 'text-slate-400'}>3. Thanh Toán</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-3">
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Select Room */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="glass-panel rounded-3xl p-6 border-slate-800 space-y-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Bed className="h-5 w-5 text-indigo-400" />
                Chọn loại phòng lưu trú
              </h3>
              <p className="text-slate-400 text-xs">Vui lòng lựa chọn loại phòng phù hợp nhất với chuyến nghỉ dưỡng của bạn.</p>
              
              <div className="space-y-4 pt-2">
                {Object.keys(ROOM_DETAILS).map((type) => {
                  const details = ROOM_DETAILS[type];
                  const isSelected = roomType === type;
                  return (
                    <label
                      key={type}
                      onClick={() => setRoomType(type)}
                      className={`block p-5 rounded-2xl border transition-all duration-200 cursor-pointer text-left relative overflow-hidden ${
                        isSelected
                          ? 'bg-indigo-600/10 border-indigo-500/80 shadow-md shadow-indigo-500/5'
                          : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/60'
                      }`}
                    >
                      {/* Check dot */}
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="roomSelection"
                            checked={isSelected}
                            onChange={() => setRoomType(type)}
                            className="w-4 h-4 accent-indigo-500 bg-slate-900 border-slate-700"
                          />
                          <span className="font-bold text-white text-sm">{details.name}</span>
                        </div>
                        {details.extraPrice > 0 ? (
                          <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wide bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/15">
                            + {formatPrice(details.extraPrice)}/đêm
                          </span>
                        ) : (
                          <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-wide bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/15">
                            Giá cơ bản
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed pl-6">{details.description}</p>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/35 cursor-pointer text-sm"
            >
              Tiếp tục nhập thông tin khách
            </button>
          </div>
        )}

        {/* STEP 2: Contact Info */}
        {step === 2 && (
          <form onSubmit={handleContactSubmit} className="space-y-5">
            {/* Login Greeting */}
            {currentUser ? (
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-between text-indigo-400 text-xs">
                <span>Chào bạn <strong className="text-white">{currentUser.fullName}</strong>. Chúng tôi đã tự động điền thông tin của bạn vào form bên dưới.</span>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-400 text-xs">
                <span>Đăng nhập thành viên VibeFlight để nhận ưu đãi tích điểm và tự động điền thông tin.</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="bg-amber-500 text-slate-950 font-black px-4 py-1.5 rounded-lg hover:bg-amber-400 transition-colors shrink-0"
                >
                  Đăng nhập ngay
                </button>
              </div>
            )}

            <div className="glass-panel rounded-3xl p-6 border-slate-800 space-y-4 text-left">
              <h3 className="text-lg font-black text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <User className="h-5 w-5 text-indigo-400" />
                Thông tin khách lưu trú chính
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Họ và tên khách</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyen Van A"
                    className="glass-input w-full px-4 py-3 text-xs focus:ring-1"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">Đúng theo CMND/CCCD hoặc Hộ chiếu</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Số điện thoại</label>
                  <div className="flex gap-2">
                    <select
                      value={phonePrefix}
                      onChange={(e) => setPhonePrefix(e.target.value)}
                      className="glass-input px-2 py-3 text-xs focus:ring-1 bg-slate-950 border-slate-800 shrink-0 w-20 text-white"
                    >
                      <option value="+84">+84</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+81">+81</option>
                    </select>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="912345678"
                      className="glass-input w-full px-4 py-3 text-xs focus:ring-1"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Địa chỉ email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@domain.com"
                    className="glass-input w-full px-4 py-3 text-xs focus:ring-1"
                  />
                  <span className="text-[10px] text-slate-500 block mt-1">Hóa đơn điện tử và phiếu xác nhận phòng sẽ gửi về email này</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/35 cursor-pointer text-sm"
            >
              Tiếp tục chọn Thanh toán
            </button>
          </form>
        )}

        {/* STEP 3: Payment */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="glass-panel rounded-3xl p-6 border-slate-800 text-left space-y-4">
              <h3 className="text-lg font-black text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                <CreditCard className="h-5 w-5 text-indigo-400" />
                Thanh toán phòng bằng thẻ tín dụng
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Số thẻ</label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="glass-input w-full px-4 py-3 text-xs font-mono tracking-widest focus:ring-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Hết hạn (MM/YY)</label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="12/29"
                      className="glass-input w-full px-4 py-3 text-xs font-mono focus:ring-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Mã CVV</label>
                    <input
                      type="password"
                      required
                      value={cardCVV}
                      onChange={(e) => setCardCVV(e.target.value)}
                      placeholder="•••"
                      maxLength={3}
                      className="glass-input w-full px-4 py-3 text-xs font-mono focus:ring-1"
                    />
                  </div>
                </div>

                <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Mã hóa bảo mật SSL 256-bit</span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Thông tin thẻ của bạn được mã hóa hoàn toàn và xử lý trực tiếp bởi cổng thanh toán. VibeFlight không lưu trữ thông tin thẻ tín dụng của khách hàng.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handlePayBooking}
              disabled={paying}
              className="w-full bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 text-sm cursor-pointer"
            >
              {paying ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Đang xử lý giao dịch bảo mật...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <span>Xác nhận thanh toán & Đặt phòng ({formatPrice(getTotalPrice(roomType))})</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* STEP 4: Success Voucher (Boarding Pass equivalent) */}
        {step === 4 && createdBooking && (
          <div className="space-y-6">
            
            {/* Congratulation Card */}
            <div className="glass-panel rounded-3xl p-6 border-emerald-500/20 bg-emerald-500/5 text-center space-y-3">
              <div className="inline-flex bg-emerald-500/10 p-3 rounded-full text-emerald-400 border border-emerald-500/25 mb-1 shadow-md">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">Thanh toán đặt phòng thành công!</h3>
              <p className="text-slate-400 text-xs max-w-lg mx-auto">
                Cảm ơn Quý khách. Đơn đặt phòng khách sạn của bạn đã được xác nhận. Phiếu xác nhận phòng (Hotel Voucher) đã được gửi về email của bạn.
              </p>
            </div>

            {/* HOTEL VOUCHER BOX */}
            <div id="hotel-voucher-print" className="bg-[#0f172a] rounded-3xl border border-slate-800 shadow-2xl p-6 text-left space-y-6 relative overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black">
              
              {/* Top background accent card print ignore */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-bl-full pointer-events-none print:hidden"></div>

              {/* Voucher header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-md">
                    <Hotel className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-extrabold text-sm text-white print:text-black">VibeFlight Hotels</span>
                    <span className="text-[10px] text-slate-500 font-bold block">Phiếu Xác Nhận Đặt Phòng</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Mã đặt phòng</span>
                  <span className="font-mono font-black text-indigo-400 text-lg tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 print:bg-slate-200 print:text-black">{createdBooking.bookingCode}</span>
                </div>
              </div>

              {/* Hotel Main info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Left col: image */}
                <div className="h-32 rounded-2xl overflow-hidden print:hidden">
                  <img
                    src={hotel.imageUrl}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Right col: details */}
                <div className="md:col-span-2 space-y-2">
                  <h4 className="font-extrabold text-white text-base print:text-black">{hotel.name}</h4>
                  <p className="text-xs text-slate-400 flex items-start gap-1">
                    <MapPin className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5 print:text-black" />
                    <span>{hotel.address}</span>
                  </p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 font-bold">
                    <Bed className="h-4 w-4 text-indigo-400 shrink-0 print:text-black" />
                    <span>Hạng phòng: <strong>{createdBooking.roomType}</strong> ({createdBooking.roomsCount} phòng)</span>
                  </p>
                </div>
              </div>

              {/* Staying Schedule */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-950/40 border border-slate-900/80 text-xs print:bg-slate-100 print:border-slate-300 print:text-black">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Nhận phòng</span>
                  <span className="font-bold text-slate-200 print:text-black">{new Date(checkIn).toLocaleDateString('vi-VN')}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Từ 14:00</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Trả phòng</span>
                  <span className="font-bold text-slate-200 print:text-black">{new Date(checkOut).toLocaleDateString('vi-VN')}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Trước 12:00</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Thời gian lưu trú</span>
                  <span className="font-extrabold text-indigo-400 block">{nights} đêm</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold block mb-0.5">Trạng thái</span>
                  <span className="text-[9px] font-black uppercase text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/15 print:border-slate-400 inline-block mt-0.5">ĐÃ THANH TOÁN</span>
                </div>
              </div>

              {/* Customer info */}
              <div className="border-t border-slate-800/80 pt-4 space-y-2">
                <h5 className="font-bold text-white text-xs print:text-black uppercase tracking-wider">Thông tin liên lạc & Khách ở</h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-400 print:text-black">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Họ và tên khách</span>
                    <strong className="text-slate-200 uppercase print:text-black">{createdBooking.customerName}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Số điện thoại</span>
                    <span className="font-bold text-slate-200 print:text-black">{createdBooking.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Địa chỉ email</span>
                    <span className="text-slate-200 print:text-black">{createdBooking.customerEmail}</span>
                  </div>
                </div>
              </div>

              {/* Price summary */}
              <div className="border-t border-slate-800/80 pt-4 flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-400 print:text-black">Tổng giá trị thanh toán (Đã bao gồm VAT)</span>
                <span className="font-black text-emerald-450 text-base">{formatPrice(createdBooking.totalPrice)}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-350 hover:text-white font-bold py-3.5 rounded-xl transition-all text-xs cursor-pointer"
              >
                <Download className="h-4.5 w-4.5" />
                <span>Lưu phiếu</span>
              </button>
              <button
                onClick={onBookingSuccess}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 text-xs cursor-pointer"
              >
                <Hotel className="h-4.5 w-4.5" />
                <span>Đặt khách sạn khác</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Invoice Summary Box */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel rounded-3xl p-5 shadow-lg space-y-5 sticky top-24 border-slate-800 text-left">
          <h3 className="font-extrabold text-white text-base pb-2 border-b border-slate-800">
            Chi tiết phòng đặt
          </h3>

          <div className="space-y-4 text-xs">
            {/* Hotel info */}
            <div className="space-y-2">
              <span className="font-extrabold text-white block text-sm">{hotel.name}</span>
              <p className="text-slate-400 flex items-start gap-1 text-[11px] leading-relaxed">
                <MapPin className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>{hotel.address}</span>
              </p>
            </div>

            {/* Staying dates summary */}
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 space-y-2.5">
              <div className="text-[10px] text-indigo-400 font-bold uppercase flex items-center justify-between">
                <span>THỜI GIAN LƯU TRÚ</span>
                <span>{nights} đêm</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-white">
                <div>
                  <span className="text-[9px] text-slate-500 block">Nhận phòng</span>
                  <span className="font-bold">{checkIn}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 block">Trả phòng</span>
                  <span className="font-bold">{checkOut}</span>
                </div>
              </div>
            </div>

            {/* Invoice breakdown */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span>Hạng phòng:</span>
                <span className="font-bold text-white text-right">{ROOM_DETAILS[roomType].name}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Số lượng phòng:</span>
                <span className="font-bold text-white">{rooms} phòng</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Giá mỗi đêm:</span>
                <span className="font-bold text-white">{formatPrice(getPricePerNight(roomType))}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Số khách lưu trú:</span>
                <span className="font-bold text-white">{adults} NL {children > 0 ? `, ${children} TE` : ''}</span>
              </div>
            </div>

            {/* Coupon discount display if applied */}
            {appliedCoupon && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Mã giảm giá ({appliedCoupon.coupon.code} -{appliedCoupon.coupon.discountPercent}%)</span>
                <span>-{formatPrice(getTotalPrice(roomType) * (appliedCoupon.coupon.discountPercent / 100.0))}</span>
              </div>
            )}

            {/* Coupon Input / Select Section */}
            {step < 3 && (
              <div className="border-t border-slate-200 pt-3 mt-3 space-y-3">
                {currentUser ? (
                  <>
                    {myCoupons.length > 0 && (
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mã giảm giá của bạn</label>
                        <select
                          value={appliedCoupon ? appliedCoupon.coupon.code : ''}
                          onChange={(e) => {
                            const code = e.target.value;
                            if (!code) {
                              setAppliedCoupon(null);
                              return;
                            }
                            const found = myCoupons.find(mc => mc.coupon.code === code);
                            if (found) {
                              setAppliedCoupon(found);
                              setCouponError('');
                            }
                          }}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-semibold px-2 py-1.5 rounded-lg text-xs outline-none focus:border-blue-500"
                        >
                          <option value="" className="bg-white text-slate-500">-- Chọn mã giảm giá --</option>
                          {myCoupons.map(mc => (
                            <option key={mc.id} value={mc.coupon.code} className="bg-white text-slate-800">
                              {mc.coupon.code} - Giảm {mc.coupon.discountPercent}%
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nhập mã giảm giá</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={couponCodeInput}
                          onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                          placeholder="Nhập mã ưu đãi..."
                          className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 font-semibold px-2 py-1.5 rounded-lg text-xs outline-none focus:border-blue-500 uppercase"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!couponCodeInput.trim()) return;
                            const code = couponCodeInput.trim();
                            const found = myCoupons.find(mc => mc.coupon.code.toUpperCase() === code.toUpperCase());
                            if (found) {
                              setAppliedCoupon(found);
                              setCouponError('');
                              return;
                            }
                            // Look for active coupon online to claim
                            axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/active`)
                              .then(res => {
                                const foundActive = (res.data || []).find(c => c.code.toUpperCase() === code.toUpperCase());
                                if (foundActive) {
                                    axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/claim`, {
                                      userId: currentUser.id,
                                      couponId: foundActive.id
                                    }).then(claimRes => {
                                      const newClaimed = claimRes.data;
                                      setMyCoupons(prev => [...prev, newClaimed]);
                                      setAppliedCoupon(newClaimed);
                                      setCouponError('');
                                    }).catch(claimErr => {
                                      setCouponError(claimErr.response?.data?.error || 'Không thể nhận mã giảm giá.');
                                    });
                                } else {
                                  setCouponError('Mã không hợp lệ hoặc đã dùng.');
                                }
                              }).catch(() => {
                                setCouponError('Mã không hợp lệ hoặc đã dùng.');
                              });
                          }}
                          className="bg-blue-655 hover:bg-blue-705 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Áp dụng
                        </button>
                      </div>
                      {couponError && <p className="text-[10px] text-red-500 font-semibold">{couponError}</p>}
                      {appliedCoupon && (
                        <p className="text-[10px] text-emerald-600 font-semibold">
                          ✓ Đã áp dụng mã {appliedCoupon.coupon.code}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="bg-slate-100 p-2.5 rounded-xl border border-slate-200 text-center">
                    <p className="text-[11px] text-slate-500">
                      <span className="text-blue-600 font-bold hover:underline cursor-pointer" onClick={onOpenAuth}>Đăng nhập</span> để áp dụng mã giảm giá.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Total invoice */}
            <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-sm font-black text-slate-800">
              <span>Tổng cộng:</span>
              <span className="text-blue-600 text-base">
                {formatPrice(
                  appliedCoupon
                    ? getTotalPrice(roomType) * (1.0 - appliedCoupon.coupon.discountPercent / 100.0)
                    : getTotalPrice(roomType)
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}
