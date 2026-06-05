import React, { useState } from 'react';
import { BookOpen, Calendar, ArrowLeft, ArrowRight, Tag, Search, Filter } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';

// Import local assets
import articleBeach from '../assets/article_beach.png';
import articleTips from '../assets/article_tips.png';
import articleSeats from '../assets/article_seats.png';
import articleHotel from '../assets/article_hotel.png';
import articleCoupons from '../assets/article_coupons.png';
import articleBudget from '../assets/article_budget.png';

const ARTICLES = [
  {
    id: 1,
    title: 'Top 5 điểm đến hè 2025 không thể bỏ lỡ',
    summary: 'Mùa hè đang gõ cửa, hãy cùng VibeFlight khám phá 5 bãi biển thiên đường tuyệt mỹ trên dải đất hình chữ S, nơi bạn có thể trốn cái nóng và tận hưởng trọn vẹn những phút giây thư giãn bên gia đình.',
    content: 'Mùa hè là khoảng thời gian tuyệt vời nhất để gác lại những lo toan của cuộc sống thường nhật và tự thưởng cho mình cùng gia đình một chuyến đi đầy ắp những kỷ niệm đẹp. Dưới đây là 5 bãi biển thiên đường tại Việt Nam được VibeFlight bình chọn là điểm đến không thể bỏ qua trong mùa hè năm nay:\n\n1. Phú Quốc - Đảo Ngọc thiên đường: Với làn nước biển trong xanh màu ngọc bích, bãi cát trắng mịn như kem tại Bãi Sao hay vẻ hoang sơ thơ mộng của Hòn Móng Tay, Phú Quốc luôn là lựa chọn hàng đầu cho các kỳ nghỉ dưỡng cao cấp.\n\n2. Nha Trang - Vịnh biển năng động: Không chỉ có những bãi tắm trải dài tuyệt đẹp, vịnh Nha Trang còn quyến rũ du khách bởi những rặng san hô rực rỡ tại Hòn Mun và công viên giải trí hàng đầu thế giới VinWonders.\n\n3. Đà Nẵng - Thành phố đáng sống: Bãi biển Mỹ Khê - một trong những bãi biển quyến rũ nhất hành tinh - sẽ mang đến cho bạn những trải nghiệm thể thao biển sôi động và khoảng thời gian thư giãn ngắm hoàng hôn lãng mạn.\n\n4. Quy Nhơn - Vẻ đẹp hoang sơ kỳ vĩ: Kỳ Co và Eo Gió là hai địa danh nổi bật với vách đá hùng vĩ, bãi cát vàng óng ánh ôm trọn làn nước xanh như ngọc. Nơi đây giữ trọn nét bình yên, mộc mạc nguyên sơ.\n\n5. Hạ Long - Kỳ quan thế giới giữa lòng đại dương: Hành trình du thuyền len lỏi qua hàng ngàn đảo đá vôi kỳ vĩ trên vịnh Hạ Long, ngắm nhìn hang Sửng Sốt hay leo lên đỉnh Ti Tốp để bao quát toàn cảnh vịnh sẽ mang lại những cảm xúc khó tả.',
    tag: 'Điểm đến',
    tagColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    date: '01/06/2025',
    image: articleBeach,
    readTime: '5 phút đọc'
  },
  {
    id: 2,
    title: 'Bí quyết đặt vé máy bay giá rẻ nhất',
    summary: 'Đặt vé sớm bao lâu là tốt nhất? Khung giờ nào vé rẻ nhất? Cùng tìm hiểu những mẹo săn vé thông minh giúp bạn tiết kiệm đến 40% chi phí di chuyển cho chuyến đi tiếp theo.',
    content: 'Việc săn vé máy bay giá rẻ không chỉ đơn thuần là sự may mắn, mà nó đòi hỏi một số bí quyết và mẹo nhỏ mà bất cứ tín đồ dịch chuyển nào cũng nên trang bị. Dưới đây là những kinh nghiệm xương máu được VibeFlight đúc kết:\n\n1. Đặt vé trước ít nhất 1-3 tháng: Đối với các chặng bay quốc nội thông thường, việc đặt vé sớm trước 1 đến 3 tháng sẽ giúp bạn có cơ hội tiếp cận với dải giá vé thấp nhất của các hãng hàng không.\n\n2. Tránh đặt vé vào cuối tuần: Cuối tuần (Thứ sáu đến Chủ nhật) là thời điểm lưu lượng truy cập tìm kiếm vé cao nhất và các hãng thường tăng giá nhẹ. Hãy ưu tiên tìm và mua vé vào các ngày giữa tuần như thứ Ba hoặc thứ Tư.\n\n3. Lựa chọn khung giờ bay sáng sớm hoặc đêm muộn: Những chuyến bay lúc 5h sáng hoặc 23h đêm thường có mức giá rẻ hơn đáng kể so với các khung giờ vàng trong ngày. Nếu bạn không ngại di chuyển ban đêm, đây là một cách tiết kiệm chi phí cực tốt.\n\n4. Theo dõi các chương trình ưu đãi lớn: Các hãng hàng không luôn tung ra các chương trình flash-sale định kỳ. Hãy đăng ký email nhận tin và sử dụng bộ lọc tìm kiếm ưu đãi của VibeFlight để không bỏ lỡ bất cứ mã giảm giá nào.',
    tag: 'Tips',
    tagColor: 'bg-blue-50 text-blue-600 border-blue-100',
    date: '28/05/2025',
    image: articleTips,
    readTime: '4 phút đọc'
  },
  {
    id: 3,
    title: 'VibeFlight ra mắt tính năng chọn ghế online',
    summary: 'Trải nghiệm cá nhân hóa hành trình bay nâng tầm với tính năng sơ đồ ghế thông minh thế hệ mới từ VibeFlight. Xem trước view chỗ ngồi, khoảng để chân và chọn vị trí yêu thích chỉ trong 30 giây.',
    content: 'Nhằm mang lại trải nghiệm tiện nghi tối đa cho quý hành khách, VibeFlight chính thức công bố tính năng sơ đồ ghế thông minh online thế hệ mới trực tiếp tại bước đặt vé:\n\n1. Sơ đồ 3D mô phỏng cabin chuẩn xác: Hành khách có thể trực quan hóa khoang máy bay, nhìn rõ vị trí ghế của mình so với lối thoát hiểm, cửa ra vào và khu vực nhà vệ sinh.\n\n2. Phân loại màu sắc ghế trực quan: Hệ thống phân chia rõ ràng các phân hạng ghế ngồi: Ghế Premium thương gia (màu vàng), Ghế tiêu chuẩn (màu xanh dương) và Ghế tiết kiệm. Khoảng để chân và góc ngả lưng của từng ghế đều hiển thị chi tiết.\n\n3. Lựa chọn chỗ ngồi chỉ với 1 chạm: Ở bước Checkout, hành khách có thể trực tiếp chọn vị trí mong muốn cho từng người trong đoàn bay chỉ trong 30 giây và xác nhận giữ chỗ tức thì trên hệ thống toàn cầu.',
    tag: 'Tin tức',
    tagColor: 'bg-purple-50 text-purple-600 border-purple-100',
    date: '24/05/2025',
    image: articleSeats,
    readTime: '3 phút đọc'
  },
  {
    id: 4,
    title: 'Khách sạn 5 sao Đà Nẵng đáng nghỉ nhất 2025',
    summary: 'Danh sách các khu nghỉ dưỡng, khách sạn cao cấp sát biển Mỹ Khê có thiết kế ấn tượng, bể bơi vô cực ngắm hoàng hôn đỉnh cao cùng dịch vụ chuẩn thượng lưu đang giảm giá cực hot trên VibeFlight.',
    content: 'Đà Nẵng luôn nổi tiếng với những bãi biển xanh cát trắng trải dài cùng hệ thống resort nghỉ dưỡng sang trọng đẳng cấp thế giới. Dưới đây là những khách sạn 5 sao đáng để bạn trải nghiệm nhất mùa hè này:\n\n1. InterContinental Danang Sun Peninsula Resort: Nằm nép mình bên bán đảo Sơn Trà hoang sơ, tuyệt tác kiến trúc của KTS Bill Bensley này mang lại không gian nghỉ dưỡng biệt lập, xa hoa với tầm nhìn bao trọn biển Đông.\n\n2. Hyatt Regency Danang Resort & Spa: Tọa lạc ngay trên bãi biển Non Nước hiền hòa, resort sở hữu thiết kế đương đại tinh tế, hệ thống hồ bơi rộng lớn và khu spa trị liệu đẳng cấp thế giới.\n\n3. Pullman Danang Beach Resort: Điểm nhấn nổi bật là hồ bơi vô cực sát biển và các nhà hàng ẩm thực phong phú. Khách sạn cực kỳ phù hợp cho các gia đình có trẻ em nhờ khu vui chơi trong nhà tiện nghi.',
    tag: 'Điểm đến',
    tagColor: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    date: '20/05/2025',
    image: articleHotel,
    readTime: '6 phút đọc'
  },
  {
    id: 5,
    title: 'Cách sử dụng mã giảm giá hiệu quả',
    summary: 'Làm thế nào để cộng dồn ưu đãi? Hướng dẫn từng bước nhận và kích hoạt coupon người dùng mới tại bước thanh toán để tối đa hóa số tiền tiết kiệm khi đặt cả vé máy bay lẫn khách sạn.',
    content: 'Sử dụng mã giảm giá (coupon) là cách nhanh nhất để tối ưu hóa chi phí cho chuyến đi của bạn. VibeFlight chia sẻ cẩm nang hướng dẫn sử dụng và săn mã giảm giá đạt hiệu quả tiết kiệm cao nhất:\n\n1. Săn mã giảm giá tại trang chủ: Ngay khi đăng nhập, hãy truy cập vào mục "Mã giảm giá cho bạn" để thu thập các mã giảm giá cho thành viên mới hoặc mã ưu đãi bay theo mùa.\n\n2. Đọc kỹ điều kiện áp dụng của mã: Mỗi mã giảm giá đều đi kèm thời hạn sử dụng và giá trị đơn hàng tối thiểu. Hãy kiểm tra kỹ hạn dùng và hạng vé được áp dụng trước khi thanh toán.\n\n3. Nhập mã tại bước thanh toán giả lập: Khi tiến hành đặt vé ở bước 6, hãy nhập mã code đã lưu vào ô "Nhập mã giảm giá". Hệ thống sẽ tự động trừ đi số tiền tương ứng và hiển thị giá trị thanh toán cuối cùng.',
    tag: 'Ưu đãi',
    tagColor: 'bg-orange-50 text-orange-600 border-orange-100',
    date: '15/05/2025',
    image: articleCoupons,
    readTime: '4 phút đọc'
  },
  {
    id: 6,
    title: 'Du lịch tiết kiệm: Kinh nghiệm bay từ HAN đến SGN',
    summary: 'Cẩm nang trọn gói dành riêng cho những ai đang chuẩn bị thực hiện hành trình Hà Nội - TP. Hồ Chí Minh. Lựa chọn hãng bay phù hợp, tối ưu hành lý ký gửi và những điểm đến ăn uống chuẩn bản địa.',
    content: 'Chặng bay nhộn nhịp nhất Việt Nam từ Hà Nội (HAN) đi TP. Hồ Chí Minh (SGN) luôn thu hút đông đảo lượng khách du lịch và công tác mỗi ngày. Để có một hành trình an toàn, thuận lợi và tiết kiệm nhất, hãy lưu lại cẩm nang dưới đây:\n\n1. Lựa chọn hãng bay phù hợp với túi tiền: Vietnam Airlines mang đến trải nghiệm đầy đủ hành lý ký gửi kèm suất ăn nhẹ. Vietjet Air và Bamboo Airways là lựa chọn kinh tế hơn nếu bạn chỉ mang theo hành lý xách tay nhẹ nhàng.\n\n2. Tối ưu hóa trọng lượng hành lý: Tiêu chuẩn xách tay thông thường là 7kg. Hãy chắc chắn bạn cân đo hành lý tại nhà để tránh việc phải đóng thêm phí hành lý quá cước đắt đỏ tại sân bay.\n\n3. Di chuyển từ sân bay Tân Sơn Nhất về trung tâm giá rẻ: Thay vì đi taxi đắt đỏ, hành khách có thể lựa chọn tuyến xe buýt 109 hoặc 152 đỗ ngay tại cửa ga đến để di chuyển vào trung tâm quận 1 với giá chỉ dưới 20.000 VNĐ.',
    tag: 'Tips',
    tagColor: 'bg-blue-50 text-blue-600 border-blue-100',
    date: '10/05/2025',
    image: articleBudget,
    readTime: '5 phút đọc'
  }
];

