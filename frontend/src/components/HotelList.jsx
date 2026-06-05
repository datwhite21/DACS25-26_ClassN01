import React from 'react';
import { Star, MapPin, Coffee, Wifi, Sparkles, ChevronLeft, ArrowRight } from 'lucide-react';

export default function HotelList({ hotels, searchParams, onSelectHotel, onBack }) {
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

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const renderStars = (count) => {
    return Array.from({ length: count }).map((_, i) => (
      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
    ));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-900">
        <div className="space-y-1">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-white transition-colors mb-2 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Quay lại tìm kiếm
          </button>
          <h2 className="text-2xl font-black text-white">Khách sạn tại {city}</h2>
          <p className="text-xs text-slate-400 font-semibold flex items-center gap-1.5 flex-wrap">
            <span>{new Date(checkIn).toLocaleDateString('vi-VN')}</span>
            <ArrowRight className="h-3 w-3 text-slate-500" />
            <span>{new Date(checkOut).toLocaleDateString('vi-VN')}</span>
            <span className="text-slate-600">•</span>
            <span className="text-indigo-400">{nights} đêm</span>
            <span className="text-slate-600">•</span>
            <span>{rooms} phòng, {adults + children} khách</span>
          </p>
        </div>
      </div>

      {/* Hotel list */}
      {hotels.length === 0 ? (
        <div className="py-20 text-center glass-panel rounded-3xl p-8 border-slate-800">
          <p className="text-slate-400 font-semibold text-sm">Không tìm thấy khách sạn nào tại khu vực này.</p>
          <button
            onClick={onBack}
            className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors"
          >
            Thay đổi tìm kiếm
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {hotels.map((h) => {
            const totalPrice = h.averagePrice * nights * rooms;
            return (
              <div key={h.id} className="glass-panel rounded-3xl overflow-hidden shadow-xl border-slate-800 hover:border-slate-700/80 transition-all duration-300 grid grid-cols-1 md:grid-cols-3">
                {/* Hotel Image */}
                <div className="h-52 md:h-full relative overflow-hidden">
                  <img
                    src={h.imageUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'}
                    alt={h.name}
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-indigo-600 text-white font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg shadow-md flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    <span>Nổi bật</span>
                  </div>
                </div>

                {/* Hotel details */}
                <div className="p-6 md:col-span-2 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    {/* Stars and name */}
                    <div className="flex items-center gap-1.5">
                      <div className="flex">{renderStars(h.stars)}</div>
                      <span className="text-[10px] text-slate-500 font-bold">• Khách sạn 5 sao</span>
                    </div>

                    <h3 className="text-lg font-black text-white tracking-tight hover:text-indigo-300 transition-colors cursor-pointer" onClick={() => onSelectHotel(h)}>
                      {h.name}
                    </h3>

                    {/* Address */}
                    <p className="text-xs text-slate-400 flex items-start gap-1">
                      <MapPin className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span>{h.address}</span>
                    </p>

                    {/* Description */}
                    <p className="text-xs text-slate-500 leading-relaxed truncate-3-lines">
                      {h.description}
                    </p>

                    {/* Amenities badges */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-950/40 text-slate-400 border border-slate-800 px-2.5 py-1 rounded-lg">
                        <Wifi className="h-3.5 w-3.5 text-indigo-400" />
                        Wifi miễn phí
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-950/40 text-slate-400 border border-slate-800 px-2.5 py-1 rounded-lg">
                        <Coffee className="h-3.5 w-3.5 text-indigo-400" />
                        Ăn sáng miễn phí
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                        Dịch vụ đón sân bay
                      </span>
                    </div>
                  </div>

                  {/* Pricing and Action row */}
                  <div className="flex items-end justify-between border-t border-slate-900 pt-4 mt-auto">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Giá mỗi đêm từ</span>
                      <span className="text-base font-black text-emerald-450 block">{formatPrice(h.averagePrice)}</span>
                      <span className="text-[10px] text-slate-400 block font-semibold mt-1">
                        Tổng tiền: <strong className="text-white">{formatPrice(totalPrice)}</strong> ({nights} đêm, {rooms} phòng)
                      </span>
                    </div>

                    <button
                      onClick={() => onSelectHotel(h)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs py-2.5 px-5 rounded-xl transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-500/25 cursor-pointer"
                    >
                      Đặt phòng ngay
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
