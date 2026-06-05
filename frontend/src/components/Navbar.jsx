import React, { useState, useRef, useEffect } from 'react';
import { Plane, User, LogOut, ChevronDown, Menu, X } from 'lucide-react';

export default function Navbar({ onSearchClick, currentUser, onOpenAuth, onLogout, onProfileClick, onNavClick, onCategorySelect }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const navLinks = [
    { label: 'TRANG CHỦ', target: 'home' },
    { label: 'DANH MỤC',  target: 'danh-muc' },
    { label: 'BÀI VIẾT',  target: 'bai-viet' },
    { label: 'VỀ CHÚNG TÔI', target: 've-chung-toi' },
  ];

  const mobileNavLinks = [
    { label: 'TRANG CHỦ', target: 'home' },
    { label: 'VÉ MÁY BAY', target: 'flights_cat' },
    { label: 'KHÁCH SẠN', target: 'hotels_cat' },
    { label: 'MÃ GIẢM GIÁ', target: 'coupons_cat' },
    { label: 'BÀI VIẾT', target: 'bai-viet' },
    { label: 'VỀ CHÚNG TÔI', target: 've-chung-toi' },
  ];

  const handleNav = (target) => {
    setMobileMenuOpen(false);
    if (target === 'flights_cat') {
      if (onCategorySelect) onCategorySelect('flights');
    } else if (target === 'hotels_cat') {
      if (onCategorySelect) onCategorySelect('hotels');
    } else if (target === 'coupons_cat') {
      if (onCategorySelect) onCategorySelect('coupons');
    } else {
      if (onNavClick) onNavClick(target);
    }
  };

  return (
    <nav className="border-b border-slate-100 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={onSearchClick}>
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-500/20">
              <Plane className="h-6 w-6 transform rotate-45" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-800">VibeFlight</span>
          </div>

          {/* Center nav links — desktop only */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => {
              if (link.target === 'danh-muc') {
                return (
                  <div key={link.target} className="relative group py-2">
                    <button className="px-4 py-2 text-xs font-extrabold text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-150 tracking-wider cursor-pointer uppercase flex items-center gap-1">
                      <span>{link.label}</span>
                      <ChevronDown className="h-3 w-3 text-slate-400 group-hover:text-blue-600 group-hover:rotate-180 transition-transform duration-200" />
                    </button>
                    
                    {/* Hover Dropdown */}
                    <div className="absolute left-1/2 -translate-x-1/2 mt-1 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 py-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <button
                        onClick={() => onCategorySelect && onCategorySelect('flights')}
                        className="w-full text-left px-4 py-2.5 hover:bg-blue-50/50 group/item transition-colors cursor-pointer flex items-center gap-3"
                      >
                        <span className="text-lg bg-blue-50 group-hover/item:bg-blue-100 p-1.5 rounded-lg">✈️</span>
                        <div>
                          <div className="text-xs font-bold text-slate-800 group-hover/item:text-blue-600">Vé máy bay</div>
                          <div className="text-[10px] text-slate-500">Đặt vé nhanh chóng, giá tốt nhất</div>
                        </div>
                      </button>
                      <button
                        onClick={() => onCategorySelect && onCategorySelect('hotels')}
                        className="w-full text-left px-4 py-2.5 hover:bg-emerald-50/50 group/item transition-colors cursor-pointer flex items-center gap-3"
                      >
                        <span className="text-lg bg-emerald-50 group-hover/item:bg-emerald-100 p-1.5 rounded-lg">🏨</span>
                        <div>
                          <div className="text-xs font-bold text-slate-800 group-hover/item:text-emerald-600">Khách sạn</div>
                          <div className="text-[10px] text-slate-500">Hàng ngàn phòng giá tốt nhất</div>
                        </div>
                      </button>
                      <button
                        onClick={() => onCategorySelect && onCategorySelect('coupons')}
                        className="w-full text-left px-4 py-2.5 hover:bg-orange-50/50 group/item transition-colors cursor-pointer flex items-center gap-3"
                      >
                        <span className="text-lg bg-orange-50 group-hover/item:bg-orange-100 p-1.5 rounded-lg">🎁</span>
                        <div>
                          <div className="text-xs font-bold text-slate-800 group-hover/item:text-orange-600">Mã giảm giá</div>
                          <div className="text-[10px] text-slate-500">Ưu đãi giảm giá vé cực khủng</div>
                        </div>
                      </button>
                      <button
                        onClick={() => onCategorySelect && onCategorySelect('articles')}
                        className="w-full text-left px-4 py-2.5 hover:bg-purple-50/50 group/item transition-colors cursor-pointer flex items-center gap-3"
                      >
                        <span className="text-lg bg-purple-50 group-hover/item:bg-purple-100 p-1.5 rounded-lg">📰</span>
                        <div>
                          <div className="text-xs font-bold text-slate-800 group-hover/item:text-purple-600">Cẩm nang & Tin tức</div>
                          <div className="text-[10px] text-slate-500">Mẹo và kinh nghiệm du lịch</div>
                        </div>
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <button
                  key={link.target}
                  onClick={() => handleNav(link.target)}
                  className="px-4 py-2 text-xs font-extrabold text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-150 tracking-wider cursor-pointer uppercase"
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer border border-slate-200"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {currentUser ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-blue-500/40 hover:bg-slate-100 transition-all duration-200 group cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black shadow-sm">
                    {getInitials(currentUser.fullName)}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 max-w-[120px] truncate hidden sm:block">
                    {currentUser.fullName}
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 py-2 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-black">
                          {getInitials(currentUser.fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-800 truncate">{currentUser.fullName}</div>
                          <div className="text-xs text-slate-500 truncate">{currentUser.email}</div>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => { setDropdownOpen(false); onProfileClick(); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-50 transition-colors text-left cursor-pointer"
                    >
                      <User className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold">Hồ sơ & Đặt chỗ</span>
                    </button>
                    <button
                      onClick={() => { setDropdownOpen(false); onLogout(); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:text-red-600 hover:bg-red-50/60 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span className="font-semibold">Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 h-10 rounded-xl font-semibold transition-all duration-200 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 text-sm cursor-pointer"
              >
                <User className="h-4 w-4" />
                <span>Đăng nhập</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 py-3 space-y-1 animate-in fade-in slide-in-from-top-2 duration-150">
            {mobileNavLinks.map(link => (
              <button
                key={link.target}
                onClick={() => handleNav(link.target)}
                className="w-full text-left px-4 py-3 text-sm font-extrabold text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer uppercase tracking-wider"
              >
                {link.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
