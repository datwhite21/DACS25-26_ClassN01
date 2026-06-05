import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plane, User, Phone, Mail, CreditCard, ChevronLeft, CheckCircle2, Ticket, Printer, ShieldCheck, Armchair, AlertCircle, ShoppingBag, Luggage, BadgeCheck, Globe, Calendar, Download } from 'lucide-react';


export default function CheckoutForm({ flight, searchParams, currentUser, onOpenAuth, onBack, onBookingSuccess }) {
  const { adults = 1, children = 0 } = searchParams;
  const passengers = adults + children;

  // Steps:
  // 1: Choose Ticket Type (Eco/Deluxe/Skyboss)
  // 2: Contact Info
  // 3: Passenger Info (Adults & Children details)
  // 4: Additional Baggage
  // 5: Seat Selection (With outbound/inbound tab for roundtrip)
  // 6: Payment Simulator (Card or QR)
  // 7: Success Boarding Pass (With double boarding passes for roundtrip)
  const [step, setStep] = useState(1);

  // Checkout States
  const [ticketType, setTicketType] = useState('DELUXE'); // ECO, DELUXE, SKYBOSS
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+84');
  const [email, setEmail] = useState('');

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
        } else if (rawPhone.startsWith('+1')) {
          setPhonePrefix('+1');
          setPhone(rawPhone.replace('+1', '').trim());
        } else if (rawPhone.startsWith('+44')) {
          setPhonePrefix('+44');
          setPhone(rawPhone.replace('+44', '').trim());
        } else if (rawPhone.startsWith('+81')) {
          setPhonePrefix('+81');
          setPhone(rawPhone.replace('+81', '').trim());
        } else {
          if (rawPhone.startsWith('0')) {
            setPhonePrefix('+84');
            setPhone(rawPhone.substring(1));
          } else {
            setPhone(rawPhone);
          }
        }
      }
    }
  }, [currentUser]);

  // Passenger Info States
  const [passengerDetails, setPassengerDetails] = useState([]);

  useEffect(() => {
    const list = [];
    // Populate adults
    for (let i = 0; i < adults; i++) {
      list.push({
        passengerType: 'ADULT',
        gender: 'MALE',
        firstName: '',
        lastName: '',
        dob: '',
        nationality: 'Việt Nam',
        passportNumber: '',
        passportExpiry: ''
      });
    }
    // Populate children
    for (let i = 0; i < children; i++) {
      list.push({
        passengerType: 'CHILD',
        gender: 'MALE',
        firstName: '',
        lastName: '',
        dob: '',
        nationality: 'Việt Nam',
        guardianName: '',
        guardianDocNumber: '',
        guardianDocExpiry: ''
      });
    }
    setPassengerDetails(list);
    setSelectedSeats(new Array(adults + children).fill(null));
    setSelectedSeatsReturn(new Array(adults + children).fill(null));
    setActivePassengerIndex(0);
  }, [adults, children]);

  const updatePassenger = (index, field, value) => {
    setPassengerDetails(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Baggage States
  const [outboundBaggage, setOutboundBaggage] = useState(0); // 0, 20, 30, 40
  const [inboundBaggage, setInboundBaggage] = useState(0); // 0, 20, 30, 40
  const [activeBaggageTab, setActiveBaggageTab] = useState('outbound'); // outbound | inbound

  const BAGGAGE_PRICES = {
    0: 0,
    20: 518400,
    30: 777600,
    40: 1033560
  };

  const getBaggageTotalPrice = () => {
    const outPrice = BAGGAGE_PRICES[outboundBaggage] || 0;
    const inPrice = flight.isRoundtrip ? (BAGGAGE_PRICES[inboundBaggage] || 0) : 0;
    return outPrice + inPrice;
  };

  // Seat Selection States
  const [selectedSeats, setSelectedSeats] = useState([]); // Outbound seats array
  const [selectedSeatsReturn, setSelectedSeatsReturn] = useState([]); // Inbound seats array
  const [activePassengerIndex, setActivePassengerIndex] = useState(0); // currently selected passenger for seat choice
  const [activeSeatTab, setActiveSeatTab] = useState('outbound'); // outbound or inbound

  const [createdBooking, setCreatedBooking] = useState(null); // Outbound booking response
  const [createdBookingReturn, setCreatedBookingReturn] = useState(null); // Inbound booking response

  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  // Coupon selection states
  const [myCoupons, setMyCoupons] = useState([]);
  const [rawMyCoupons, setRawMyCoupons] = useState([]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponError, setCouponError] = useState('');

  // Fetch claimed coupons
  useEffect(() => {
    if (currentUser && currentUser.id) {
      axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/my-coupons?userId=${currentUser.id}`)
        .then(res => {
          const list = res.data || [];
          setRawMyCoupons(list);
          const today = new Date();
          today.setHours(0,0,0,0);
          const valid = list.filter(mc => {
            if (mc.isUsed) return false;
            if (mc.coupon.category !== 'ALL' && mc.coupon.category !== 'FLIGHT') return false;
            if (mc.coupon.expiryDate) {
              const exp = new Date(mc.coupon.expiryDate);
              exp.setHours(0,0,0,0);
              if (exp < today) return false;
            }
            return true;
          });
          setMyCoupons(valid);
        })
        .catch(err => console.error("Error loading coupons:", err));
    } else {
      setMyCoupons([]);
      setRawMyCoupons([]);
      setAppliedCoupon(null);
    }
  }, [currentUser]);

  // Payment mock states
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCVV, setCardCVV] = useState('123');



  // Dynamic seat status (taken seats) - separate for outbound/inbound
  const [takenSeatsOutbound, setTakenSeatsOutbound] = useState([]);
  const [takenSeatsInbound, setTakenSeatsInbound] = useState([]);

  // Fetch taken seats dynamically when on step 5 (Seat Selection)
  useEffect(() => {
    if (step === 5 && flight) {
      const fetchTakenSeats = async () => {
        try {
          if (flight.isRoundtrip) {
            const [outRes, inRes] = await Promise.all([
              axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/taken-seats?flightId=${flight.outbound.id}`),
              axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/taken-seats?flightId=${flight.inbound.id}`)
            ]);
            setTakenSeatsOutbound(outRes.data);
            setTakenSeatsInbound(inRes.data);
          } else {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/taken-seats?flightId=${flight.id}`);
            setTakenSeatsOutbound(res.data);
          }
        } catch (err) {
          console.error("Error fetching taken seats:", err);
        }
      };
      fetchTakenSeats();
    }
  }, [step, flight]);


  // Ticket Multipliers
  const MULTIPLIERS = {
    DELUXE: 1.0,
    ECO: 0.8, // Eco is cheaper
    SKYBOSS: 1.5 // Skyboss is more premium
  };

  const getBasePrice = () => flight.price;
  const getOutboundBasePrice = () => flight.isRoundtrip ? flight.outbound.price : flight.price;
  const getInboundBasePrice = () => flight.isRoundtrip ? flight.inbound.price : 0;

  const getTicketPrice = (type) => getBasePrice() * MULTIPLIERS[type];
  const getOutboundTicketPrice = (type) => getOutboundBasePrice() * MULTIPLIERS[type];
  const getInboundTicketPrice = (type) => getInboundBasePrice() * MULTIPLIERS[type];



  const getTotalPrice = (type) => {
    const adultPrice = getTicketPrice(type);
    const childPrice = adultPrice * 0.75;
    const ticketsTotal = (adultPrice * adults) + (childPrice * children);
    return ticketsTotal + getBaggageTotalPrice();
  };

  const getOutboundTotalPrice = (type) => {
    const adultPrice = getOutboundTicketPrice(type);
    const childPrice = adultPrice * 0.75;
    const ticketsOutTotal = (adultPrice * adults) + (childPrice * children);
    const baggageOutPrice = BAGGAGE_PRICES[outboundBaggage] || 0;
    return ticketsOutTotal + baggageOutPrice;
  };

  const getInboundTotalPrice = (type) => {
    if (!flight.isRoundtrip) return 0;
    const adultPrice = getInboundTicketPrice(type);
    const childPrice = adultPrice * 0.75;
    const ticketsInTotal = (adultPrice * adults) + (childPrice * children);
    const baggageInPrice = BAGGAGE_PRICES[inboundBaggage] || 0;
    return ticketsInTotal + baggageInPrice;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  // Step 2 Submission (Contact info validated, move to Step 3 Passenger Info)
  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError('Vui lòng điền đầy đủ thông tin liên lạc.');
      return;
    }
    setError('');
    setStep(3); // Go to passenger info
  };

  // Step 3 Submission (Passenger info validated, move to Step 4 Baggage Selection)
  const handlePassengerSubmit = (e) => {
    e.preventDefault();
    for (let i = 0; i < passengerDetails.length; i++) {
      const p = passengerDetails[i];
      const isAdult = p.passengerType === 'ADULT';
      const label = isAdult ? `Người lớn ${i + 1}` : `Trẻ em ${i - adults + 1}`;

      if (!p.firstName.trim() || !p.lastName.trim()) {
        setError(`Vui lòng điền đầy đủ họ và tên cho ${label}.`);
        return;
      }
      if (!p.dob) {
        setError(`Vui lòng chọn ngày sinh cho ${label}.`);
        return;
      }
      if (isAdult) {
        if (!p.passportNumber.trim()) {
          setError(`Vui lòng điền số hộ chiếu cho ${label}.`);
          return;
        }
        if (!p.passportExpiry) {
          setError(`Vui lòng chọn ngày hết hạn hộ chiếu cho ${label}.`);
          return;
        }
      } else {
        if (!p.guardianName.trim()) {
          setError(`Vui lòng điền tên người giám hộ cho ${label}.`);
          return;
        }
        if (!p.guardianDocNumber.trim()) {
          setError(`Vui lòng điền số giấy tờ người giám hộ cho ${label}.`);
          return;
        }
        if (!p.guardianDocExpiry) {
          setError(`Vui lòng chọn ngày hết hạn giấy tờ người giám hộ cho ${label}.`);
          return;
        }
      }
    }
    setError('');
    setStep(4); // Go to baggage selection
  };

  // Step 5 Submission (Create booking(s) in backend)
  const handleCreateBooking = async (isSkip = false) => {
    setSubmitting(true);
    setError('');

    let outboundSeatsStr = 'Không chọn';
    let inboundSeatsStr = 'Không chọn';

    if (!isSkip) {
      const outboundChosenCount = selectedSeats.filter(Boolean).length;
      const inboundChosenCount = flight.isRoundtrip ? selectedSeatsReturn.filter(Boolean).length : 0;

      const requiredSeats = passengers;
      const hasOutboundAll = outboundChosenCount === requiredSeats;
      const hasInboundAll = !flight.isRoundtrip || (inboundChosenCount === requiredSeats);

      if (!hasOutboundAll || !hasInboundAll) {
        setError(`Vui lòng chọn đủ ${requiredSeats} ghế cho tất cả hành khách (hoặc nhấn "Bỏ qua ghế").`);
        setSubmitting(false);
        return;
      }

      outboundSeatsStr = selectedSeats.filter(Boolean).join(', ');
      if (flight.isRoundtrip) {
        inboundSeatsStr = selectedSeatsReturn.filter(Boolean).join(', ');
      }
    }

    // Baggage Info JSON
    const baggageInfoJson = JSON.stringify({
      outbound: outboundBaggage,
      inbound: flight.isRoundtrip ? inboundBaggage : 0,
      totalPrice: getBaggageTotalPrice()
    });

    try {
      if (flight.isRoundtrip) {
        // Create booking for Outbound flight
        const responseOut = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings`, {
          flightId: flight.outbound.id,
          customerName: name,
          customerEmail: email,
          customerPhone: `${phonePrefix} ${phone}`,
          passengers: passengers,
          adultsCount: adults,
          childrenCount: children,
          seatNumber: outboundSeatsStr,
          ticketType: ticketType,
          totalPrice: getOutboundTotalPrice(ticketType),
          passengersInfo: passengerDetails,
          baggageInfo: baggageInfoJson,
          couponCode: appliedCoupon ? appliedCoupon.coupon.code : null
        });

        // Create booking for Inbound flight
        const responseIn = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings`, {
          flightId: flight.inbound.id,
          customerName: name,
          customerEmail: email,
          customerPhone: `${phonePrefix} ${phone}`,
          passengers: passengers,
          adultsCount: adults,
          childrenCount: children,
          seatNumber: inboundSeatsStr,
          ticketType: ticketType,
          totalPrice: getInboundTotalPrice(ticketType),
          passengersInfo: passengerDetails,
          baggageInfo: baggageInfoJson,
          couponCode: appliedCoupon ? appliedCoupon.coupon.code : null
        });

        setCreatedBooking(responseOut.data);
        setCreatedBookingReturn(responseIn.data);
      } else {
        // Create booking for One-way flight
        const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings`, {
          flightId: flight.id,
          customerName: name,
          customerEmail: email,
          customerPhone: `${phonePrefix} ${phone}`,
          passengers: passengers,
          adultsCount: adults,
          childrenCount: children,
          seatNumber: outboundSeatsStr,
          ticketType: ticketType,
          totalPrice: getTotalPrice(ticketType),
          passengersInfo: passengerDetails,
          baggageInfo: baggageInfoJson,
          couponCode: appliedCoupon ? appliedCoupon.coupon.code : null
        });
        setCreatedBooking(response.data);
      }
      setStep(6); // Move to Payment
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Có lỗi xảy ra khi tạo đơn đặt vé. Vui lòng thử lại.';
      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Step 6 Submission (Pay booking, update status to PAID)
  const handlePayBooking = async (e) => {
    if (e) e.preventDefault();
    setPaying(true);
    setError('');

    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (flight.isRoundtrip) {
        // Pay both bookings
        const [payOut, payIn] = await Promise.all([
          axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${createdBooking.id}/pay`),
          axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${createdBookingReturn.id}/pay`)
        ]);
        setCreatedBooking(payOut.data);
        setCreatedBookingReturn(payIn.data);
      } else {
        const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${createdBooking.id}/pay`);
        setCreatedBooking(response.data);
      }
      setStep(7); // Success Boarding Pass
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Lỗi thanh toán. Vui lòng kiểm tra lại.';
      setError(errMsg);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">

      {/* Left 2 Columns: Multi-step forms */}
      <div className="lg:col-span-2 space-y-6">

        {/* Stepper Header (Top Banner) */}
        {step < 7 && (
          <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg border-slate-200 animate-in fade-in duration-200">
            <button
              onClick={() => {
                if (step === 1) onBack();
                else setStep(step - 1);
              }}
              disabled={submitting || paying}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 rounded-xl transition-colors text-xs border border-slate-200 disabled:opacity-50 cursor-pointer font-semibold"
            >
              <ChevronLeft className="h-4 w-4 text-slate-500" />
              Quay lại
            </button>
            <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] sm:text-xs font-black uppercase tracking-wider">
              <span className={`${step === 1 ? 'text-indigo-650' : 'text-slate-400'}`}>1. Hạng vé</span>
              <span className="text-slate-300">&bull;</span>
              <span className={`${step === 2 ? 'text-indigo-650' : 'text-slate-400'}`}>2. Liên hệ</span>
              <span className="text-slate-300">&bull;</span>
              <span className={`${step === 3 ? 'text-indigo-650' : 'text-slate-400'}`}>3. Hành khách</span>
              <span className="text-slate-300">&bull;</span>
              <span className={`${step === 4 ? 'text-indigo-650' : 'text-slate-400'}`}>4. Hành lý</span>
              <span className="text-slate-300">&bull;</span>
              <span className={`${step === 5 ? 'text-indigo-650' : 'text-slate-400'}`}>5. Chọn ghế</span>
              <span className="text-slate-300">&bull;</span>
              <span className={`${step === 6 ? 'text-indigo-650' : 'text-slate-400'}`}>6. Thanh toán</span>
            </div>
          </div>
        )}

        {/* STEP 1: Ticket Hạng vé Package Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl border-slate-200/80">
              <h2 className="text-xl font-bold text-slate-800 mb-2">Chọn hạng vé của bạn</h2>
              <p className="text-xs text-slate-500 mb-6">Chọn đặc quyền và dịch vụ tương ứng với ngân sách của bạn</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* ECO Package */}
                <div className={`rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${ticketType === 'ECO' ? 'bg-indigo-50/50 border-indigo-500 shadow-md' : 'bg-white border-slate-200 hover:border-slate-350'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black text-slate-600 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-wider">Tiết kiệm</span>
                      {ticketType === 'ECO' && <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>}
                    </div>
                    <h3 className="text-lg font-black text-slate-800 font-bold">ECO</h3>
                    <div className="text-xl font-extrabold text-indigo-650 text-indigo-600 mt-2">{formatPrice(getTotalPrice('ECO'))}</div>

                    <ul className="text-xs text-slate-600 space-y-2 mt-5 font-semibold">
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                        <span>Hành lý xách tay 7 kg</span>
                      </li>
                      <li className="flex items-start gap-1.5 line-through text-slate-400">
                        <BadgeCheck className="h-4 w-4 shrink-0 mt-0.5 text-slate-300" />
                        <span>Không gồm hành lý ký gửi</span>
                      </li>
                      <li className="flex items-start gap-1.5 line-through text-slate-400">
                        <BadgeCheck className="h-4 w-4 shrink-0 mt-0.5 text-slate-300" />
                        <span>Đổi chuyến (Có phí đổi)</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setTicketType('ECO');
                      setStep(2);
                    }}
                    className="w-full mt-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Chọn Eco
                  </button>
                </div>

                {/* DELUXE Package */}
                <div className={`rounded-2xl p-5 border-2 transition-all flex flex-col justify-between relative overflow-hidden ${ticketType === 'DELUXE' ? 'bg-indigo-50/50 border-indigo-500 shadow-md' : 'bg-white border-slate-200 hover:border-slate-350'
                  }`}>
                  <div className="absolute top-0 right-0 bg-indigo-600 text-[8px] font-black text-white px-3 py-1 rounded-bl-xl uppercase tracking-wider">Phổ biến</div>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black text-indigo-650 bg-indigo-500/10 px-2 py-0.5 rounded uppercase tracking-wider">Trọn gói</span>
                      {ticketType === 'DELUXE' && <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>}
                    </div>
                    <h3 className="text-lg font-black text-slate-800 font-bold">DELUXE</h3>
                    <div className="text-xl font-extrabold text-indigo-650 text-indigo-600 mt-2">{formatPrice(getTotalPrice('DELUXE'))}</div>

                    <ul className="text-xs text-slate-600 space-y-2 mt-5 font-semibold">
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                        <span>Hành lý xách tay 7 kg</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                        <span>Hành lý ký gửi 20 kg</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                        <span>Đổi ngày bay/hành trình tự do (chênh lệch vé nếu có)</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setTicketType('DELUXE');
                      setStep(2);
                    }}
                    className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Chọn Deluxe
                  </button>
                </div>

                {/* SKYBOSS Package */}
                <div className={`rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${ticketType === 'SKYBOSS' ? 'bg-amber-50/30 border-amber-500 shadow-md' : 'bg-white border-slate-200 hover:border-slate-350'
                  }`}>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded uppercase tracking-wider">Cao cấp VIP</span>
                      {ticketType === 'SKYBOSS' && <span className="w-2.5 h-2.5 rounded-full bg-amber-550"></span>}
                    </div>
                    <h3 className="text-lg font-black text-slate-800 font-bold">SKYBOSS</h3>
                    <div className="text-xl font-extrabold text-amber-700 mt-2">{formatPrice(getTotalPrice('SKYBOSS'))}</div>

                    <ul className="text-xs text-slate-600 space-y-2 mt-5 font-semibold">
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>Hành lý xách tay 10 kg</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>Hành lý ký gửi 30 kg</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>Đổi chuyến/ngày miễn phí</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <BadgeCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>Phòng chờ thương gia VIP</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      setTicketType('SKYBOSS');
                      setStep(2);
                    }}
                    className="w-full mt-6 bg-amber-500 hover:bg-amber-600 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Chọn Skyboss
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Contact Information */}
        {step === 2 && (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl border-slate-200/80 space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                <User className="h-5 w-5 text-indigo-650" />
                Thông tin liên lạc
              </h2>
              <p className="text-xs text-slate-500">Chúng tôi sẽ gửi email xác nhận và mã đặt vé chuyến đi tới đây</p>
            </div>

            {/* Login / Greeting Banner */}
            {currentUser ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs sm:text-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>Bạn đang đặt vé với tư cách <strong>{currentUser.fullName}</strong></span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-semibold">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-indigo-600 shrink-0" />
                  <span>Đăng nhập để tự động điền thông tin liên lạc và tích điểm thành viên.</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold text-xs shrink-0 transition-all cursor-pointer"
                >
                  Đăng nhập ngay
                </button>
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Họ và tên khách hàng</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="NGUYEN VAN A"
                    className="glass-input w-full pl-11 pr-4 py-3 text-sm focus:ring-2 uppercase font-semibold text-slate-800 border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Địa chỉ Email</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="glass-input w-full pl-11 pr-4 py-3 text-sm focus:ring-2 text-slate-800 border-slate-200"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Số điện thoại liên lạc</label>
                  <div className="flex gap-2">
                    <select
                      value={phonePrefix}
                      onChange={(e) => setPhonePrefix(e.target.value)}
                      className="glass-input px-3 py-3 text-sm shrink-0 w-24 bg-white text-slate-800 border border-slate-200"
                    >
                      <option value="+84">🇻🇳 +84</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+81">🇯🇵 +81</option>
                    </select>
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Phone className="h-4 w-4" />
                      </div>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="335947948"
                        className="glass-input w-full pl-9 pr-4 py-3 text-sm focus:ring-2 text-slate-800 border-slate-200"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Baggage info alert */}
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-150 flex items-center gap-3">
                <Luggage className="h-5 w-5 text-blue-600 shrink-0" />
                <div className="text-xs text-slate-700 font-semibold">
                  Hành lý tương ứng hạng vé <strong className="text-blue-600 font-extrabold">{ticketType}</strong>:
                  {ticketType === 'ECO' ? ' Xách tay 7kg (Không ký gửi)' : ticketType === 'DELUXE' ? ' Xách tay 7kg + Ký gửi 20kg' : ' Xách tay 10kg + Ký gửi 30kg'}
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold py-3.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 px-6 rounded-xl text-xs transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  Tiếp theo
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Passenger Information */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl border-slate-200/80 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <User className="h-5 w-5 text-indigo-650" />
                  Thông tin hành khách
                </h2>
                <p className="text-xs text-slate-500">Vui lòng điền thông tin của tất cả hành khách tham gia chuyến đi</p>
              </div>

              <form onSubmit={handlePassengerSubmit} className="space-y-8">
                {passengerDetails.map((p, index) => {
                  const isAdult = p.passengerType === 'ADULT';
                  const seqNum = isAdult ? index + 1 : index - adults + 1;

                  return (
                    <div key={index} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <span className="text-sm font-black text-slate-800 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">{index + 1}</span>
                          {isAdult ? `Người lớn ${seqNum}` : `Trẻ em ${seqNum}`}
                        </span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-slate-50 border border-slate-200/60 text-slate-600 rounded">
                          {isAdult ? 'Adult' : 'Child'}
                        </span>
                      </div>

                      {isAdult ? (
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>Nhập tên không dấu, đúng như trên CMND/Hộ chiếu</span>
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>Đối với hành khách trẻ em, vui lòng nhập giấy tờ tùy thân của người giám hộ đi cùng trẻ</span>
                        </div>
                      )}

                      {/* Gender Selector */}
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Giới tính</label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => updatePassenger(index, 'gender', 'MALE')}
                            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer border ${p.gender === 'MALE'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-850'
                              }`}
                          >
                            Nam
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePassenger(index, 'gender', 'FEMALE')}
                            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer border ${p.gender === 'FEMALE'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-850'
                              }`}
                          >
                            Nữ
                          </button>
                        </div>
                      </div>

                      {/* Name Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Họ</label>
                          <input
                            type="text"
                            required
                            placeholder="NGUYEN"
                            value={p.lastName}
                            onChange={(e) => updatePassenger(index, 'lastName', e.target.value.toUpperCase())}
                            className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 font-semibold uppercase text-slate-800 border-slate-200"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Chữ đệm & Tên</label>
                          <input
                            type="text"
                            required
                            placeholder="VAN ANH"
                            value={p.firstName}
                            onChange={(e) => updatePassenger(index, 'firstName', e.target.value.toUpperCase())}
                            className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 font-semibold uppercase text-slate-800 border-slate-200"
                          />
                        </div>
                      </div>

                      {/* DOB & Nationality Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Ngày sinh</label>
                          <input
                            type="date"
                            required
                            value={p.dob}
                            onChange={(e) => updatePassenger(index, 'dob', e.target.value)}
                            className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 bg-white text-slate-800 border-slate-200"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-505 uppercase tracking-wider mb-2">Quốc tịch</label>
                          <select
                            value={p.nationality}
                            onChange={(e) => updatePassenger(index, 'nationality', e.target.value)}
                            className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 bg-white text-slate-850 border-slate-200"
                          >
                            <option value="Việt Nam">Việt Nam</option>
                            <option value="Hoa Kỳ">Hoa Kỳ (Mỹ)</option>
                            <option value="Nhật Bản">Nhật Bản</option>
                            <option value="Hàn Quốc">Hàn Quốc</option>
                            <option value="Anh">Anh</option>
                            <option value="Pháp">Pháp</option>
                            <option value="Đức">Đức</option>
                            <option value="Singapore">Singapore</option>
                            <option value="Thái Lan">Thái Lan</option>
                            <option value="Úc">Úc</option>
                          </select>
                        </div>
                      </div>

                      {/* Conditional Fields: Adult (Passport) vs Child (Guardian) */}
                      {isAdult ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Số hộ chiếu</label>
                            <input
                              type="text"
                              required
                              placeholder="A1234567"
                              value={p.passportNumber}
                              onChange={(e) => updatePassenger(index, 'passportNumber', e.target.value.toUpperCase())}
                              className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 font-semibold uppercase text-slate-800 border-slate-200"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Ngày hết hạn hộ chiếu</label>
                            <input
                              type="date"
                              required
                              value={p.passportExpiry}
                              onChange={(e) => updatePassenger(index, 'passportExpiry', e.target.value)}
                              className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 bg-white text-slate-800 border-slate-200"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4 pt-2 border-t border-slate-100">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-505 uppercase tracking-wider mb-2">Họ & tên người giám hộ</label>
                            <input
                              type="text"
                              required
                              placeholder="NGUYEN VAN A"
                              value={p.guardianName}
                              onChange={(e) => updatePassenger(index, 'guardianName', e.target.value.toUpperCase())}
                              className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 font-semibold uppercase text-slate-800 border-slate-200"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-semibold text-slate-505 uppercase tracking-wider mb-2">Số CCCD / Hộ chiếu giám hộ</label>
                              <input
                                type="text"
                                required
                                placeholder="001203004567"
                                value={p.guardianDocNumber}
                                onChange={(e) => updatePassenger(index, 'guardianDocNumber', e.target.value.toUpperCase())}
                                className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 font-semibold uppercase text-slate-800 border-slate-200"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-semibold text-slate-505 uppercase tracking-wider mb-2">Ngày hết hạn giấy tờ giám hộ</label>
                              <input
                                type="date"
                                required
                                value={p.guardianDocExpiry}
                                onChange={(e) => updatePassenger(index, 'guardianDocExpiry', e.target.value)}
                                className="glass-input w-full px-4 py-2.5 text-xs focus:ring-2 bg-white text-slate-800 border-slate-200"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {error && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-150 text-red-800 text-xs sm:text-sm flex items-center gap-3 font-semibold">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-4 flex gap-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-1/3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold py-3.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Quay lại
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 px-6 rounded-xl text-xs transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                  >
                    Tiếp theo
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* STEP 4: Additional Baggage Selection */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl border-slate-200/80 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <Luggage className="h-5 w-5 text-indigo-650" />
                  Hành lý ký gửi bổ sung
                </h2>
                <p className="text-xs text-slate-550">Chọn gói hành lý ký gửi mua thêm cho từng chiều bay</p>
              </div>

              {/* Hạng vé Baggage Info */}
              <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                <span className="text-[10px] font-black text-indigo-650 uppercase tracking-wider block">Hành lý miễn cước theo hạng vé ({ticketType})</span>
                <div className="text-xs text-slate-700 flex items-center gap-2.5 font-semibold">
                  <Luggage className="h-4.5 w-4.5 text-slate-500" />
                  <span>
                    {ticketType === 'ECO' && 'Hành lý xách tay: 07 kg. Hành lý ký gửi: Không bao gồm.'}
                    {ticketType === 'DELUXE' && 'Hành lý xách tay: 07 kg. Hành lý ký gửi: Đã bao gồm 20 kg.'}
                    {ticketType === 'SKYBOSS' && 'Hành lý xách tay: 10 kg. Hành lý ký gửi: Đã bao gồm 30 kg.'}
                  </span>
                </div>
              </div>

              {/* If Roundtrip: Tabs for Outbound / Inbound Baggage */}
              {flight.isRoundtrip && (
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setActiveBaggageTab('outbound')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeBaggageTab === 'outbound' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    Chiều đi ({flight.outbound.departureAirport.code} → {flight.outbound.arrivalAirport.code})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveBaggageTab('inbound')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeBaggageTab === 'inbound' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    Chiều về ({flight.inbound.departureAirport.code} → {flight.inbound.arrivalAirport.code})
                  </button>
                </div>
              )}

              {/* Outbound Baggage options selection */}
              <div className="space-y-3">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                  {flight.isRoundtrip
                    ? `Mua thêm hành lý cho: ${activeBaggageTab === 'outbound' ? 'Chiều đi' : 'Chiều về'}`
                    : 'Mua thêm hành lý ký gửi'
                  }
                </span>

                {[
                  { weight: 0, label: 'Không mua thêm hành lý ký gửi', price: 0 },
                  { weight: 20, label: 'Mua thêm +20 kg hành lý ký gửi', price: 518400 },
                  { weight: 30, label: 'Mua thêm +30 kg hành lý ký gửi', price: 777600 },
                  { weight: 40, label: 'Mua thêm +40 kg hành lý ký gửi', price: 1033560 }
                ].map((opt) => {
                  const currentWeight = activeBaggageTab === 'outbound' ? outboundBaggage : inboundBaggage;
                  const isSelected = currentWeight === opt.weight;

                  const selectOption = () => {
                    if (activeBaggageTab === 'outbound') {
                      setOutboundBaggage(opt.weight);
                    } else {
                      setInboundBaggage(opt.weight);
                    }
                  };

                  const baseIncluded = ticketType === 'ECO' ? 0 : ticketType === 'DELUXE' ? 20 : 30;
                  const totalWeight = baseIncluded + opt.weight;

                  return (
                    <div
                      key={opt.weight}
                      onClick={selectOption}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${isSelected
                          ? 'bg-indigo-50/40 border-indigo-500 shadow-md shadow-indigo-500/5'
                          : 'bg-white border-slate-200 hover:border-slate-350'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <ShoppingBag className={`h-5 w-5 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">{opt.label}</span>
                          <span className="text-[10px] text-slate-500 mt-0.5 block">
                            {opt.weight > 0 ? `Tổng trọng lượng ký gửi: ${totalWeight} kg` : 'Giữ nguyên gói đi kèm vé'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-indigo-600 block">{opt.price === 0 ? '0 VND' : `+ ${formatPrice(opt.price)}`}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex gap-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold py-3.5 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3.5 px-6 rounded-xl text-xs transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  Tiếp theo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: Seat Selection Grid */}
        {step === 5 && (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 border-slate-200/80 animate-in fade-in duration-200">
            <div>
              <span className="text-xs text-slate-500 font-bold block uppercase tracking-wider">
                {flight.isRoundtrip ? `${flight.outbound.departureAirport.city} ⇄ ${flight.outbound.arrivalAirport.city}` : `${flight.departureAirport.city} đến ${flight.arrivalAirport.city}`}
              </span>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mt-0.5">
                <Armchair className="h-5 w-5 text-indigo-650" />
                Lựa chọn chỗ ngồi
              </h2>
            </div>

            {/* If Roundtrip: Tabs to switch between outbound & inbound seats */}
            {flight.isRoundtrip && (
              <div className="grid grid-cols-2 gap-2 bg-slate-105 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSeatTab('outbound');
                    setError('');
                  }}
                  className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeSeatTab === 'outbound' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Chiều đi ({flight.outbound.departureAirport.code} → {flight.outbound.arrivalAirport.code})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSeatTab('inbound');
                    setError('');
                  }}
                  className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${activeSeatTab === 'inbound' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Chiều về ({flight.inbound.departureAirport.code} → {flight.inbound.arrivalAirport.code})
                </button>
              </div>
            )}

            {/* Passenger List Tabs */}
            <div className="space-y-2.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-extrabold block">
                Chọn hành khách để chọn ghế ({passengerDetails.length} người)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {passengerDetails.map((p, idx) => {
                  const isAdult = p.passengerType === 'ADULT';
                  const seqNum = isAdult ? idx + 1 : idx - adults + 1;
                  const pName = p.lastName && p.firstName ? `${p.lastName} ${p.firstName}` : (isAdult ? `Người lớn ${seqNum}` : `Trẻ em ${seqNum}`);
                  const seatOut = selectedSeats[idx];
                  const seatIn = selectedSeatsReturn[idx];
                  const isActive = activePassengerIndex === idx;

                  return (
                    <div
                      key={idx}
                      onClick={() => setActivePassengerIndex(idx)}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${isActive
                          ? 'bg-indigo-50/50 border-indigo-500 shadow-md shadow-indigo-500/5'
                          : 'bg-white border-slate-200 hover:border-slate-350'
                        }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase">
                            #{idx + 1} &bull; {isAdult ? 'NL' : 'TE'}
                          </span>
                          {isActive && (
                            <span className="text-[9px] font-black text-emerald-650 uppercase flex items-center gap-1 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Đang chọn
                            </span>
                          )}
                        </div>
                        <div className="font-extrabold text-slate-800 text-xs truncate uppercase">{pName}</div>
                      </div>
                      <div className="flex gap-2 mt-2 pt-2 border-t border-slate-100 text-[10px]">
                        <div className="flex-1">
                          <span className="text-slate-500 block font-bold uppercase text-[8px]">Chiều đi</span>
                          <span className={`font-black uppercase ${seatOut ? 'text-indigo-650 text-indigo-600 font-extrabold' : 'text-slate-400'}`}>
                            {seatOut || 'Trống'}
                          </span>
                        </div>
                        {flight.isRoundtrip && (
                          <div className="flex-1 border-l border-slate-100 pl-2">
                            <span className="text-slate-500 block font-bold uppercase text-[8px]">Chiều về</span>
                            <span className={`font-black uppercase ${seatIn ? 'text-violet-650 text-violet-600 font-extrabold' : 'text-slate-400'}`}>
                              {seatIn || 'Trống'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-150 text-red-800 text-xs sm:text-sm flex items-center gap-3 font-semibold">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

              {/* Seat Legend */}
              <div className="md:col-span-4 space-y-3.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Trạng thái ghế</h4>
                <div className="space-y-3 text-xs text-slate-600 font-semibold">
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded bg-indigo-600 border border-indigo-500 shrink-0"></div>
                    <span>Có sẵn (Hàng A, B, C)</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded bg-slate-200 border border-slate-300 shrink-0"></div>
                    <span>Có sẵn (Hàng D, E, F)</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center font-bold text-[10px] shrink-0">X</div>
                    <span>Ghế đã được đặt</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded border-2 border-emerald-500 bg-emerald-50 shrink-0"></div>
                    <span>Ghế bạn đang chọn</span>
                  </div>
                </div>
              </div>

              {/* Seat Grid Map */}
              <div className="md:col-span-8 flex flex-col items-center">
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm w-full max-w-xs relative">

                  {/* Current Active Tab label on grid */}
                  {flight.isRoundtrip && (
                    <div className="text-center text-[10px] font-black text-indigo-700 uppercase tracking-wider mb-2 bg-indigo-50 py-1 rounded border border-indigo-100 font-bold">
                      Sơ đồ ghế: {activeSeatTab === 'outbound' ? 'Chiều đi' : 'Chiều về'}
                    </div>
                  )}

                  {/* Cabin front border */}
                  <div className="w-full h-8 border-b border-slate-200 flex items-center justify-center text-[10px] text-slate-400 uppercase tracking-widest font-extrabold mb-4">
                    Khoang hành khách
                  </div>

                  {/* Seat columns headers */}
                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-500 mb-2">
                    <span>A</span>
                    <span>B</span>
                    <span>C</span>
                    <span className="text-slate-300">|</span>
                    <span>D</span>
                    <span>E</span>
                    <span>F</span>
                  </div>

                  {/* 6 Rows of seats */}
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5, 6].map((row) => (
                      <div key={row} className="grid grid-cols-7 gap-1.5 items-center text-center">

                        {/* Seat A, B, C */}
                        {['A', 'B', 'C'].map((col) => {
                          const seatId = `${row}${col}`;
                          const isTaken = activeSeatTab === 'outbound'
                            ? takenSeatsOutbound.includes(seatId)
                            : takenSeatsInbound.includes(seatId);

                          const isSelected = activeSeatTab === 'outbound'
                            ? selectedSeats.includes(seatId)
                            : selectedSeatsReturn.includes(seatId);

                          const selectedPassengerIdx = activeSeatTab === 'outbound'
                            ? selectedSeats.indexOf(seatId)
                            : selectedSeatsReturn.indexOf(seatId);

                          const toggleSeat = () => {
                            if (activeSeatTab === 'outbound') {
                              if (selectedSeats[activePassengerIndex] === seatId) {
                                const copy = [...selectedSeats];
                                copy[activePassengerIndex] = null;
                                setSelectedSeats(copy);
                              } else {
                                const copy = [...selectedSeats];
                                const otherIdx = copy.indexOf(seatId);
                                if (otherIdx !== -1) {
                                  copy[otherIdx] = null;
                                }
                                copy[activePassengerIndex] = seatId;
                                setSelectedSeats(copy);
                              }
                            } else {
                              if (selectedSeatsReturn[activePassengerIndex] === seatId) {
                                const copy = [...selectedSeatsReturn];
                                copy[activePassengerIndex] = null;
                                setSelectedSeatsReturn(copy);
                              } else {
                                const copy = [...selectedSeatsReturn];
                                const otherIdx = copy.indexOf(seatId);
                                if (otherIdx !== -1) {
                                  copy[otherIdx] = null;
                                }
                                copy[activePassengerIndex] = seatId;
                                setSelectedSeatsReturn(copy);
                              }
                            }
                            setError('');
                          };

                          return (
                            <button
                              key={col}
                              disabled={isTaken}
                              onClick={toggleSeat}
                              type="button"
                              className={`h-7 rounded text-[10px] font-bold transition-all cursor-pointer ${isTaken
                                  ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isSelected
                                    ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm font-extrabold'
                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                }`}
                            >
                              {isTaken ? 'X' : isSelected ? `${selectedPassengerIdx + 1}` : ''}
                            </button>
                          );
                        })}

                        {/* Aisle Row Indicator */}
                        <span className="text-xs font-black text-slate-400">{row}</span>

                        {/* Seat D, E, F */}
                        {['D', 'E', 'F'].map((col) => {
                          const seatId = `${row}${col}`;
                          const isTaken = activeSeatTab === 'outbound'
                            ? takenSeatsOutbound.includes(seatId)
                            : takenSeatsInbound.includes(seatId);

                          const isSelected = activeSeatTab === 'outbound'
                            ? selectedSeats.includes(seatId)
                            : selectedSeatsReturn.includes(seatId);

                          const selectedPassengerIdx = activeSeatTab === 'outbound'
                            ? selectedSeats.indexOf(seatId)
                            : selectedSeatsReturn.indexOf(seatId);

                          const toggleSeat = () => {
                            if (activeSeatTab === 'outbound') {
                              if (selectedSeats[activePassengerIndex] === seatId) {
                                const copy = [...selectedSeats];
                                copy[activePassengerIndex] = null;
                                setSelectedSeats(copy);
                              } else {
                                const copy = [...selectedSeats];
                                const otherIdx = copy.indexOf(seatId);
                                if (otherIdx !== -1) {
                                  copy[otherIdx] = null;
                                }
                                copy[activePassengerIndex] = seatId;
                                setSelectedSeats(copy);
                              }
                            } else {
                              if (selectedSeatsReturn[activePassengerIndex] === seatId) {
                                const copy = [...selectedSeatsReturn];
                                copy[activePassengerIndex] = null;
                                setSelectedSeatsReturn(copy);
                              } else {
                                const copy = [...selectedSeatsReturn];
                                const otherIdx = copy.indexOf(seatId);
                                if (otherIdx !== -1) {
                                  copy[otherIdx] = null;
                                }
                                copy[activePassengerIndex] = seatId;
                                setSelectedSeatsReturn(copy);
                              }
                            }
                            setError('');
                          };

                          return (
                            <button
                              key={col}
                              disabled={isTaken}
                              onClick={toggleSeat}
                              type="button"
                              className={`h-7 rounded text-[10px] font-bold transition-all cursor-pointer ${isTaken
                                  ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isSelected
                                    ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm font-extrabold'
                                    : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                                }`}
                            >
                              {isTaken ? 'X' : isSelected ? `${selectedPassengerIdx + 1}` : ''}
                            </button>
                          );
                        })}

                      </div>
                    ))}
                  </div>

                  {/* Cabin exit footer */}
                  <div className="w-full border-t border-slate-150 mt-4 pt-2 text-center text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                    Lối thoát hiểm
                  </div>
                </div>
              </div>
            </div>

            {/* Stepper Footer actions */}
            <div className="pt-4 flex gap-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep(4)} // Back to baggage
                className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-xs border border-slate-200 transition-colors cursor-pointer"
              >
                Quay lại
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedSeats(new Array(passengers).fill(null));
                  setSelectedSeatsReturn(new Array(passengers).fill(null));
                  handleCreateBooking(true);
                }}
                className="w-1/3 bg-white hover:bg-slate-50 text-slate-600 font-bold py-3 px-4 rounded-xl text-xs border border-slate-200 transition-colors cursor-pointer"
              >
                Bỏ qua ghế
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleCreateBooking(false)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 px-6 rounded-xl text-xs transition-colors shadow-lg shadow-indigo-600/10 flex items-center justify-center cursor-pointer"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <span>Tiếp tục thanh toán</span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: Payment Simulator */}
        {step === 6 && createdBooking && (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 border-slate-200/80 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-indigo-600" />
                  Thanh Toán Đơn Vé
                </h2>
                <p className="text-xs text-slate-500 mt-1 font-semibold">Vui lòng hoàn tất thanh toán giả lập</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 block font-black uppercase text-[9px] tracking-wide">Mã chặng đi</span>
                <span className="font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-150 text-xs font-mono">
                  {createdBooking.bookingCode}
                </span>
                {flight.isRoundtrip && createdBookingReturn && (
                  <div className="mt-1">
                    <span className="text-xs text-slate-400 block font-black uppercase text-[9px] tracking-wide">Mã chặng về</span>
                    <span className="font-extrabold text-violet-750 bg-violet-55 bg-violet-50 px-2.5 py-0.5 rounded border border-violet-150 text-xs font-mono">
                      {createdBookingReturn.bookingCode}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handlePayBooking} className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-150 p-4 rounded-xl flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 leading-relaxed font-semibold">
                  Hệ thống đang hoạt động ở chế độ <strong className="text-slate-900 font-extrabold">Giả lập (Sandbox)</strong>. Bạn có thể sử dụng thẻ test mặc định dưới đây.
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-550 uppercase tracking-wider mb-2">Số thẻ tín dụng</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="glass-input w-full px-4 py-3 focus:ring-2 font-mono text-center tracking-widest text-lg border-slate-200 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-550 uppercase tracking-wider mb-2">Hạn sử dụng</label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="glass-input w-full px-4 py-3 focus:ring-2 font-mono text-center border-slate-200 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-550 uppercase tracking-wider mb-2">Mã CVV</label>
                  <input
                    type="password"
                    required
                    value={cardCVV}
                    onChange={(e) => setCardCVV(e.target.value)}
                    maxLength="3"
                    className="glass-input w-full px-4 py-3 focus:ring-2 font-mono text-center border-slate-200 text-slate-800"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-150 text-red-800 text-xs sm:text-sm flex items-center gap-3 font-semibold">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={paying}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer text-sm"
                >
                  {paying ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Đang xử lý thanh toán...</span>
                    </>
                  ) : (
                    <span>Thanh toán {formatPrice(createdBooking.totalPrice + (createdBookingReturn ? createdBookingReturn.totalPrice : 0))}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 7: Success Boarding Pass */}
        {step === 7 && createdBooking && (
          <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 border-slate-200/80 animate-in fade-in duration-200">
            <div className="text-center pb-4 border-b border-slate-100 space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mb-2">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-800">Đặt Vé Thành Công!</h2>
              <p className="text-xs text-slate-500 font-semibold">Cảm ơn bạn đã lựa chọn VibeFlight. Dưới đây là thẻ lên máy bay của bạn.</p>
            </div>

                      {/* Pass 1: Outbound */}
              <div className="bg-gradient-to-br from-slate-50 via-indigo-50/45 to-blue-50/35 border border-indigo-100/85 rounded-2xl p-5 text-left relative overflow-hidden shadow-md shadow-slate-100/50">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-slate-50 border border-slate-250"></div>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 rounded-full bg-slate-50 border border-slate-250"></div>

                <div className="pb-3 border-b border-dashed border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-extrabold block">Chiều đi (Outbound)</span>
                    <div className="font-black text-slate-900 text-sm">{flight.isRoundtrip ? flight.outbound.airline : flight.airline}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-extrabold block">Mã đặt chỗ</span>
                    <div className="font-mono font-black text-indigo-700 text-sm bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-150 inline-block">
                      {createdBooking.bookingCode}
                    </div>
                  </div>
                </div>

                <div className="py-3 border-b border-dashed border-slate-200 grid grid-cols-3 items-center text-center">
                  <div className="text-left">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase block">Đi từ</span>
                    <div className="text-lg font-black text-slate-900">{flight.isRoundtrip ? flight.outbound.departureAirport.code : flight.departureAirport.code}</div>
                    <div className="text-[9px] text-slate-600 font-bold truncate max-w-[90px]">{flight.isRoundtrip ? flight.outbound.departureAirport.city : flight.departureAirport.city}</div>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] text-slate-550 font-bold">{flight.isRoundtrip ? flight.outbound.flightNumber : flight.flightNumber}</span>
                    <Plane className="h-4 w-4 text-indigo-600 rotate-45 my-0.5" />
                    <span className="text-[8px] text-indigo-650 font-black uppercase">Hạng: {createdBooking.ticketType}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-slate-500 font-extrabold uppercase block">Đến</span>
                    <div className="text-lg font-black text-slate-900">{flight.isRoundtrip ? flight.outbound.arrivalAirport.code : flight.arrivalAirport.code}</div>
                    <div className="text-[9px] text-slate-600 font-bold truncate max-w-[90px]">{flight.isRoundtrip ? flight.outbound.arrivalAirport.city : flight.arrivalAirport.city}</div>
                  </div>
                </div>

                <div className="py-3 grid grid-cols-2 gap-y-3 gap-x-2 text-xs font-semibold text-slate-700">
                  <div>
                    <span className="text-slate-550 font-bold block uppercase text-[9px]">Hành khách</span>
                    <span className="font-black text-slate-900 uppercase text-xs">
                      {createdBooking.passengers && createdBooking.passengers.length > 0 
                        ? createdBooking.passengers.map(p => `${p.lastName} ${p.firstName}`).join(', ')
                        : (passengerDetails && passengerDetails.length > 0 
                            ? passengerDetails.map(p => `${p.lastName} ${p.firstName}`).join(', ')
                            : createdBooking.customerName)
                      }
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-550 block uppercase text-[9px] font-bold">Ghế</span>
                    <span className="font-extrabold text-indigo-650 uppercase">{createdBooking.seatNumber || 'Không chọn'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold block uppercase text-[9px]">Thời gian khởi hành</span>
                    <span className="font-bold text-slate-800">{formatTime(flight.isRoundtrip ? flight.outbound.departureTime : flight.departureTime)} ngày {new Date(flight.isRoundtrip ? flight.outbound.departureTime : flight.departureTime).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold block uppercase text-[9px]">Trạng thái vé</span>
                    <span className="font-black text-emerald-700 uppercase text-[10px] bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded inline-block">ĐÃ THANH TOÁN</span>
                  </div>
                </div>
              </div>

              {/* Pass 2: Inbound (Only if roundtrip) */}
              {flight.isRoundtrip && createdBookingReturn && (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 text-left relative overflow-hidden shadow-md shadow-slate-100/50 animate-in fade-in duration-300">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-slate-50 border border-slate-200"></div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 rounded-full bg-slate-50 border border-slate-200"></div>

                  <div className="pb-3 border-b border-dashed border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold block">Chiều về (Inbound)</span>
                      <div className="font-extrabold text-slate-800 text-sm">{flight.inbound.airline}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold block">Mã đặt chỗ</span>
                      <div className="font-mono font-black text-violet-750 bg-violet-55 bg-violet-50 px-2.5 py-0.5 rounded border border-violet-150 inline-block">
                        {createdBookingReturn.bookingCode}
                      </div>
                    </div>
                  </div>

                  <div className="py-3 border-b border-dashed border-slate-200 grid grid-cols-3 items-center text-center">
                    <div className="text-left">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Đi từ</span>
                      <div className="text-lg font-black text-slate-800">{flight.inbound.departureAirport.code}</div>
                      <div className="text-[9px] text-slate-505 font-bold truncate max-w-[90px]">{flight.inbound.departureAirport.city}</div>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[9px] text-slate-505 font-bold">{flight.inbound.flightNumber}</span>
                      <Plane className="h-4 w-4 text-violet-650 -rotate-90 my-0.5" />
                      <span className="text-[8px] text-violet-600 font-bold uppercase">Hạng: {createdBookingReturn.ticketType}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Đến</span>
                      <div className="text-lg font-black text-slate-800">{flight.inbound.arrivalAirport.code}</div>
                      <div className="text-[9px] text-slate-505 font-bold truncate max-w-[90px]">{flight.inbound.arrivalAirport.city}</div>
                    </div>
                  </div>

                  <div className="py-3 grid grid-cols-2 gap-y-3 gap-x-2 text-xs font-semibold text-slate-700">
                    <div>
                      <span className="text-slate-500 font-bold block uppercase text-[9px]">Hành khách</span>
                      <span className="font-extrabold text-slate-800 uppercase text-xs">
                        {createdBookingReturn.passengers && createdBookingReturn.passengers.length > 0 
                          ? createdBookingReturn.passengers.map(p => `${p.lastName} ${p.firstName}`).join(', ')
                          : (passengerDetails && passengerDetails.length > 0 
                              ? passengerDetails.map(p => `${p.lastName} ${p.firstName}`).join(', ')
                              : createdBookingReturn.customerName)
                        }
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-550 block uppercase text-[9px] font-bold">Ghế</span>
                      <span className="font-extrabold text-violet-600 uppercase">{createdBookingReturn.seatNumber || 'Không chọn'}</span>
                    </div>
                    <div>
                      <span className="text-slate-550 font-bold block uppercase text-[9px]">Thời gian khởi hành</span>
                      <span className="font-bold text-slate-800">{formatTime(flight.inbound.departureTime)} ngày {new Date(flight.inbound.departureTime).toLocaleDateString('vi-VN')}</span>
                    </div>
                    <div>
                      <span className="text-slate-555 font-bold block uppercase text-[9px]">Trạng thái vé</span>
                      <span className="font-black text-emerald-600 uppercase text-[10px] bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded inline-block">ĐÃ THANH TOÁN</span>
                    </div>
                  </div>
                </div>
              )}


            <div className="flex gap-4">
              <button
                onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-800 font-bold py-3 rounded-xl transition-all text-xs cursor-pointer"
              >
                <Download className="h-4.5 w-4.5" />
                <span>Lưu vé</span>
              </button>
              <button
                onClick={onBookingSuccess}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-xl transition-all shadow-md shadow-indigo-600/10 text-xs cursor-pointer"
              >
                <Ticket className="h-4.5 w-4.5" />
                <span>Đặt vé khác</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Invoice / Summary Box */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel rounded-3xl p-5 shadow-lg space-y-5 sticky top-24 border-slate-200">
          <h3 className="font-extrabold text-slate-800 text-base pb-2 border-b border-slate-100">
            Tóm tắt đặt vé
          </h3>

          <div className="space-y-4 text-xs">
            {/* Outbound leg invoice */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-slate-800 block">
                    {flight.isRoundtrip ? flight.outbound.airline : flight.airline}
                  </span>
                  <span className="text-slate-500 font-bold text-[10px]">
                    {flight.isRoundtrip ? flight.outbound.flightNumber : flight.flightNumber}
                  </span>
                </div>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-blue-50 border border-blue-150 text-blue-600 rounded">
                  Hạng: {ticketType}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 space-y-2.5">
                <div className="text-[10px] text-blue-600 font-bold uppercase flex items-center justify-between">
                  <span>CHIỀU ĐI</span>
                  <span>{formatDate(searchParams.date)}</span>
                </div>

                <div className="flex items-center justify-between text-slate-800 font-extrabold">
                  <div>
                    <span className="block">{formatTime(flight.isRoundtrip ? flight.outbound.departureTime : flight.departureTime)}</span>
                    <span className="text-[10px] text-slate-500 font-normal">{flight.isRoundtrip ? flight.outbound.departureAirport.city : flight.departureAirport.city} ({flight.isRoundtrip ? flight.outbound.departureAirport.code : flight.departureAirport.code})</span>
                  </div>
                  <Plane className="h-4 w-4 text-slate-400 transform rotate-95" />
                  <div className="text-right">
                    <span className="block">{formatTime(flight.isRoundtrip ? flight.outbound.arrivalTime : flight.arrivalTime)}</span>
                    <span className="text-[10px] text-slate-500 font-normal">{flight.isRoundtrip ? flight.outbound.arrivalAirport.city : flight.arrivalAirport.city} ({flight.isRoundtrip ? flight.outbound.arrivalAirport.code : flight.arrivalAirport.code})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inbound leg invoice (Only roundtrip) */}
            {flight.isRoundtrip && (
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-slate-800 block">{flight.inbound.airline}</span>
                    <span className="text-slate-500 font-bold text-[10px]">{flight.inbound.flightNumber}</span>
                  </div>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-purple-50 border border-purple-150 text-purple-650 rounded">
                    Hạng: {ticketType}
                  </span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 space-y-2.5">
                  <div className="text-[10px] text-purple-650 font-bold uppercase flex items-center justify-between">
                    <span>CHIỀU VỀ</span>
                    <span>{formatDate(searchParams.returnDate)}</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-800 font-extrabold">
                    <div>
                      <span className="block">{formatTime(flight.inbound.departureTime)}</span>
                      <span className="text-[10px] text-slate-500 font-normal">{flight.inbound.departureAirport.city} ({flight.inbound.departureAirport.code})</span>
                    </div>
                    <Plane className="h-4 w-4 text-slate-400 transform -rotate-95" />
                    <div className="text-right">
                      <span className="block">{formatTime(flight.inbound.arrivalTime)}</span>
                      <span className="text-[10px] text-slate-500 font-normal">{flight.inbound.arrivalAirport.city} ({flight.inbound.arrivalAirport.code})</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Billing breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 text-slate-650">
              <div className="flex justify-between">
                <span>Vé Người lớn (x{adults})</span>
                <span>{formatPrice(getTicketPrice(ticketType) * adults)}</span>
              </div>

              {children > 0 && (
                <div className="flex justify-between text-xs">
                  <span>Vé Trẻ em (x{children}, giảm 25%)</span>
                  <span>{formatPrice(getTicketPrice(ticketType) * 0.75 * children)}</span>
                </div>
              )}

              {outboundBaggage > 0 && (
                <div className="flex justify-between text-blue-600">
                  <span>Hành lý ký gửi đi (+{outboundBaggage}kg)</span>
                  <span>{formatPrice(BAGGAGE_PRICES[outboundBaggage])}</span>
                </div>
              )}

              {flight.isRoundtrip && inboundBaggage > 0 && (
                <div className="flex justify-between text-purple-600">
                  <span>Hành lý ký gửi về (+{inboundBaggage}kg)</span>
                  <span>{formatPrice(BAGGAGE_PRICES[inboundBaggage])}</span>
                </div>
              )}

              {selectedSeats && selectedSeats.filter(Boolean).length > 0 && (
                <div className="flex justify-between text-blue-650">
                  <span>Ghế chiều đi ({selectedSeats.filter(Boolean).join(', ')})</span>
                  <span className="font-bold">Đã chọn (Miễn phí)</span>
                </div>
              )}

              {selectedSeatsReturn && selectedSeatsReturn.filter(Boolean).length > 0 && (
                <div className="flex justify-between text-purple-650">
                  <span>Ghế chiều về ({selectedSeatsReturn.filter(Boolean).join(', ')})</span>
                  <span className="font-bold">Đã chọn (Miễn phí)</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600 font-semibold">
                <span>Thuế và phí VAT</span>
                <span className="text-emerald-600 font-bold">Bao gồm</span>
              </div>

              {/* Coupon discount display if applied */}
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Mã giảm giá ({appliedCoupon.coupon.code} -{appliedCoupon.coupon.discountPercent}%)</span>
                  <span>-{formatPrice(getTotalPrice(ticketType) * (appliedCoupon.coupon.discountPercent / 100.0))}</span>
                </div>
              )}

              {/* Coupon Input / Select Section */}
              {step < 6 && (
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
                            {myCoupons.map(mc => {
                              const expText = mc.coupon.expiryDate 
                                ? `HSD: ${new Date(mc.coupon.expiryDate).toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit', year: 'numeric'})}`
                                : 'HSD: Vô hạn';
                              return (
                                <option key={mc.id} value={mc.coupon.code} className="bg-white text-slate-800">
                                  {mc.coupon.code} - Giảm {mc.coupon.discountPercent}% ({expText})
                                </option>
                              );
                            })}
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
                              
                              // Check rawMyCoupons first to see if expired or already used
                              const foundInRaw = rawMyCoupons.find(mc => mc.coupon.code.toUpperCase() === code.toUpperCase());
                              if (foundInRaw) {
                                if (foundInRaw.isUsed) {
                                  setCouponError('Mã giảm giá này đã được sử dụng.');
                                  return;
                                }
                                if (foundInRaw.coupon.expiryDate) {
                                  const today = new Date();
                                  today.setHours(0,0,0,0);
                                  const exp = new Date(foundInRaw.coupon.expiryDate);
                                  exp.setHours(0,0,0,0);
                                  if (exp < today) {
                                    const dateStr = exp.toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit', year: 'numeric'});
                                    setCouponError(`Mã này đã hết hạn vào ngày ${dateStr}.`);
                                    return;
                                  }
                                }
                                setAppliedCoupon(foundInRaw);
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
                                      setRawMyCoupons(prev => [...prev, newClaimed]);
                                      setMyCoupons(prev => [...prev, newClaimed]);
                                      setAppliedCoupon(newClaimed);
                                      setCouponError('');
                                    }).catch(claimErr => {
                                      setCouponError(claimErr.response?.data?.error || 'Không thể nhận mã giảm giá.');
                                    });
                                  } else {
                                    setCouponError('Mã không tồn tại, đã hết hạn hoặc đã được sử dụng.');
                                  }
                                }).catch(() => {
                                  setCouponError('Mã không hợp lệ.');
                                });
                            }}
                            className="bg-blue-650 hover:bg-blue-700 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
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

              <div className="flex justify-between text-slate-800 font-extrabold text-sm pt-2.5 border-t border-slate-200">
                <span>Tổng cộng</span>
                <span className="text-blue-600 text-base">
                  {formatPrice(
                    appliedCoupon
                      ? getTotalPrice(ticketType) * (1.0 - appliedCoupon.coupon.discountPercent / 100.0)
                      : getTotalPrice(ticketType)
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
