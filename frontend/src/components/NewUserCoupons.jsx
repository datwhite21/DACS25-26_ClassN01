import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Ticket, Tag, Check, Gift, AlertCircle } from 'lucide-react';

export default function NewUserCoupons({ currentUser, onOpenAuth }) {
  const [coupons, setCoupons] = useState([]);
  const [myCoupons, setMyCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchActiveCoupons();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchMyCoupons();
    } else {
      setMyCoupons([]);
    }
  }, [currentUser]);

  const fetchActiveCoupons = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/active`);
      setCoupons(res.data || []);
    } catch (err) {
      console.error("Lỗi lấy danh sách coupon hoạt động:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyCoupons = async () => {
    if (!currentUser?.id) return;
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/my-coupons?userId=${currentUser.id}`);
      setMyCoupons(res.data || []);
    } catch (err) {
      console.error("Lỗi lấy danh sách coupon của tôi:", err);
    }
  };

  const handleClaim = async (coupon) => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }

    setClaimingId(coupon.id);
    setMessage({ text: '', type: '' });

    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/coupons/claim`, {
        userId: currentUser.id,
        couponId: coupon.id
      });
      
      setMessage({ text: `Chúc mừng! Bạn đã nhận thành công mã giảm giá ${coupon.code}.`, type: 'success' });
      fetchMyCoupons();
      fetchActiveCoupons(); // Refresh stock
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Không thể nhận mã giảm giá. Vui lòng thử lại.';
      setMessage({ text: errMsg, type: 'error' });
    } finally {
      setClaimingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-6">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (coupons.length === 0) {
    return null; // Don't render the section if there are no active coupons
  }

  // Helper to determine status
  const getCouponStatus = (couponId) => {
    const claimed = myCoupons.find(mc => mc.coupon.id === couponId);
    if (!claimed) return 'claimable';
    return claimed.isUsed ? 'used' : 'claimed';
  };

  const getExpiryText = (expiryDateStr) => {
    if (!expiryDateStr) return 'HSD: Vô hạn';
    const d = new Date(expiryDateStr);
    const dateFormatted = d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    return `HSD: ${dateFormatted}`;
  };

  const getExpiringSoonText = (expiryDateStr) => {
    if (!expiryDateStr) return null;
    const today = new Date();
    today.setHours(0,0,0,0);
    const exp = new Date(expiryDateStr);
    exp.setHours(0,0,0,0);
    const diffTime = exp - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays >= 0 && diffDays <= 7) {
      return `⚠️ Sắp hết hạn (còn ${diffDays} ngày)`;
    }
    return null;
  };

  return (
    <div id="uu-dai" className="w-full max-w-5xl mx-auto px-2 space-y-6 scroll-mt-24">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-orange-100 p-2 rounded-xl text-orange-600">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800">Dành riêng cho người dùng mới</h2>
            <p className="text-xs text-slate-500 mt-0.5">Nhận ưu đãi độc quyền cho chuyến bay và khách sạn của bạn</p>
          </div>
        </div>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-sm border flex items-center gap-3 animate-in fade-in duration-200 ${
          message.type === 'success' 
            ? 'bg-emerald-50 border-emerald-250 text-emerald-800' 
            : 'bg-red-50 border-red-200 text-red-850'
        }`}>
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="font-semibold">{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coupons.map((coupon) => {
          const status = getCouponStatus(coupon.id);
          const isClaimed = status === 'claimed';
          const isUsed = status === 'used';
          
          return (
            <div 
              key={coupon.id} 
              className="relative flex items-stretch h-32 rounded-2xl overflow-hidden border border-slate-200/80 bg-white hover:shadow-lg hover:border-slate-350/80 transition-all duration-300"
            >
              {/* Left Column: Value Display (Orange Gradient background) */}
              <div className="w-1/3 bg-gradient-to-br from-orange-500 to-amber-500 flex flex-col justify-center items-center text-white p-3 shrink-0 relative">
                <span className="text-2xl font-black">{coupon.discountPercent}%</span>
                <span className="text-[10px] font-bold tracking-wider uppercase opacity-90 mt-1">GIẢM GIÁ</span>
                
                {/* Perforated ticket circles cutout inside container */}
                <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-50 border border-slate-200/80"></div>
                <div className="absolute bottom-0 right-0 transform translate-x-1/2 translate-y-1/2 w-4 h-4 rounded-full bg-slate-50 border border-slate-200/80"></div>
              </div>

              {/* Dotted Divider Line */}
              <div className="w-px border-l-2 border-dashed border-slate-200 relative my-2 shrink-0"></div>

              {/* Right Column: Details & Claim Button */}
              <div className="flex-1 p-4 flex flex-col justify-between min-w-0 bg-white">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block bg-slate-100 bg-slate-100 text-slate-700 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                      {coupon.category === 'ALL' ? 'Tất cả' : coupon.category === 'FLIGHT' ? 'Vé Máy Bay' : 'Khách Sạn'}
                    </span>
                    <span className="text-[10px] font-bold text-orange-600 truncate">
                      Mã: {coupon.code}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-800 line-clamp-1 leading-snug">{coupon.description}</h3>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-semibold">
                    <span>Số lượng: <strong className="text-slate-700">{coupon.quantity}</strong></span>
                    <span className="font-bold text-slate-650">{getExpiryText(coupon.expiryDate)}</span>
                  </div>
                  {getExpiringSoonText(coupon.expiryDate) && (
                    <div className="text-[9px] font-black text-amber-600">
                      {getExpiringSoonText(coupon.expiryDate)}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mt-2 gap-2">
                  {isUsed ? (
                    <span className="w-full text-center py-1.5 bg-slate-100 text-slate-400 text-xs font-bold rounded-xl flex items-center justify-center gap-1">
                      <Check className="h-3.5 w-3.5" />
                      Đã sử dụng
                    </span>
                  ) : isClaimed ? (
                    <span className="w-full text-center py-1.5 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-xl border border-emerald-250/50 flex items-center justify-center gap-1">
                      <Check className="h-3.5 w-3.5" />
                      Đã nhận
                    </span>
                  ) : (
                    <button
                      onClick={() => handleClaim(coupon)}
                      disabled={claimingId === coupon.id}
                      className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold rounded-xl transition-all duration-200 shadow-sm hover:shadow-blue-500/10 cursor-pointer disabled:opacity-50 text-center"
                    >
                      {claimingId === coupon.id ? 'Đang nhận...' : 'Nhận ngay'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
