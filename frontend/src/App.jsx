import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Navbar from './components/Navbar';
import SearchForm from './components/SearchForm';
import FlightList from './components/FlightList';
import CheckoutForm from './components/CheckoutForm';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import HotelList from './components/HotelList';
import HotelCheckout from './components/HotelCheckout';
import UserProfileDashboard from './components/UserProfileDashboard';
import NewUserCoupons from './components/NewUserCoupons';
import ArticlesPage from './components/ArticlesPage';
import bannerImg from './assets/banner.png';

// Google OAuth Client ID
const GOOGLE_CLIENT_ID = '774344174762-crbq8i4u30cqvqr7mjanp1a2av12from.apps.googleusercontent.com';

// Feature flag: Google login only works when a real Client ID is configured
const GOOGLE_LOGIN_ENABLED = GOOGLE_CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID' && GOOGLE_CLIENT_ID.length > 10;

// Beautiful Real Interactive Map Section (Khám phá mọi nơi)
const ExploreMapSection = () => (
  <div className="mt-12 space-y-6 w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-700">
    <h2 className="text-2xl font-black text-slate-800 px-2">Khám phá mọi nơi</h2>
    <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-xl bg-white min-h-[450px] w-full">
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7864320.0!2d106.0!3d16.0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31157a4dec007355%3A0x7f046b200b1d3c02!2zVmnhu4d0IE5hbQ!5e0!3m2!1svi!2svn!4v1717436000000!5m2!1svi!2svn"
        width="100%"
        height="450"
        style={{ border: 0 }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-[450px] opacity-95 hover:opacity-100 transition-opacity duration-300"
      ></iframe>
    </div>
  </div>
);

// Service Category Section (DANH MỤC DỊCH VỤ)
const CategorySection = ({ onCategoryClick }) => {
  const categories = [
    {
      id: 'flights',
      title: 'Vé máy bay',
      desc: 'Đặt vé nhanh chóng, giá tốt nhất hàng ngày',
      icon: '✈️',
      bgColor: 'bg-blue-50 border-blue-100 text-blue-600 hover:bg-blue-100/60',
      iconBg: 'bg-blue-600 text-white'
    },
    {
      id: 'hotels',
      title: 'Khách sạn',
      desc: 'Hàng ngàn phòng khách sạn sang trọng giá ưu đãi',
      icon: '🏨',
      bgColor: 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100/60',
      iconBg: 'bg-emerald-600 text-white'
    },
    {
      id: 'coupons',
      title: 'Mã giảm giá',
      desc: 'Nhận ngay các mã giảm giá khủng từ đối tác',
      icon: '🎁',
      bgColor: 'bg-orange-50 border-orange-100 text-orange-600 hover:bg-orange-100/60',
      iconBg: 'bg-orange-600 text-white'
    },
    {
      id: 'articles',
      title: 'Cẩm nang & Tin tức',
      desc: 'Kinh nghiệm du lịch, điểm đến & mẹo cực hay',
      icon: '📰',
      bgColor: 'bg-purple-50 border-purple-100 text-purple-600 hover:bg-purple-100/60',
      iconBg: 'bg-purple-600 text-white'
    }
  ];

  return (
    <div id="danh-muc" className="w-full max-w-5xl mx-auto px-2 space-y-6 scroll-mt-24">
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-800">Danh mục dịch vụ</h2>
          <p className="text-xs text-slate-500 mt-0.5">Mọi dịch vụ du lịch hàng đầu ngay trong tầm tay bạn</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onCategoryClick(cat.id)}
            className={`flex flex-col text-left p-5 rounded-2xl border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md cursor-pointer ${cat.bgColor}`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-md ${cat.iconBg} mb-4`}>
              {cat.icon}
            </div>
            <h3 className="font-extrabold text-base text-slate-800">{cat.title}</h3>
            <p className="text-xs text-slate-500 font-semibold mt-1 leading-relaxed">{cat.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  const navigate = useNavigate();

  const handleNavClick = (target) => {
    if (target === 'bai-viet') {
      navigate('/bai-viet');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'home') {
      setPassengerView('search');
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (target === 'danh-muc') {
      navigate('/');
      setPassengerView('search');
      setTimeout(() => {
        const el = document.getElementById('danh-muc');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else if (target === 've-chung-toi') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById('ve-chung-toi');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  const handleCategoryClick = (type) => {
    if (type === 'flights') {
      setActiveServiceTab('flights');
      setPassengerView('search');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (type === 'hotels') {
      setActiveServiceTab('hotels');
      setPassengerView('search');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (type === 'coupons') {
      const el = document.getElementById('uu-dai');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (type === 'articles') {
      navigate('/bai-viet');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Passenger state
  const [passengerView, setPassengerView] = useState('search'); // search, results, checkout, hotel_results, hotel_checkout
  const [searchParams, setSearchParams] = useState(null);
  const [flights, setFlights] = useState([]);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Service tab state: flights vs hotels
  const [activeServiceTab, setActiveServiceTab] = useState('flights');

  // Hotel booking states
  const [hotelSearchParams, setHotelSearchParams] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [searchingHotels, setSearchingHotels] = useState(false);
  const [hotelSearchError, setHotelSearchError] = useState('');

  // Admin Authentication State
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  // ===== User Auth State =====
  const [currentUser, setCurrentUser] = useState(null); // null = not logged in
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Load persisted user session and admin token on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token === 'true') setAdminLoggedIn(true);

    const savedUser = localStorage.getItem('vibeflightUser');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('vibeflightUser');
      }
    }
  }, []);

  const handleAdminLogin = () => {
    setAdminLoggedIn(true);
    localStorage.setItem('adminToken', 'true');
  };

  const handleAdminLogout = () => {
    setAdminLoggedIn(false);
    localStorage.removeItem('adminToken');
  };

  // User login success callback (from AuthModal)
  const handleUserLoginSuccess = (userData) => {
    setCurrentUser(userData);
    localStorage.setItem('vibeflightUser', JSON.stringify(userData));
    setShowAuthModal(false);
  };

  // User logout
  const handleUserLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('vibeflightUser');
  };

  // Call API search flights (Supports both Oneway and Roundtrip)
  const handleSearch = async (params) => {
    setSearchParams(params);
    setSearching(true);
    setSearchError('');
    setPassengerView('results');

    try {
      if (params.tripType === 'roundtrip') {
        // Roundtrip search: parallel requests for outbound and inbound leg
        const [outboundRes, inboundRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/flights/search`, {
            params: {
              from: params.from,
              to: params.to,
              date: params.date,
              passengers: params.passengers
            }
          }),
          axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/flights/search`, {
            params: {
              from: params.to,
              to: params.from,
              date: params.returnDate,
              passengers: params.passengers
            }
          })
        ]);

        const outboundFlights = outboundRes.data;
        const inboundFlights = inboundRes.data;

        // Pair outbound & inbound flights of the same airline
        const paired = [];
        outboundFlights.forEach(out => {
          inboundFlights.forEach(inb => {
            if (out.airline === inb.airline) {
              paired.push({
                id: `rt-${out.id}-${inb.id}`,
                isRoundtrip: true,
                outbound: out,
                inbound: inb,
                airline: out.airline,
                flightNumber: `${out.flightNumber} / ${inb.flightNumber}`,
                price: out.price + inb.price,
                availableSeats: Math.min(out.availableSeats, inb.availableSeats),
                departureTime: out.departureTime,
                arrivalTime: out.arrivalTime
              });
            }
          });
        });

        let finalFlights = paired;
        if (params.airline) {
          finalFlights = finalFlights.filter(f => f.airline === params.airline);
        }
        setFlights(finalFlights);
      } else {
        // One-way search
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/flights/search`, {
          params: {
            from: params.from,
            to: params.to,
            date: params.date,
            passengers: params.passengers
          }
        });

        let finalFlights = response.data;
        if (params.airline) {
          finalFlights = finalFlights.filter(f => f.airline === params.airline);
        }
        setFlights(finalFlights);
      }
    } catch (err) {
      console.error("Lỗi tìm kiếm chuyến bay:", err);
      setSearchError("Không thể kết nối đến máy chủ Backend để tìm chuyến bay. Vui lòng kiểm tra Backend.");
      setFlights([]);
    } finally {
      setSearching(false);
    }
  };

  // Call API search hotels
  const handleHotelSearch = async (params) => {
    setHotelSearchParams(params);
    setSearchingHotels(true);
    setHotelSearchError('');
    setPassengerView('hotel_results');

    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/hotels`, {
        params: { city: params.city }
      });
      setHotels(response.data);
    } catch (err) {
      console.error("Lỗi tìm kiếm khách sạn:", err);
      setHotelSearchError("Không thể kết nối đến máy chủ Backend để tìm khách sạn. Vui lòng kiểm tra kết nối.");
      setHotels([]);
    } finally {
      setSearchingHotels(false);
    }
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={handleUserLoginSuccess}
          googleEnabled={GOOGLE_LOGIN_ENABLED}
        />
      )}

      <Routes>
        {/* Route 1: Customer Flight Booking page */}
        <Route path="/" element={
          <div className="relative min-h-screen pb-16 flex flex-col bg-slate-50 text-slate-800">

            <Navbar
              onSearchClick={() => {
                setPassengerView('search');
                navigate('/');
              }}
              currentUser={currentUser}
              onOpenAuth={() => setShowAuthModal(true)}
              onLogout={handleUserLogout}
              onProfileClick={() => setPassengerView('profile_dashboard')}
              onNavClick={handleNavClick}
              onCategorySelect={handleCategoryClick}
            />

            {/* Scenic Banner section when in Search Mode */}
            {passengerView === 'search' && (
              <div className="relative w-full h-[460px] sm:h-[500px] flex flex-col justify-end bg-slate-100 overflow-hidden shadow-inner">
                {/* Banner image background */}
                <div className="absolute inset-0 z-0">
                  <img src={bannerImg} className="w-full h-full object-cover select-none" alt="Travel Banner" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-900/10 to-slate-900/35"></div>
                </div>

                {/* Text Content */}
                <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-12">
                  <div className="max-w-xl text-left drop-shadow-md select-none">
                    <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                      Khám phá thế giới cùng <span className="text-blue-400">VibeFlight</span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-100 font-bold mt-2">
                      Tìm kiếm chặng bay tốt nhất và phòng khách sạn tiện nghi nhất chỉ với vài cú nhấp chuột.
                    </p>
                  </div>
                </div>

                {/* Inner white shape at the bottom for smooth overlay layout */}
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-slate-50 to-slate-50/0 z-0 pointer-events-none"></div>
              </div>
            )}

            {/* Main Content Area */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">

              {/* Floating search form under scenic banner in search mode */}
              {passengerView === 'search' && (
                <div className="relative -mt-24 z-30 mb-12">
                  <SearchForm
                    onSearch={handleSearch}
                    initialParams={searchParams}
                    activeServiceTab={activeServiceTab}
                    setActiveServiceTab={(tab) => {
                      setActiveServiceTab(tab);
                      setPassengerView('search');
                    }}
                    onHotelSearch={handleHotelSearch}
                  />
                </div>
              )}

              {/* Compact search form in flight or hotel results mode */}
              {(passengerView === 'results' || passengerView === 'hotel_results') && (
                <div className="py-4 border-b border-slate-200 mb-6 pb-6">
                  <SearchForm
                    onSearch={handleSearch}
                    initialParams={searchParams}
                    activeServiceTab={activeServiceTab}
                    setActiveServiceTab={(tab) => {
                      setActiveServiceTab(tab);
                      setPassengerView('search');
                    }}
                    onHotelSearch={handleHotelSearch}
                  />
                </div>
              )}

              {/* In Search View: Show Coupons and Map Section */}
              {passengerView === 'search' && (
                <div className="space-y-12">
                  {/* Dành riêng cho người dùng mới */}
                  <NewUserCoupons
                    currentUser={currentUser}
                    onOpenAuth={() => setShowAuthModal(true)}
                  />

                  {/* Bản đồ khám phá */}
                  <ExploreMapSection />
                </div>
              )}

              {/* In Results View: Show flights list */}
              {passengerView === 'results' && (
                <div className="pt-2 animate-in fade-in duration-300">
                  {searching ? (
                    <div className="flex flex-col items-center justify-center py-24">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <p className="text-slate-500 mt-4 font-semibold text-sm">Đang tìm kiếm chuyến bay phù hợp...</p>
                    </div>
                  ) : searchError ? (
                    <div className="w-full max-w-4xl mx-auto space-y-6">
                      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-sm flex items-center gap-3">
                        <span>{searchError}</span>
                      </div>
                      <button
                        onClick={() => setPassengerView('search')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
                      >
                        Quay lại Tìm kiếm
                      </button>
                    </div>
                  ) : (
                    <FlightList
                      flights={flights}
                      searchParams={searchParams}
                      onSelectFlight={(flight) => {
                        setSelectedFlight(flight);
                        setPassengerView('checkout');
                      }}
                      onBack={() => setPassengerView('search')}
                    />
                  )}
                </div>
              )}

              {/* Checkout Form */}
              {passengerView === 'checkout' && selectedFlight && (
                <CheckoutForm
                  flight={selectedFlight}
                  searchParams={searchParams}
                  currentUser={currentUser}
                  onOpenAuth={() => setShowAuthModal(true)}
                  onBack={() => setPassengerView('results')}
                  onBookingSuccess={() => {
                    setSelectedFlight(null);
                    setSearchParams(null);
                    setFlights([]);
                    setPassengerView('search');
                  }}
                />
              )}

              {/* In Hotel Results View: Show hotels list */}
              {passengerView === 'hotel_results' && (
                <div className="pt-2 animate-in fade-in duration-300">
                  {searchingHotels ? (
                    <div className="flex flex-col items-center justify-center py-24">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                      <p className="text-slate-500 mt-4 font-semibold text-sm">Đang tìm kiếm khách sạn phù hợp...</p>
                    </div>
                  ) : hotelSearchError ? (
                    <div className="w-full max-w-4xl mx-auto space-y-6 text-left">
                      <div className="p-4 rounded-xl bg-red-50 border border-red-250 text-red-750 text-sm flex items-center gap-3">
                        <span>{hotelSearchError}</span>
                      </div>
                      <button
                        onClick={() => setPassengerView('search')}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
                      >
                        Quay lại Tìm kiếm
                      </button>
                    </div>
                  ) : (
                    <HotelList
                      hotels={hotels}
                      searchParams={hotelSearchParams}
                      onSelectHotel={(hotel) => {
                        setSelectedHotel(hotel);
                        setPassengerView('hotel_checkout');
                      }}
                      onBack={() => setPassengerView('search')}
                    />
                  )}
                </div>
              )}

              {/* Hotel Checkout Form */}
              {passengerView === 'hotel_checkout' && selectedHotel && (
                <HotelCheckout
                  hotel={selectedHotel}
                  searchParams={hotelSearchParams}
                  currentUser={currentUser}
                  onOpenAuth={() => setShowAuthModal(true)}
                  onBack={() => setPassengerView('hotel_results')}
                  onBookingSuccess={() => {
                    setSelectedHotel(null);
                    setHotelSearchParams(null);
                    setHotels([]);
                    setPassengerView('search');
                  }}
                />
              )}

              {/* User Profile Dashboard */}
              {passengerView === 'profile_dashboard' && currentUser && (
                <UserProfileDashboard
                  currentUser={currentUser}
                  onBack={() => setPassengerView('search')}
                  onOpenAuth={() => setShowAuthModal(true)}
                />
              )}
            </main>
            <Footer />
          </div>
        } />

        {/* Route 2: Separate Admin Dashboard page */}
        <Route path="/admin" element={
          <div className="relative min-h-screen pb-16 bg-slate-50 text-slate-800 flex flex-col">
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
              <AdminDashboard
                isLoggedIn={adminLoggedIn}
                onLoginSuccess={handleAdminLogin}
                onLogout={handleAdminLogout}
              />
            </main>
          </div>
        } />

        {/* Route 3: Separate Articles page */}
        <Route path="/bai-viet" element={
          <ArticlesPage
            currentUser={currentUser}
            onOpenAuth={() => setShowAuthModal(true)}
            onLogout={handleUserLogout}
            onProfileClick={() => setPassengerView('profile_dashboard')}
            onNavClick={handleNavClick}
          />
        } />
      </Routes>
    </GoogleOAuthProvider>
  );
}
