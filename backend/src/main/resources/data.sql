-- Reset existing data to avoid conflicts on restart
-- Temporarily disable foreign key checks to truncate/delete
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE bookings;
TRUNCATE TABLE passengers;
TRUNCATE TABLE flights;
TRUNCATE TABLE airports;
TRUNCATE TABLE admins;
TRUNCATE TABLE hotels;
TRUNCATE TABLE hotel_bookings;
TRUNCATE TABLE coupons;
TRUNCATE TABLE user_coupons;
SET FOREIGN_KEY_CHECKS = 1;

-- Seed Airports (All 22 Commercial Airports in Vietnam)
INSERT INTO airports (id, code, name, city) VALUES
(1, 'HAN', 'Sân bay Quốc tế Nội Bài', 'Hà Nội'),
(2, 'SGN', 'Sân bay Quốc tế Tân Sơn Nhất', 'TP. Hồ Chí Minh'),
(3, 'DAD', 'Sân bay Quốc tế Đà Nẵng', 'Đà Nẵng'),
(4, 'CXR', 'Sân bay Quốc tế Cam Ranh', 'Nha Trang'),
(5, 'PQC', 'Sân bay Quốc tế Phú Quốc', 'Phú Quốc'),
(6, 'HPH', 'Sân bay Quốc tế Cát Bi', 'Hải Phòng'),
(7, 'VII', 'Sân bay Quốc tế Vinh', 'Vinh'),
(8, 'HUI', 'Sân bay Quốc tế Phú Bài', 'Huế'),
(9, 'VDO', 'Sân bay Quốc tế Vân Đồn', 'Quảng Ninh'),
(10, 'DLI', 'Sân bay Quốc tế Liên Khương', 'Đà Lạt'),
(11, 'UIH', 'Sân bay Phù Cát', 'Quy Nhơn'),
(12, 'BMV', 'Sân bay Buôn Ma Thuột', 'Buôn Ma Thuột'),
(13, 'PXU', 'Sân bay Pleiku', 'Pleiku'),
(14, 'TBB', 'Sân bay Tuy Hòa', 'Tuy Hòa'),
(15, 'VCL', 'Sân bay Chu Lai', 'Chu Lai'),
(16, 'VCA', 'Sân bay Quốc tế Cần Thơ', 'Cần Thơ'),
(17, 'VCS', 'Sân bay Cỏ Ống', 'Côn Đảo'),
(18, 'DIN', 'Sân bay Điện Biên Phủ', 'Điện Biên'),
(19, 'VKG', 'Sân bay Rạch Giá', 'Rạch Giá'),
(20, 'THD', 'Sân bay Thọ Xuân', 'Thanh Hóa'),
(21, 'HVD', 'Sân bay Đồng Hới', 'Đồng Hới'),
(22, 'CAH', 'Sân bay Cà Mau', 'Cà Mau');

-- Seed Admin Account
INSERT INTO admins (id, username, password) VALUES
(1, 'admin', 'admin123');

