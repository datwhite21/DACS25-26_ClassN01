import React, { useState, useEffect } from 'react';
import { Plane, Calendar, Users, Clock, AlertCircle, ChevronLeft, X, ShoppingBag, ArrowRight } from 'lucide-react';

export default function FlightList({ flights, searchParams, onSelectFlight, onBack }) {
  const { from, to, date, returnDate, adults = 1, children = 0 } = searchParams;

  // State filters & sorting
  const [stopsFilter, setStopsFilter] = useState('ANY'); // ANY, DIRECT, 1_STOP
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [activeTab, setActiveTab] = useState('BEST'); // BEST, CHEAPEST, FASTEST
  const [detailModalFlight, setDetailModalFlight] = useState(null);

  // Get unique airlines list from flights
  const uniqueAirlines = Array.from(new Set(flights.map(f => f.airline)));

  // Initialize selected airlines to all available
  useEffect(() => {
    setSelectedAirlines(uniqueAirlines);
  }, [flights]);

  const handleAirlineToggle = (airline) => {
    if (selectedAirlines.includes(airline)) {
      setSelectedAirlines(selectedAirlines.filter(a => a !== airline));
    } else {
      setSelectedAirlines([...selectedAirlines, airline]);
    }
  };

  const getDurationMinutes = (departure, arrival) => {
    return Math.floor((new Date(arrival) - new Date(departure)) / 60000);
  };

  const getDurationString = (departure, arrival) => {
    const diffMins = getDurationMinutes(departure, arrival);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours} giờ ${mins} phút`;
  };

  // Filtered & Sorted Flights
  const getProcessedFlights = () => {
    let result = [...flights];

    // Filter by Airlines
    result = result.filter(f => selectedAirlines.includes(f.airline));

    // Sort by Tab
    if (activeTab === 'CHEAPEST') {
      result.sort((a, b) => a.price - b.price);
    } else if (activeTab === 'FASTEST') {
      result.sort((a, b) => {
        if (a.isRoundtrip && b.isRoundtrip) {
          const durationA = getDurationMinutes(a.outbound.departureTime, a.outbound.arrivalTime) + getDurationMinutes(a.inbound.departureTime, a.inbound.arrivalTime);
          const durationB = getDurationMinutes(b.outbound.departureTime, b.outbound.arrivalTime) + getDurationMinutes(b.inbound.departureTime, b.inbound.arrivalTime);
          return durationA - durationB;
        }
        return getDurationMinutes(a.departureTime, a.arrivalTime) - getDurationMinutes(b.departureTime, b.arrivalTime);
      });
    } else if (activeTab === 'BEST') {
      // Best: sort by price * duration index
      result.sort((a, b) => {
        let scoreA, scoreB;
        if (a.isRoundtrip) {
          const durationA = getDurationMinutes(a.outbound.departureTime, a.outbound.arrivalTime) + getDurationMinutes(a.inbound.departureTime, a.inbound.arrivalTime);
          scoreA = a.price * durationA;
        } else {
          scoreA = a.price * getDurationMinutes(a.departureTime, a.arrivalTime);
        }

        if (b.isRoundtrip) {
          const durationB = getDurationMinutes(b.outbound.departureTime, b.outbound.arrivalTime) + getDurationMinutes(b.inbound.departureTime, b.inbound.arrivalTime);
          scoreB = b.price * durationB;
        } else {
          scoreB = b.price * getDurationMinutes(b.departureTime, b.arrivalTime);
        }

        return scoreA - scoreB;
      });
    }

    return result;
  };

  const processedFlights = getProcessedFlights();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
  };

  const getMinPriceForStop = () => {
    if (flights.length === 0) return 0;
    return Math.min(...flights.map(f => f.price));
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Search Header Summary */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button
            onClick={onBack}
            className="p-2.5 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-xl transition-all border border-slate-200 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 font-extrabold text-lg text-slate-800">
              <span>Sân bay {from}</span>
              <Plane className="h-4 w-4 text-blue-600 rotate-90 sm:rotate-45 shrink-0" />
              <span>Sân bay {to}</span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-1.5">
              <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                {formatDate(date)} {returnDate ? `- ${formatDate(returnDate)} (Khứ hồi)` : '(Một chiều)'}
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                <Users className="h-3.5 w-3.5 text-blue-600" />
                {adults} Người lớn{children > 0 ? `, ${children} Trẻ em` : ''}
              </span>
            </div>
          </div>
        </div>
        <div className="text-xs font-black px-4 py-2 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl uppercase tracking-wider">
          Tìm thấy {flights.length} lựa chọn
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Column: Filters (Bộ lọc) */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-3xl p-5 space-y-6 shadow-sm">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <h3 className="font-extrabold text-slate-800 text-xs sm:text-sm uppercase tracking-wider">Bộ lọc</h3>
            <span className="text-[10px] text-slate-400 font-bold">Hiển thị {processedFlights.length} kết quả</span>
          </div>

          {/* Stops Filter */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Điểm dừng</h4>
            <div className="space-y-2 text-xs sm:text-sm text-slate-600">
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="stops"
                    checked={stopsFilter === 'ANY'}
                    onChange={() => setStopsFilter('ANY')}
                    className="accent-blue-600 bg-white border-slate-300 w-4 h-4"
                  />
                  <span className="text-sm text-slate-700 font-semibold group-hover:text-blue-600 transition-colors">Bất kỳ</span>
                </div>
                <span className="text-[10px] text-slate-500 font-black">{formatPrice(getMinPriceForStop())}</span>
              </label>
              <label className="flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="stops"
                    checked={stopsFilter === 'DIRECT'}
                    onChange={() => setStopsFilter('DIRECT')}
                    className="accent-blue-600 bg-white border-slate-300 w-4 h-4"
                  />
                  <span className="text-sm text-slate-700 font-semibold group-hover:text-blue-600 transition-colors">Bay trực tiếp</span>
                </div>
                <span className="text-[10px] text-slate-500 font-black">{formatPrice(getMinPriceForStop())}</span>
              </label>
            </div>
          </div>

          {/* Airline Checkboxes Filter */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Hãng hàng không</h4>
            <div className="space-y-2.5 text-xs sm:text-sm">
              {uniqueAirlines.map(airlineName => (
                <label key={airlineName} className="flex items-center gap-2.5 cursor-pointer text-slate-600 hover:text-blue-600 transition-colors group">
                  <input
                    type="checkbox"
                    checked={selectedAirlines.includes(airlineName)}
                    onChange={() => handleAirlineToggle(airlineName)}
                    className="rounded bg-white border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                  />
                  <span className="text-sm font-semibold">{airlineName}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Sorting Tabs & Flight list */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Sorting Tabs Bar */}
          <div className="grid grid-cols-3 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/60 shadow-inner">
            <button
              onClick={() => setActiveTab('BEST')}
              className={`py-2 px-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'BEST'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tốt nhất ℹ️
            </button>
            <button
              onClick={() => setActiveTab('CHEAPEST')}
              className={`py-2 px-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'CHEAPEST'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Rẻ nhất
            </button>
            <button
              onClick={() => setActiveTab('FASTEST')}
              className={`py-2 px-3 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'FASTEST'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Nhanh nhất
            </button>
          </div>

          {/* Cards List */}
          {processedFlights.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center shadow-sm">
              <AlertCircle className="h-8 w-8 text-slate-400 mb-3" />
              <h3 className="text-lg font-bold text-slate-800 mb-1">Không tìm thấy chuyến bay</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Thử tắt các bộ lọc hoặc thay đổi hãng hàng không để hiển thị thêm kết quả.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {processedFlights.map((flight) => (
                <div
                  key={flight.id}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-3xl p-5 hover:shadow-lg transition-all duration-300 group relative overflow-hidden shadow-sm"
                >
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-blue-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                    
                    {/* Airline and Flight number */}
                    <div className="space-y-1.5">
                      <div className="font-extrabold text-slate-800 text-base group-hover:text-blue-600 transition-colors">
                        {flight.airline}
                      </div>
                      <div className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200/50 rounded inline-block uppercase tracking-wider">
                        {flight.flightNumber}
                      </div>
                      {flight.isRoundtrip && (
                        <div className="block mt-1">
                          <span className="text-[9px] text-orange-600 font-extrabold bg-orange-50 border border-orange-100 px-2 py-0.5 rounded uppercase tracking-wide">
                            Khứ hồi
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Timeline & Duration */}
                    <div className="md:col-span-2 space-y-4">
                      {flight.isRoundtrip ? (
                        <>
                          {/* Outbound Row */}
                          <div className="flex items-center justify-between gap-4">
                            <div className="w-[60px] text-left">
                              <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wider block">Chiều đi</span>
                              <span className="text-sm font-extrabold text-slate-800">{formatTime(flight.outbound.departureTime)}</span>
                              <span className="text-[10px] text-slate-500 block truncate font-medium">{flight.outbound.departureAirport.code}</span>
                            </div>
                            
                            <div className="flex-1 flex flex-col items-center px-1">
                              <span className="text-[8px] text-slate-500 font-semibold mb-0.5 flex items-center gap-0.5">
                                <Clock className="h-2.5 w-2.5 shrink-0" />
                                {getDurationString(flight.outbound.departureTime, flight.outbound.arrivalTime)}
                              </span>
                              <div className="relative w-full flex items-center justify-center my-0.5">
                                <div className="absolute inset-x-0 h-[1px] bg-slate-200"></div>
                                <div className="relative z-10 bg-white px-1.5 text-slate-400 group-hover:text-blue-500 transition-colors border border-slate-150 rounded-full p-0.5">
                                  <Plane className="h-3 w-3 transform rotate-90" />
                                </div>
                              </div>
                              <span className="text-[8px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 rounded font-bold uppercase tracking-wide">Bay thẳng</span>
                            </div>

                            <div className="w-[60px] text-right">
                              <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wider block opacity-0">Chiều đi</span>
                              <span className="text-sm font-extrabold text-slate-800">{formatTime(flight.outbound.arrivalTime)}</span>
                              <span className="text-[10px] text-slate-500 block truncate font-medium">{flight.outbound.arrivalAirport.code}</span>
                            </div>
                          </div>

                          {/* Inbound Row */}
                          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2.5">
                            <div className="w-[60px] text-left">
                              <span className="text-[9px] text-purple-600 font-bold uppercase tracking-wider block">Chiều về</span>
                              <span className="text-sm font-extrabold text-slate-800">{formatTime(flight.inbound.departureTime)}</span>
                              <span className="text-[10px] text-slate-500 block truncate font-medium">{flight.inbound.departureAirport.code}</span>
                            </div>
                            
                            <div className="flex-1 flex flex-col items-center px-1">
                              <span className="text-[8px] text-slate-500 font-semibold mb-0.5 flex items-center gap-0.5">
                                <Clock className="h-2.5 w-2.5 shrink-0" />
                                {getDurationString(flight.inbound.departureTime, flight.inbound.arrivalTime)}
                              </span>
                              <div className="relative w-full flex items-center justify-center my-0.5">
                                <div className="absolute inset-x-0 h-[1px] bg-slate-200"></div>
                                <div className="relative z-10 bg-white px-1.5 text-slate-400 group-hover:text-purple-500 transition-colors border border-slate-150 rounded-full p-0.5">
                                  <Plane className="h-3 w-3 transform -rotate-90" />
                                </div>
                              </div>
                              <span className="text-[8px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 rounded font-bold uppercase tracking-wide">Bay thẳng</span>
                            </div>

                            <div className="w-[60px] text-right">
                              <span className="text-[9px] text-purple-600 font-bold uppercase tracking-wider block opacity-0">Chiều về</span>
                              <span className="text-sm font-extrabold text-slate-800">{formatTime(flight.inbound.arrivalTime)}</span>
                              <span className="text-[10px] text-slate-500 block truncate font-medium">{flight.inbound.arrivalAirport.code}</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        /* One-way Layout */
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="text-lg font-extrabold text-slate-800">{formatTime(flight.departureTime)}</div>
                            <div className="text-xs text-slate-500 font-semibold">{flight.departureAirport.code} &bull; Sân bay {flight.departureAirport.city}</div>
                          </div>

                          <div className="flex-1 flex flex-col items-center px-2">
                            <span className="text-[10px] text-slate-500 font-semibold mb-0.5 flex items-center gap-1">
                              <Clock className="h-3 w-3 shrink-0" />
                              {getDurationString(flight.departureTime, flight.arrivalTime)}
                            </span>
                            <div className="relative w-full flex items-center justify-center my-1.5">
                              <div className="absolute inset-x-0 h-[1px] bg-slate-200"></div>
                              <div className="relative z-10 bg-white px-1.5 text-slate-400 group-hover:text-blue-500 transition-colors border border-slate-150 rounded-full p-0.5">
                                <Plane className="h-3.5 w-3.5 transform rotate-90" />
                              </div>
                            </div>
                            <span className="text-[9px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded font-extrabold uppercase tracking-wide">Bay thẳng</span>
                          </div>

                          <div className="text-right">
                            <div className="text-lg font-extrabold text-slate-800">{formatTime(flight.arrivalTime)}</div>
                            <div className="text-xs text-slate-500 font-semibold">{flight.arrivalAirport.code} &bull; Sân bay {flight.arrivalAirport.city}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Price and Action Buttons */}
                    <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <div className="text-left md:text-right">
                        <div className="text-[10px] text-slate-400 font-semibold">Deluxe tổng từ</div>
                        <div className="text-xl font-black text-blue-600 group-hover:text-blue-700 transition-colors">
                          {formatPrice(flight.price)}
                        </div>
                        <div className="text-[9px] text-slate-500 font-semibold mt-0.5">
                          Còn {flight.availableSeats} vé trống
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setDetailModalFlight(flight)}
                          className="bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 font-bold py-2 px-3 rounded-xl text-xs border border-slate-200 transition-all cursor-pointer"
                        >
                          Chi tiết
                        </button>
                        <button
                          onClick={() => onSelectFlight(flight)}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all active:scale-95 shadow-md shadow-blue-500/10 cursor-pointer"
                        >
                          Chọn vé
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FLIGHT DETAIL MODAL */}
      {detailModalFlight && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl relative border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="font-extrabold text-slate-850 text-base sm:text-lg">
                  {detailModalFlight.isRoundtrip ? `Hành trình khứ hồi đi ${detailModalFlight.outbound.arrivalAirport.city}` : `Chuyến bay tới ${detailModalFlight.arrivalAirport.city} của bạn`}
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 flex flex-wrap gap-x-2 gap-y-1">
                  <span className="font-semibold text-emerald-600">Bay thẳng</span>
                  <span>&bull;</span>
                  {detailModalFlight.isRoundtrip ? (
                    <span>Đi: {getDurationString(detailModalFlight.outbound.departureTime, detailModalFlight.outbound.arrivalTime)} | Về: {getDurationString(detailModalFlight.inbound.departureTime, detailModalFlight.inbound.arrivalTime)}</span>
                  ) : (
                    <span>{getDurationString(detailModalFlight.departureTime, detailModalFlight.arrivalTime)}</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => setDetailModalFlight(null)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-800 rounded-lg transition-colors border border-slate-200 cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              
              {detailModalFlight.isRoundtrip ? (
                <div className="space-y-6">
                  {/* Outbound timeline */}
                  <div className="space-y-3">
                    <span className="text-xs font-black text-blue-600 uppercase tracking-widest block border-b border-slate-100 pb-1">Chiều đi (Outbound)</span>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1.5 shrink-0 shadow-sm shadow-blue-500/20"></div>
                        <div>
                          <span className="text-xs text-slate-500 block font-semibold">{formatDate(detailModalFlight.outbound.departureTime)} - {formatTime(detailModalFlight.outbound.departureTime)}</span>
                          <strong className="text-sm text-slate-800 block mt-0.5">{detailModalFlight.outbound.departureAirport.code} &bull; {detailModalFlight.outbound.departureAirport.name}</strong>
                          <span className="text-xs text-slate-500">Thành phố: {detailModalFlight.outbound.departureAirport.city}</span>
                        </div>
                      </div>
                      
                      <div className="pl-[11px] border-l-2 border-slate-200 border-dashed h-6 my-1 ml-1 flex items-center gap-3">
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider ml-3">{detailModalFlight.airline} ({detailModalFlight.outbound.flightNumber})</span>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1.5 shrink-0 shadow-sm shadow-blue-500/20"></div>
                        <div>
                          <span className="text-xs text-slate-500 block font-semibold">{formatDate(detailModalFlight.outbound.arrivalTime)} - {formatTime(detailModalFlight.outbound.arrivalTime)}</span>
                          <strong className="text-sm text-slate-800 block mt-0.5">{detailModalFlight.outbound.arrivalAirport.code} &bull; {detailModalFlight.outbound.arrivalAirport.name}</strong>
                          <span className="text-xs text-slate-500">Thành phố: {detailModalFlight.outbound.arrivalAirport.city}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Inbound timeline */}
                  <div className="space-y-3">
                    <span className="text-xs font-black text-purple-600 uppercase tracking-widest block border-b border-slate-100 pb-1">Chiều về (Inbound)</span>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-purple-600 mt-1.5 shrink-0 shadow-sm shadow-purple-500/20"></div>
                        <div>
                          <span className="text-xs text-slate-500 block font-semibold">{formatDate(detailModalFlight.inbound.departureTime)} - {formatTime(detailModalFlight.inbound.departureTime)}</span>
                          <strong className="text-sm text-slate-800 block mt-0.5">{detailModalFlight.inbound.departureAirport.code} &bull; {detailModalFlight.inbound.departureAirport.name}</strong>
                          <span className="text-xs text-slate-500">Thành phố: {detailModalFlight.inbound.departureAirport.city}</span>
                        </div>
                      </div>
                      
                      <div className="pl-[11px] border-l-2 border-slate-200 border-dashed h-6 my-1 ml-1 flex items-center gap-3">
                        <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider ml-3">{detailModalFlight.airline} ({detailModalFlight.inbound.flightNumber})</span>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-2.5 h-2.5 rounded-full bg-purple-600 mt-1.5 shrink-0 shadow-sm shadow-purple-500/20"></div>
                        <div>
                          <span className="text-xs text-slate-500 block font-semibold">{formatDate(detailModalFlight.inbound.arrivalTime)} - {formatTime(detailModalFlight.inbound.arrivalTime)}</span>
                          <strong className="text-sm text-slate-800 block mt-0.5">{detailModalFlight.inbound.arrivalAirport.code} &bull; {detailModalFlight.inbound.arrivalAirport.name}</strong>
                          <span className="text-xs text-slate-500">Thành phố: {detailModalFlight.inbound.arrivalAirport.city}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* One-way timeline */
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1.5 shrink-0 shadow-sm shadow-blue-500/20"></div>
                    <div>
                      <span className="text-xs text-slate-500 block font-semibold">{formatDate(detailModalFlight.departureTime)} - {formatTime(detailModalFlight.departureTime)}</span>
                      <strong className="text-sm text-slate-800 block mt-0.5">{detailModalFlight.departureAirport.code} &bull; {detailModalFlight.departureAirport.name}</strong>
                      <span className="text-xs text-slate-500">Thành phố: {detailModalFlight.departureAirport.city}</span>
                    </div>
                  </div>

                  <div className="pl-[11px] border-l-2 border-slate-200 border-dashed h-8 my-1 ml-1 flex items-center gap-3">
                    <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider ml-3">{detailModalFlight.airline} ({detailModalFlight.flightNumber})</span>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1.5 shrink-0 shadow-sm shadow-blue-500/20"></div>
                    <div>
                      <span className="text-xs text-slate-500 block font-semibold">{formatDate(detailModalFlight.arrivalTime)} - {formatTime(detailModalFlight.arrivalTime)}</span>
                      <strong className="text-sm text-slate-800 block mt-0.5">{detailModalFlight.arrivalAirport.code} &bull; {detailModalFlight.arrivalAirport.name}</strong>
                      <span className="text-xs text-slate-500">Thành phố: {detailModalFlight.arrivalAirport.city}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Baggage allowance */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3.5">
                <h4 className="text-xs font-black text-slate-650 uppercase tracking-wider">Hành lý tiêu chuẩn (Mỗi chặng)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex gap-3">
                    <ShoppingBag className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-extrabold text-slate-800 block">1 hành lý cabin xách tay</span>
                      <span className="text-[11px] text-slate-500">Kích thước 23x36x56cm &bull; Tối đa 7 kg</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <ShoppingBag className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs font-extrabold text-slate-800 block">1 hành lý ký gửi</span>
                      <span className="text-[11px] text-slate-500">Khối lượng tối đa 20 kg</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 text-[10px] text-emerald-600 font-bold uppercase flex items-center gap-1.5">
                  <span className="bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded">Đã bao gồm</span>
                  <span>Không mất phí dịch vụ bổ sung</span>
                </div>
              </div>

              {/* Conditions / Ticket rules */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-650 uppercase tracking-wider">Điều kiện vé tiêu chuẩn</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    <span>Cho phép hủy vé (có tính phí)</span>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    <span>Cho phép đổi ngày bay/đổi chuyến</span>
                  </div>
                </div>
              </div>

              {/* Price detail block */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">Giá tổng cộng</span>
                  <span className="text-2xl font-black text-blue-600">{formatPrice(detailModalFlight.price)}</span>
                </div>
                <button
                  onClick={() => {
                    onSelectFlight(detailModalFlight);
                    setDetailModalFlight(null);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 px-6 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/10 flex items-center gap-1.5 active:scale-97 cursor-pointer"
                >
                  <span>Tiếp tục đặt vé</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