const TAGS = ['Tất cả', 'Tips', 'Ưu đãi', 'Điểm đến', 'Tin tức'];

export default function ArticlesPage({ currentUser, onOpenAuth, onLogout, onProfileClick, onNavClick }) {
  const [selectedTag, setSelectedTag] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const filteredArticles = ARTICLES.filter(article => {
    const matchesTag = selectedTag === 'Tất cả' || article.tag === selectedTag;
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          article.tag.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  if (selectedArticle) {
    return (
      <div className="relative min-h-screen pb-16 flex flex-col bg-slate-50 text-slate-800">
        <Navbar
          onSearchClick={() => {
            setSelectedArticle(null);
            onNavClick('home');
          }}
          currentUser={currentUser}
          onOpenAuth={onOpenAuth}
          onLogout={onLogout}
          onProfileClick={onProfileClick}
          onNavClick={(target) => {
            setSelectedArticle(null);
            onNavClick(target);
          }}
        />

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-550 mb-6 select-none">
            <span className="hover:text-blue-600 cursor-pointer" onClick={() => { setSelectedArticle(null); onNavClick('home'); }}>Trang chủ</span>
            <span>/</span>
            <span className="hover:text-blue-600 cursor-pointer" onClick={() => { setSelectedArticle(null); }}>Bài viết</span>
            <span>/</span>
            <span className="text-slate-800 truncate max-w-[200px]">{selectedArticle.title}</span>
          </div>

          <button
            onClick={() => {
              setSelectedArticle(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm transition-all cursor-pointer mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại danh sách</span>
          </button>

          <article className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
            <div className="relative h-[300px] sm:h-[400px] w-full select-none">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/10 to-transparent"></div>
              <div className="absolute bottom-6 left-6 sm:left-8">
                <span className={`inline-block px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider shadow-md ${selectedArticle.tagColor}`}>
                  {selectedArticle.tag}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 border-b border-slate-100 space-y-4">
              <div className="flex items-center gap-3 text-xs text-slate-450 font-bold">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" /> {selectedArticle.date}
                </span>
                <span>•</span>
                <span>{selectedArticle.readTime}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-slate-800 leading-tight">
                {selectedArticle.title}
              </h1>
            </div>

            <div className="p-6 sm:p-8 text-slate-700 space-y-6 leading-relaxed font-medium text-sm sm:text-base">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 italic font-semibold leading-relaxed">
                {selectedArticle.summary}
              </div>

              {selectedArticle.content.split('\n\n').map((para, idx) => {
                if (para.trim().startsWith('1.') || para.trim().startsWith('2.') || para.trim().startsWith('3.') || para.trim().startsWith('4.') || para.trim().startsWith('5.')) {
                  const dotIndex = para.indexOf(':');
                  if (dotIndex !== -1) {
                    const title = para.substring(0, dotIndex + 1);
                    const body = para.substring(dotIndex + 1);
                    return (
                      <div key={idx} className="pl-4 border-l-4 border-blue-500 py-1 space-y-1 my-4">
                        <strong className="text-slate-800 text-base sm:text-lg block font-extrabold">{title}</strong>
                        <p>{body}</p>
                      </div>
                    );
                  }
                }
                return <p key={idx}>{para}</p>;
              })}
            </div>
          </article>

          <div className="mt-16 space-y-6">
            <h3 className="text-xl font-black text-slate-800 border-b border-slate-100 pb-3">Bài viết liên quan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {ARTICLES.filter(art => art.id !== selectedArticle.id && art.tag === selectedArticle.tag)
                .slice(0, 2)
                .map(article => (
                  <div
                    key={article.id}
                    onClick={() => {
                      setSelectedArticle(article);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="group bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all cursor-pointer flex gap-4 items-center"
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 select-none"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5 mb-1">
                        <span className="uppercase text-[9px] tracking-wide text-blue-600 font-black">{article.tag}</span>
                        <span>•</span>
                        <span>{article.date}</span>
                      </div>
                      <h4 className="text-xs font-black text-slate-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                        {article.title}
                      </h4>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pb-16 flex flex-col bg-slate-50 text-slate-800">
      <Navbar
        onSearchClick={() => onNavClick('home')}
        currentUser={currentUser}
        onOpenAuth={onOpenAuth}
        onLogout={onLogout}
        onProfileClick={onProfileClick}
        onNavClick={onNavClick}
      />

      {/* Banner */}
      <div className="relative bg-blue-900 text-white py-16 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute -left-12 -top-12 w-64 h-64 rounded-full bg-blue-600 blur-3xl opacity-30"></div>
        <div className="absolute right-0 bottom-0 w-80 h-80 rounded-full bg-indigo-500 blur-3xl opacity-20"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold uppercase tracking-wider mb-4">
              <BookOpen className="h-3.5 w-3.5" /> Cẩm nang du lịch
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Bài viết & Tin tức du lịch
            </h1>
            <p className="text-slate-200 text-sm sm:text-base mt-3 font-medium max-w-2xl">
              Cập nhật các chương trình khuyến mãi mới nhất, kinh nghiệm đặt vé giá rẻ, cẩm nang khám phá ẩm thực và các địa điểm nghỉ dưỡng hàng đầu.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-8 select-none">
          <span className="hover:text-blue-600 cursor-pointer" onClick={() => onNavClick('home')}>Trang chủ</span>
          <span>/</span>
          <span className="text-slate-800">Bài viết</span>
        </div>

        {/* Toolbar: Search and Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm mb-10">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mr-2 uppercase tracking-wider">
              <Filter className="h-3.5 w-3.5" /> Lọc:
            </div>
            {TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-350 hover:bg-slate-50'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full md:max-w-xs">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Tìm kiếm bài viết..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map(article => (
              <article
                key={article.id}
                onClick={() => {
                  setSelectedArticle(article);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              >
                {/* Image Wrap */}
                <div className="relative h-52 overflow-hidden bg-slate-100 select-none">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`inline-block px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider shadow-sm ${article.tagColor}`}>
                      {article.tag}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 p-5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-[10px] text-slate-450 font-bold">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-405" /> {article.date}
                      </span>
                      <span>•</span>
                      <span>{article.readTime}</span>
                    </div>

                    <h3 className="font-extrabold text-base text-slate-800 leading-snug group-hover:text-blue-600 transition-colors duration-250">
                      {article.title}
                    </h3>

                    <p className="text-xs text-slate-500 font-semibold line-clamp-3 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-black text-blue-600 group-hover:text-blue-700 transition-colors inline-flex items-center gap-1 cursor-pointer">
                      Đọc tiếp <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-250/60 shadow-sm">
            <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 text-sm">Không tìm thấy bài viết nào</h3>
            <p className="text-xs text-slate-500 mt-1">Vui lòng kiểm tra lại từ khóa tìm kiếm hoặc bộ lọc.</p>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