-- Seed Hotels (10 Premium Hotels across major cities in Vietnam)
INSERT INTO hotels (id, name, city, stars, address, average_price, description, image_url) VALUES
(1, 'Sofitel Legend Metropole Hanoi', 'Hà Nội', 5, '15 Phố Ngô Quyền, Tràng Tiền, Hoàn Kiếm, Hà Nội', 5500000.0, 'Khách sạn di sản lịch sử 5 sao sang trọng bậc nhất thủ đô, mang kiến trúc Pháp cổ kính và dịch vụ đẳng cấp thế giới.', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'),
(2, 'InterContinental Hanoi Westlake', 'Hà Nội', 5, '5 Chùa Kim Liên, Quảng An, Tây Hồ, Hà Nội', 3200000.0, 'Tọa lạc hoàn toàn trên mặt nước hồ Tây thơ mộng, mang đến trải nghiệm nghỉ dưỡng thanh bình ngay giữa lòng Hà Nội.', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80'),
(3, 'Rex Hotel Saigon', 'TP. Hồ Chí Minh', 5, '141 Đường Nguyễn Huệ, Bến Nghé, Quận 1, TP. Hồ Chí Minh', 2800000.0, 'Biểu tượng lịch sử tọa lạc ngay trên đại lộ Nguyễn Huệ đi bộ sầm uất, nổi tiếng với Rooftop Bar ngắm toàn cảnh thành phố.', 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=600&q=80'),
(4, 'The Reverie Saigon', 'TP. Hồ Chí Minh', 5, '22-36 Đường Nguyễn Huệ, Bến Nghé, Quận 1, TP. Hồ Chí Minh', 6500000.0, 'Khách sạn siêu sang bậc nhất Việt Nam với thiết kế nội thất hoàng gia Ý lộng lẫy và tầm nhìn tuyệt đẹp hướng ra sông Sài Gòn.', 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80'),
(5, 'InterContinental Danang Sun Peninsula Resort', 'Đà Nẵng', 5, 'Bán đảo Sơn Trà, Thọ Quang, Sơn Trà, Đà Nẵng', 9500000.0, 'Tuyệt tác kiến trúc của Bill Bensley ẩn mình bên vịnh biển biệt lập thuộc bán đảo Sơn Trà, khu nghỉ dưỡng sang trọng hàng đầu châu Á.', 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80'),
(6, 'Hyatt Regency Danang Resort & Spa', 'Đà Nẵng', 5, '5 Trường Sa, Hòa Hải, Ngũ Hành Sơn, Đà Nẵng', 3800000.0, 'Tọa lạc bên bờ biển Non Nước cát trắng mịn màng, sở hữu hồ bơi vô cực rộng lớn và hệ thống spa chăm sóc sức khỏe toàn diện.', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=600&q=80'),
(7, 'Vinpearl Resort & Spa Phú Quốc', 'Phú Quốc', 5, 'Khu Bãi Dài, Gành Dầu, Phú Quốc, Kiên Giang', 2400000.0, 'Khu nghỉ dưỡng đậm phong cách kiến trúc Địa Trung Hải với bãi biển riêng hoang sơ, hồ bơi ngoài trời siêu rộng và dịch vụ chuẩn 5 sao.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80'),
(8, 'Salinda Resort Phu Quoc Island', 'Phú Quốc', 5, 'Trần Hưng Đạo, Cửa Lấp, Dương Tơ, Phú Quốc', 3100000.0, 'Khu nghỉ dưỡng boutique sang trọng mang phong cách bản địa ấm cúng, nổi tiếng với khu vườn nhiệt đới xanh mướt và hoàng hôn tuyệt đẹp.', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80'),
(9, 'Sheraton Nha Trang Hotel & Spa', 'Nha Trang', 5, '26-28 Trần Phú, Lộc Thọ, Nha Trang, Khánh Hòa', 2600000.0, 'Khách sạn cao tầng nằm trên đường biển Trần Phú trung tâm, tất cả các phòng đều hướng biển với cửa kính từ trần đến sàn.', 'https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=600&q=80'),
(10, 'Six Senses Ninh Van Bay', 'Nha Trang', 5, 'Vịnh Ninh Vân, Ninh Hòa, Khánh Hòa', 12500000.0, 'Thiên đường biệt lập ẩn mình giữa các vách đá tự nhiên hùng vĩ hướng ra biển Nha Trang, mang phong cách thuần sinh thái mộc mạc mà siêu sang.', 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=600&q=80');

-- Seed Flights (60 Flights connecting major and secondary routes in Vietnam)
-- Departure dates start from June 4, 2026 onwards.
INSERT INTO flights (id, flight_number, airline, departure_airport_id, arrival_airport_id, departure_time, arrival_time, price, total_seats, available_seats) VALUES
-- HAN -> SGN (Hà Nội - TP. HCM)
(1, 'VN213', 'Vietnam Airlines', 1, 2, '2026-06-04 06:00:00', '2026-06-04 08:15:00', 1850000.0, 180, 120),
(2, 'VJ121', 'VietJet Air', 1, 2, '2026-06-04 09:30:00', '2026-06-04 11:45:00', 1250000.0, 200, 150),
(3, 'QH203', 'Bamboo Airways', 1, 2, '2026-06-05 14:00:00', '2026-06-05 16:15:00', 1550000.0, 150, 80),
(4, 'VN219', 'Vietnam Airlines', 1, 2, '2026-06-06 18:30:00', '2026-06-06 20:45:00', 2100000.0, 180, 175),
(5, 'VU781', 'Vietravel Airlines', 1, 2, '2026-06-04 15:00:00', '2026-06-04 17:15:00', 1100000.0, 160, 100),

-- SGN -> HAN (TP. HCM - Hà Nội)
(6, 'VN220', 'Vietnam Airlines', 2, 1, '2026-06-04 07:00:00', '2026-06-04 09:15:00', 1900000.0, 180, 95),
(7, 'VJ130', 'VietJet Air', 2, 1, '2026-06-05 11:00:00', '2026-06-05 13:15:00', 1300000.0, 200, 45),
(8, 'QH208', 'Bamboo Airways', 2, 1, '2026-06-06 15:30:00', '2026-06-06 17:45:00', 1600000.0, 150, 110),
(9, 'VN224', 'Vietnam Airlines', 2, 1, '2026-06-04 21:00:00', '2026-06-04 23:15:00', 1750000.0, 180, 150),
(10, 'VJ136', 'VietJet Air', 2, 1, '2026-06-05 22:30:00', '2026-06-05 00:45:00', 1150000.0, 200, 180),

-- HAN -> DAD (Hà Nội - Đà Nẵng)
(11, 'VN161', 'Vietnam Airlines', 1, 3, '2026-06-04 08:00:00', '2026-06-04 09:20:00', 1200000.0, 150, 10),
(12, 'VJ501', 'VietJet Air', 1, 3, '2026-06-05 10:15:00', '2026-06-05 11:35:00', 850000.0, 180, 140),
(13, 'QH141', 'Bamboo Airways', 1, 3, '2026-06-06 06:10:00', '2026-06-06 07:30:00', 1050000.0, 140, 95),

-- DAD -> HAN (Đà Nẵng - Hà Nội)
(14, 'VN160', 'Vietnam Airlines', 3, 1, '2026-06-04 10:00:00', '2026-06-04 11:20:00', 1250000.0, 150, 130),
(15, 'VJ502', 'VietJet Air', 3, 1, '2026-06-05 13:00:00', '2026-06-05 14:20:00', 880000.0, 180, 160),
(16, 'VU672', 'Vietravel Airlines', 3, 1, '2026-06-06 19:15:00', '2026-06-06 20:35:00', 950000.0, 160, 145),

-- SGN -> DAD (TP. HCM - Đà Nẵng)
(17, 'VJ622', 'VietJet Air', 2, 3, '2026-06-04 13:00:00', '2026-06-04 14:20:00', 900000.0, 180, 85),
(18, 'VN112', 'Vietnam Airlines', 2, 3, '2026-06-05 16:00:00', '2026-06-05 17:20:00', 1400000.0, 150, 120),
(19, 'QH170', 'Bamboo Airways', 2, 3, '2026-06-06 19:30:00', '2026-06-06 20:50:00', 1150000.0, 140, 75),

-- DAD -> SGN (Đà Nẵng - TP. HCM)
(20, 'VJ623', 'VietJet Air', 3, 2, '2026-06-04 15:30:00', '2026-06-04 16:50:00', 920000.0, 180, 75),
(21, 'VN113', 'Vietnam Airlines', 3, 2, '2026-06-05 18:30:00', '2026-06-05 19:50:00', 1380000.0, 150, 110),
(22, 'VU681', 'Vietravel Airlines', 3, 2, '2026-06-06 09:00:00', '2026-06-06 10:20:00', 1050000.0, 160, 135),

-- HAN -> CXR (Hà Nội - Nha Trang)
(23, 'VN1551', 'Vietnam Airlines', 1, 4, '2026-06-05 07:15:00', '2026-06-05 09:05:00', 1750000.0, 150, 60),
(24, 'VJ781', 'VietJet Air', 1, 4, '2026-06-06 12:45:00', '2026-06-06 14:35:00', 1150000.0, 180, 115),

-- CXR -> HAN (Nha Trang - Hà Nội)
(25, 'VN1552', 'Vietnam Airlines', 4, 1, '2026-06-05 10:30:00', '2026-06-05 12:20:00', 1800000.0, 150, 122),
(26, 'VJ782', 'VietJet Air', 4, 1, '2026-06-06 16:00:00', '2026-06-06 17:50:00', 1190000.0, 180, 140),

-- SGN -> PQC (TP. HCM - Phú Quốc)
(27, 'VJ321', 'VietJet Air', 2, 5, '2026-06-04 08:30:00', '2026-06-04 09:30:00', 750000.0, 180, 40),
(28, 'VN1823', 'Vietnam Airlines', 2, 5, '2026-06-05 10:00:00', '2026-06-05 11:00:00', 1100000.0, 150, 98),

-- PQC -> SGN (Phú Quốc - TP. HCM)
(29, 'VJ322', 'VietJet Air', 5, 2, '2026-06-04 11:30:00', '2026-06-04 12:30:00', 790000.0, 180, 142),
(30, 'VN1824', 'Vietnam Airlines', 5, 2, '2026-06-05 13:00:00', '2026-06-05 14:00:00', 1150000.0, 150, 102),

-- HPH -> SGN (Hải Phòng - TP. HCM)
(31, 'VJ271', 'VietJet Air', 6, 2, '2026-06-04 09:00:00', '2026-06-04 11:05:00', 1350000.0, 180, 130),
(32, 'VN1181', 'Vietnam Airlines', 6, 2, '2026-06-05 12:30:00', '2026-06-05 14:35:00', 1950000.0, 150, 85),

-- SGN -> HPH (TP. HCM - Hải Phòng)
(33, 'VJ272', 'VietJet Air', 2, 6, '2026-06-04 12:00:00', '2026-06-04 14:05:00', 1400000.0, 180, 115),
(34, 'VN1182', 'Vietnam Airlines', 2, 6, '2026-06-05 15:30:00', '2026-06-05 17:35:00', 1880000.0, 150, 142),

-- VII -> SGN (Vinh - TP. HCM)
(35, 'VJ225', 'VietJet Air', 7, 2, '2026-06-04 08:30:00', '2026-06-04 10:15:00', 1100000.0, 180, 75),
(36, 'VN1263', 'Vietnam Airlines', 7, 2, '2026-06-05 15:45:00', '2026-06-05 17:30:00', 1650000.0, 150, 112),

-- SGN -> VII (TP. HCM - Vinh)
(37, 'VJ226', 'VietJet Air', 2, 7, '2026-06-04 11:15:00', '2026-06-04 13:00:00', 1200000.0, 180, 95),
(38, 'VN1264', 'Vietnam Airlines', 2, 7, '2026-06-05 18:30:00', '2026-06-05 20:15:00', 1700000.0, 150, 60),

-- HUI -> SGN (Huế - TP. HCM)
(39, 'VJ301', 'VietJet Air', 8, 2, '2026-06-04 14:15:00', '2026-06-04 15:40:00', 850000.0, 180, 120),
(40, 'VN1371', 'Vietnam Airlines', 8, 2, '2026-06-05 08:30:00', '2026-06-05 09:55:00', 1350000.0, 150, 130),

-- SGN -> HUI (TP. HCM - Huế)
(41, 'VJ302', 'VietJet Air', 2, 8, '2026-06-04 16:40:00', '2026-06-04 18:05:00', 900000.0, 180, 145),
(42, 'VN1372', 'Vietnam Airlines', 2, 8, '2026-06-05 10:45:00', '2026-06-05 12:10:00', 1420000.0, 150, 95),

-- DLI -> SGN (Đà Lạt - TP. HCM)
(43, 'VJ361', 'VietJet Air', 10, 2, '2026-06-04 10:30:00', '2026-06-04 11:20:00', 680000.0, 180, 140),
(44, 'VN1381', 'Vietnam Airlines', 10, 2, '2026-06-05 13:00:00', '2026-06-05 13:50:00', 1150000.0, 150, 125),

-- SGN -> DLI (TP. HCM - Đà Lạt)
(45, 'VJ362', 'VietJet Air', 2, 10, '2026-06-04 12:20:00', '2026-06-04 13:10:00', 700000.0, 180, 110),
(46, 'VN1382', 'Vietnam Airlines', 2, 10, '2026-06-05 14:40:00', '2026-06-05 15:30:00', 1200000.0, 150, 84),

-- UIH -> SGN (Quy Nhơn - TP. HCM)
(47, 'VJ381', 'VietJet Air', 11, 2, '2026-06-04 14:45:00', '2026-06-04 15:50:00', 780000.0, 180, 110),
(48, 'VN1391', 'Vietnam Airlines', 11, 2, '2026-06-05 18:00:00', '2026-06-05 19:05:00', 1250000.0, 150, 96),

-- SGN -> UIH (TP. HCM - Quy Nhơn)
(49, 'VJ382', 'VietJet Air', 2, 11, '2026-06-04 17:00:00', '2026-06-04 18:05:00', 820000.0, 180, 150),
(50, 'VN1392', 'Vietnam Airlines', 2, 11, '2026-06-05 20:00:00', '2026-06-05 21:05:00', 1300000.0, 150, 130),

-- DIN -> HAN (Điện Biên - Hà Nội)
(51, 'VN8201', 'Vietnam Airlines', 18, 1, '2026-06-04 11:30:00', '2026-06-04 12:30:00', 1450000.0, 72, 60),

-- HAN -> DIN (Hà Nội - Điện Biên)
(52, 'VN8202', 'Vietnam Airlines', 1, 18, '2026-06-04 13:30:00', '2026-06-04 14:30:00', 1450000.0, 72, 50),

-- VCS -> SGN (Côn Đảo - TP. HCM)
(53, 'VN8054', 'Vietnam Airlines', 17, 2, '2026-06-04 10:00:00', '2026-06-04 11:00:00', 1650000.0, 72, 45),

-- SGN -> VCS (TP. HCM - Côn Đảo)
(54, 'VN8055', 'Vietnam Airlines', 2, 17, '2026-06-04 11:45:00', '2026-06-04 12:45:00', 1650000.0, 72, 30),

-- VDO -> SGN (Vân Đồn - TP. HCM)
(55, 'VJ231', 'VietJet Air', 9, 2, '2026-06-04 09:15:00', '2026-06-04 11:30:00', 1150000.0, 180, 95),

-- SGN -> VDO (TP. HCM - Vân Đồn)
(56, 'VJ232', 'VietJet Air', 2, 9, '2026-06-04 12:15:00', '2026-06-04 14:30:00', 1200000.0, 180, 110),

-- BMV -> SGN (Buôn Ma Thuột - TP. HCM)
(57, 'VJ401', 'VietJet Air', 12, 2, '2026-06-04 08:30:00', '2026-06-04 09:30:00', 700000.0, 180, 140),

-- SGN -> BMV (TP. HCM - Buôn Ma Thuột)
(58, 'VJ402', 'VietJet Air', 2, 12, '2026-06-04 10:15:00', '2026-06-04 11:15:00', 750000.0, 180, 125),

-- HVD -> HAN (Đồng Hới - Hà Nội)
(59, 'VN1591', 'Vietnam Airlines', 21, 1, '2026-06-04 14:30:00', '2026-06-04 15:45:00', 1150000.0, 150, 90),

-- HAN -> HVD (Hà Nội - Đồng Hới)
(60, 'VN1592', 'Vietnam Airlines', 1, 21, '2026-06-04 16:30:00', '2026-06-04 17:45:00', 1200000.0, 150, 85);

-- Seed Coupons
INSERT INTO coupons (id, code, description, discount_percent, category, quantity, is_active, expiry_date, created_at) VALUES
(1, 'NEWUSER', 'Chào mừng thành viên mới - Ưu đãi giảm 15% cho toàn bộ dịch vụ đặt vé và khách sạn', 15, 'ALL', 100, 1, '2026-12-31', NOW()),
(2, 'VIBEFLIGHT', 'Mã giảm giá đặc quyền 20% cho tất cả các chặng bay nội địa', 20, 'FLIGHT', 50, 1, '2026-06-30', NOW()),
(3, 'HOTEL50', 'Giảm ngay 10% khi đặt phòng khách sạn 5 sao trên hệ thống VibeFlight', 10, 'HOTEL', 50, 1, '2026-07-15', NOW()),
(4, 'SUMMER25', 'Ưu đãi chớp nhoáng mùa hè rực rỡ - Giảm giá khủng 25% vé máy bay', 25, 'FLIGHT', 30, 1, '2026-06-08', NOW()),
(5, 'EXPIRED', 'Mã giảm giá tri ân khách hàng cũ - Hết hạn sử dụng', 30, 'ALL', 10, 1, '2026-05-01', NOW());
