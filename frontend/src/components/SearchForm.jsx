import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { PlaneTakeoff, PlaneLanding, Calendar, Users, ArrowUpDown, Search, AlertCircle, Plus, Minus, ChevronDown, Building, Bed, MapPin, CalendarRange } from 'lucide-react';

export default function SearchForm({ onSearch, initialParams, activeServiceTab = 'flights', setActiveServiceTab = () => {}, onHotelSearch = () => {} }) {
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states - empty defaults
  const [tripType, setTripType] = useState(initialParams?.tripType || 'roundtrip');
  const [fromAirport, setFromAirport] = useState(initialParams?.from || '');
  const [toAirport, setToAirport] = useState(initialParams?.to || '');
  const [date, setDate] = useState(initialParams?.date || '');
  const [returnDate, setReturnDate] = useState(initialParams?.returnDate || '');
  
  // Passenger split states
  const [adults, setAdults] = useState(initialParams?.adults || 1);
  const [children, setChildren] = useState(initialParams?.children || 0);
  const [showPassengers, setShowPassengers] = useState(false);
  const passengerRef = useRef(null);

  // Top bar premium options
  const [airline, setAirline] = useState(initialParams?.airline || '');
  const [cabinClass, setCabinClass] = useState(initialParams?.cabinClass || 'ECONOMY');
  const [directOnly, setDirectOnly] = useState(initialParams?.directOnly || false);

  // Date input focus states to handle premium display and avoid Chrome overlapping placeholders
  const [focusedDate, setFocusedDate] = useState(false);
  const [focusedReturnDate, setFocusedReturnDate] = useState(false);

  // Hotel form states
  const [hotelCity, setHotelCity] = useState('TP. Hồ Chí Minh');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [hotelAdults, setHotelAdults] = useState(2);
  const [hotelChildren, setHotelChildren] = useState(0);
  const [hotelRooms, setHotelRooms] = useState(1);
  const [showHotelGuests, setShowHotelGuests] = useState(false);
  const hotelGuestRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (hotelGuestRef.current && !hotelGuestRef.current.contains(event.target)) {
        setShowHotelGuests(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleHotelSubmit = (e) => {
    e.preventDefault();
    if (!hotelCity) {
      setError('Vui lòng chọn Điểm đến.');
      return;
    }
    if (!checkInDate) {
      setError('Vui lòng chọn Ngày nhận phòng.');
      return;
    }
    if (!checkOutDate) {
      setError('Vui lòng chọn Ngày trả phòng.');
      return;
    }
    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      setError('Ngày trả phòng phải sau ngày nhận phòng.');
      return;
    }
    setError('');
    onHotelSearch({
      city: hotelCity,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults: hotelAdults,
      children: hotelChildren,
      rooms: hotelRooms
    });
  };

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/airports`)
      .then(response => {
        setAirports(response.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Lỗi lấy danh sách sân bay:", err);
        setError("Không thể tải danh sách sân bay. Vui lòng kiểm tra kết nối Backend.");
        setLoading(false);
      });
  }, []);

  // Close passenger dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (passengerRef.current && !passengerRef.current.contains(event.target)) {
        setShowPassengers(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSwap = (e) => {
    e.preventDefault();
    const temp = fromAirport;
    setFromAirport(toAirport);
    setToAirport(temp);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fromAirport) {
      setError('Vui lòng chọn Sân bay đi.');
      return;
    }
    if (!toAirport) {
      setError('Vui lòng chọn Sân bay đến.');
      return;
    }
    if (fromAirport === toAirport) {
      setError('Sân bay đi và sân bay đến không được giống nhau.');
      return;
    }
    if (!date) {
      setError('Vui lòng chọn Ngày khởi hành.');
      return;
    }
    if (tripType === 'roundtrip' && !returnDate) {
      setError('Vui lòng chọn Ngày về cho chuyến khứ hồi.');
      return;
    }
    if (tripType === 'roundtrip' && new Date(returnDate) < new Date(date)) {
      setError('Ngày về không thể trước ngày đi.');
      return;
    }
    if (adults < 1) {
      setError('Phải có ít nhất 1 hành khách người lớn.');
      return;
    }
    setError('');
    
    onSearch({ 
      tripType,
      from: fromAirport, 
      to: toAirport, 
      date, 
      returnDate: tripType === 'roundtrip' ? returnDate : null,
      adults, 
      children,
      passengers: adults + children,
      airline,
      cabinClass,
      directOnly
    });
  };

  // Format date to show Day of Week ("Thứ") and date details in Vietnamese (e.g. "T5, 4 tháng 6")
  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const dayName = days[d.getDay()];
    const day = d.getDate();
    const month = d.getMonth() + 1;
    return `${dayName}, ${day} tháng ${month}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        <p className="text-slate-400 mt-4 font-medium">Đang tải danh sách sân bay...</p>
      </div>
    );
  }

  const getPassengerText = () => {
    let text = `${adults} Người lớn`;
    if (children > 0) {
      text += `, ${children} Trẻ em`;
    }
    return text;
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-2 relative z-20 animate-in fade-in duration-300">
      
      {/* Service Tabs */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <button
          type="button"
          onClick={() => setActiveServiceTab('flights')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
            activeServiceTab === 'flights'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
              : 'bg-white/90 backdrop-blur-md text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-white'
          }`}
        >
          <PlaneTakeoff className="h-4 w-4 transform rotate-45" />
          <span>Chuyến bay</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveServiceTab('hotels')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
            activeServiceTab === 'hotels'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
              : 'bg-white/90 backdrop-blur-md text-slate-600 border border-slate-200 hover:text-blue-600 hover:bg-white'
          }`}
        >
          <Building className="h-4 w-4" />
          <span>Khách sạn</span>
        </button>
      </div>

      <div className="w-full space-y-4">
        {/* Top Options Bar (Khứ hồi/Một chiều, Hạng ghế, Hãng bay, Checkbox) */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm text-slate-600 font-bold px-4">
          
          {/* Trip Type Radios */}
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer hover:text-slate-800 transition-colors">
              <input
                type="radio"
                name="tripType"
                checked={tripType === 'roundtrip'}
                onChange={() => setTripType('roundtrip')}
                className="w-4 h-4 accent-blue-650 bg-white border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Khứ hồi</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-slate-800 transition-colors">
              <input
                type="radio"
                name="tripType"
                checked={tripType === 'oneway'}
                onChange={() => setTripType('oneway')}
                className="w-4 h-4 accent-blue-650 bg-white border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Một chiều</span>
            </label>
          </div>

          {/* Cabin Class Dropdown */}
          <div className="relative flex items-center bg-white/80 border border-slate-200 rounded-lg px-2 py-1 shadow-sm">
            <select
              value={cabinClass}
              onChange={(e) => setCabinClass(e.target.value)}
              className="bg-transparent border-none text-slate-750 hover:text-slate-900 font-bold cursor-pointer pr-6 outline-none text-xs sm:text-sm appearance-none focus:ring-0"
            >
              <option value="ECONOMY" className="bg-white text-slate-800">Hạng phổ thông</option>
              <option value="BUSINESS" className="bg-white text-slate-800">Hạng thương gia</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 text-slate-500 absolute right-2 pointer-events-none" />
          </div>

          {/* Airline Selector Dropdown */}
          <div className="relative flex items-center bg-white/80 border border-slate-200 rounded-lg px-2 py-1 shadow-sm">
            <select
              value={airline}
              onChange={(e) => setAirline(e.target.value)}
              className="bg-transparent border-none text-slate-700 hover:text-slate-900 font-bold cursor-pointer pr-6 outline-none text-xs sm:text-sm appearance-none focus:ring-0"
            >
              <option value="" className="bg-white text-slate-800">Tất cả các hãng</option>
              <option value="Vietnam Airlines" className="bg-white text-slate-800">Vietnam Airlines</option>
              <option value="VietJet Air" className="bg-white text-slate-800">VietJet Air</option>
              <option value="Bamboo Airways" className="bg-white text-slate-800">Bamboo Airways</option>
              <option value="Vietravel Airlines" className="bg-white text-slate-800">Vietravel Airlines</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 text-slate-500 absolute right-2 pointer-events-none" />
          </div>

          {/* Direct Flights Checkbox */}
          <label className="flex items-center gap-2 cursor-pointer hover:text-slate-800 transition-colors">
            <input
              type="checkbox"
              checked={directOnly}
              onChange={(e) => setDirectOnly(e.target.checked)}
              className="rounded bg-white border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
            />
            <span>Chỉ tìm chuyến bay thẳng</span>
          </label>
        </div>

        {/* Error message alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-650 text-xs sm:text-sm flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Main Search Panel Bar */}
        {activeServiceTab === 'flights' ? (
          <form onSubmit={handleSubmit} className="w-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xl p-2 sm:p-3">
            <div className="flex flex-col lg:flex-row items-stretch gap-2 w-full">
            
            {/* Bay từ (Departure Airport) */}
            <div className="flex-1 min-w-0 bg-slate-50 hover:bg-slate-100/70 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px] relative">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Bay từ</span>
              <div className="flex items-center gap-2 mt-0.5 min-w-0">
                <PlaneTakeoff className="h-4 w-4 text-slate-500 shrink-0" />
                <select
                  value={fromAirport}
                  onChange={(e) => setFromAirport(e.target.value)}
                  className="w-full bg-transparent border-none text-slate-800 text-sm font-bold focus:ring-0 outline-none p-0 appearance-none cursor-pointer truncate"
                >
                  <option value="" className="bg-white text-slate-400">Chọn sân bay đi...</option>
                  {airports.map((ap) => (
                    <option key={ap.id} value={ap.code} className="bg-white text-slate-800">
                      {ap.city} ({ap.code}) - {ap.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
 
            {/* Swap Button */}
            <div className="flex items-center justify-center py-1 lg:py-0 shrink-0">
              <button
                onClick={handleSwap}
                type="button"
                className="bg-slate-50 hover:bg-blue-600 hover:text-white text-slate-550 p-2.5 rounded-lg border border-slate-200 transition-all duration-300 shadow-sm transform active:scale-95 cursor-pointer"
                title="Đổi chiều bay"
              >
                <ArrowUpDown className="h-4.5 w-4.5" />
              </button>
            </div>
 
            {/* Bay đến (Arrival Airport) */}
            <div className="flex-1 min-w-0 bg-slate-50 hover:bg-slate-100/70 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px]">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Bay đến</span>
              <div className="flex items-center gap-2 mt-0.5 min-w-0">
                <PlaneLanding className="h-4 w-4 text-slate-500 shrink-0" />
                <select
                  value={toAirport}
                  onChange={(e) => setToAirport(e.target.value)}
                  className="w-full bg-transparent border-none text-slate-800 text-sm font-bold focus:ring-0 outline-none p-0 appearance-none cursor-pointer truncate"
                >
                  <option value="" className="bg-white text-slate-400">Chọn sân bay đến...</option>
                  {airports.map((ap) => (
                    <option key={ap.id} value={ap.code} className="bg-white text-slate-800">
                      {ap.city} ({ap.code}) - {ap.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
 
            {/* Ngày bay */}
            <div className="flex-1 min-w-0 bg-slate-50 hover:bg-slate-100/70 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px]">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Ngày bay</span>
              <div className="grid grid-cols-2 gap-2 mt-0.5 items-center w-full min-w-0">
                
                {/* Outbound Date */}
                <div className="relative min-w-0 w-full">
                  {focusedDate ? (
                    <input
                      type="date"
                      value={date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDate(e.target.value)}
                      onBlur={() => setFocusedDate(false)}
                      className="w-full bg-transparent border-none text-slate-800 text-xs font-bold focus:ring-0 outline-none p-0 cursor-pointer"
                      autoFocus
                    />
                  ) : (
                    <div
                      onClick={() => setFocusedDate(true)}
                      className="w-full bg-transparent text-slate-800 text-xs font-bold cursor-pointer min-h-[16px] flex items-center select-none whitespace-nowrap overflow-hidden text-ellipsis w-full block"
                    >
                      {date ? formatDisplayDate(date) : <span className="text-slate-400 font-medium truncate block w-full">Chọn ngày đi</span>}
                    </div>
                  )}
                </div>
 
                {/* Return Date */}
                {tripType === 'roundtrip' ? (
                  <div className="relative border-l border-slate-200 pl-2 min-w-0 w-full">
                    {focusedReturnDate ? (
                      <input
                        type="date"
                        value={returnDate}
                        min={date || new Date().toISOString().split('T')[0]}
                        onChange={(e) => setReturnDate(e.target.value)}
                        onBlur={() => setFocusedReturnDate(false)}
                        className="w-full bg-transparent border-none text-slate-800 text-xs font-bold focus:ring-0 outline-none p-0 cursor-pointer"
                        autoFocus
                      />
                    ) : (
                      <div
                        onClick={() => setFocusedReturnDate(true)}
                        className="w-full bg-transparent text-slate-800 text-xs font-bold cursor-pointer min-h-[16px] flex items-center select-none whitespace-nowrap overflow-hidden text-ellipsis w-full block"
                      >
                        {returnDate ? formatDisplayDate(returnDate) : <span className="text-slate-400 font-medium truncate block w-full">Chọn ngày về</span>}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 font-bold border-l border-slate-200 pl-2 select-none uppercase tracking-wide truncate w-full block">
                    Một chiều
                  </div>
                )}
                
              </div>
            </div>
 
            {/* Hành khách Popover selection */}
            <div ref={passengerRef} className="flex-1 min-w-0 relative flex flex-col justify-center">
              <button
                type="button"
                onClick={() => setShowPassengers(!showPassengers)}
                className="w-full text-left bg-slate-55/40 bg-slate-50 hover:bg-slate-100 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px] cursor-pointer"
              >
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Hành khách</span>
                <div className="flex items-center gap-1.5 mt-0.5 text-slate-800 font-bold text-xs truncate">
                  <Users className="h-4.5 w-4.5 text-slate-500 shrink-0" />
                  <span className="truncate">{getPassengerText()}</span>
                </div>
              </button>
 
              {/* Passenger Counter Popover */}
              {showPassengers && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 p-4 rounded-2xl shadow-2xl z-50 space-y-4 text-slate-800 animate-in fade-in zoom-in-95 duration-150">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Chọn hành khách</h4>
                  
                  {/* Adults Counter */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-extrabold text-slate-800 block">Người lớn</span>
                      <span className="text-[10px] text-slate-400 font-semibold block">Từ 18 tuổi trở lên</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={adults <= 1}
                        onClick={() => setAdults(adults - 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-black text-slate-800 w-5 text-center">{adults}</span>
                      <button
                        type="button"
                        onClick={() => setAdults(adults + 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
 
                  {/* Children Counter */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-xs font-extrabold text-slate-800 block">Trẻ em</span>
                      <span className="text-[10px] text-slate-400 font-semibold block">Dưới 18 tuổi</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={children <= 0}
                        onClick={() => setChildren(children - 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-black text-slate-800 w-5 text-center">{children}</span>
                      <button
                        type="button"
                        onClick={() => setChildren(children + 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
 
            {/* Blue Search Button */}
            <div className="shrink-0 flex items-stretch">
              <button
                type="submit"
                className="w-full min-h-[56px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-7 rounded-xl transition-all duration-300 shadow-md hover:shadow-blue-500/25 flex items-center justify-center gap-2 active:scale-97 cursor-pointer text-xs sm:text-sm"
              >
                <Search className="h-4.5 w-4.5" />
                <span>Tìm kiếm</span>
              </button>
            </div>

            </div>
          </form>
        ) : (
          <form onSubmit={handleHotelSubmit} className="w-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xl p-2 sm:p-3 animate-in slide-in-from-top-1.5 duration-200">
            <div className="flex flex-col lg:flex-row items-stretch gap-2 w-full">
              
              {/* Điểm đến */}
              <div className="flex-1 min-w-0 bg-slate-50 hover:bg-slate-100/70 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px]">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Điểm đến</span>
                <div className="flex items-center gap-2 mt-0.5 min-w-0">
                  <MapPin className="h-4 w-4 text-slate-500 shrink-0" />
                  <select
                    value={hotelCity}
                    onChange={(e) => setHotelCity(e.target.value)}
                    className="w-full bg-transparent border-none text-slate-800 text-sm font-bold focus:ring-0 outline-none p-0 appearance-none cursor-pointer truncate"
                  >
                    <option value="TP. Hồ Chí Minh" className="bg-white text-slate-800">TP. Hồ Chí Minh</option>
                    <option value="Hà Nội" className="bg-white text-slate-800">Hà Nội</option>
                    <option value="Đà Nẵng" className="bg-white text-slate-800">Đà Nẵng</option>
                    <option value="Phú Quốc" className="bg-white text-slate-800">Phú Quốc</option>
                    <option value="Nha Trang" className="bg-white text-slate-800">Nha Trang</option>
                  </select>
                </div>
              </div>

              {/* Ngày nhận / trả phòng */}
              <div className="flex-1 min-w-0 bg-slate-50 hover:bg-slate-100/70 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px]">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Thời gian lưu trú</span>
                <div className="grid grid-cols-2 gap-2 mt-0.5 items-center w-full min-w-0">
                  <div className="relative min-w-0 w-full">
                    <span className="text-[9px] text-slate-500 font-bold block mb-0.5">Nhận phòng</span>
                    <input
                      type="date"
                      value={checkInDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full bg-transparent border-none text-slate-800 text-xs font-bold focus:ring-0 outline-none p-0 cursor-pointer"
                    />
                  </div>
                  <div className="relative border-l border-slate-200 pl-2 min-w-0 w-full">
                    <span className="text-[9px] text-slate-500 font-bold block mb-0.5">Trả phòng</span>
                    <input
                      type="date"
                      value={checkOutDate}
                      min={checkInDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full bg-transparent border-none text-slate-800 text-xs font-bold focus:ring-0 outline-none p-0 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Khách & Phòng */}
              <div ref={hotelGuestRef} className="flex-1 min-w-0 relative flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => setShowHotelGuests(!showHotelGuests)}
                  className="w-full text-left bg-slate-50 hover:bg-slate-100 transition-colors rounded-xl border border-slate-200/60 p-2 px-3.5 flex flex-col justify-center min-h-[56px] cursor-pointer"
                >
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Khách & Phòng</span>
                  <div className="flex items-center gap-1.5 mt-0.5 text-slate-800 font-bold text-xs truncate">
                    <Users className="h-4.5 w-4.5 text-slate-500 shrink-0" />
                    <span className="truncate">{hotelAdults + hotelChildren} Khách, {hotelRooms} Phòng</span>
                  </div>
                </button>

                {showHotelGuests && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 p-4 rounded-2xl shadow-2xl z-50 space-y-4 text-slate-800 animate-in fade-in zoom-in-95 duration-150">
                    <h4 className="text-xs font-black text-slate-550 uppercase tracking-wider border-b border-slate-100 pb-2">Số khách & Phòng</h4>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-extrabold text-slate-800 block">Người lớn</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={hotelAdults <= 1}
                          onClick={() => setHotelAdults(hotelAdults - 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-black text-slate-800 w-5 text-center">{hotelAdults}</span>
                        <button
                          type="button"
                          onClick={() => setHotelAdults(hotelAdults + 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-xs font-extrabold text-slate-800 block">Trẻ em</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={hotelChildren <= 0}
                          onClick={() => setHotelChildren(hotelChildren - 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-black text-slate-800 w-5 text-center">{hotelChildren}</span>
                        <button
                          type="button"
                          onClick={() => setHotelChildren(hotelChildren + 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-xs font-extrabold text-slate-800 block">Số phòng</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={hotelRooms <= 1}
                          onClick={() => setHotelRooms(hotelRooms - 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-black text-slate-800 w-5 text-center">{hotelRooms}</span>
                        <button
                          type="button"
                          onClick={() => setHotelRooms(hotelRooms + 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-200 transition-colors cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Tìm kiếm */}
              <div className="shrink-0 flex items-stretch">
                <button
                  type="submit"
                  className="w-full min-h-[56px] bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-7 rounded-xl transition-all duration-300 shadow-md hover:shadow-blue-500/25 flex items-center justify-center gap-2 active:scale-97 cursor-pointer text-xs sm:text-sm"
                >
                  <Search className="h-4.5 w-4.5" />
                  <span>Tìm khách sạn</span>
                </button>
              </div>

            </div>
          </form>
        )}
      </div>
    </div>
  );
}
