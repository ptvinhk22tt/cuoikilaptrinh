CREATE DATABASE IF NOT EXISTS restaurant
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE restaurant;

DROP TABLE IF EXISTS contacts;
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS restaurant_tables;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'customer') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(12, 2) NOT NULL,
  image VARCHAR(500),
  category ENUM('appetizer', 'main', 'drink', 'dessert') NOT NULL,
  status ENUM('available', 'out_of_stock') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE restaurant_tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_name VARCHAR(50) NOT NULL,
  capacity INT NOT NULL,
  status ENUM('available', 'reserved', 'serving') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(150) NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  number_of_guests INT NOT NULL,
  note TEXT,
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, phone, password, role) VALUES
('Administrator', 'admin@restaurantv.com', NULL, '$2a$10$duF2vORRb2yIMVZO2WV0tOsRh3/29qDZlOIlHWVTlzq4oHvImTbBu', 'admin');

INSERT INTO menu_items (name, description, price, image, category, status) VALUES
('Bo Wagyu Sot Tieu Den', 'Thit bo Wagyu ap chao, sot tieu den dam vi, dung kem rau cu nuong.', 690000,
'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Ca Hoi Sot Chanh Leo', 'Ca hoi Na Uy mem be, sot chanh leo thanh nhe, salad mua he.', 420000,
'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Sup Bi Do Kem Tuoi', 'Sup bi do min muot, kem tuoi, hat bi rang gion.', 130000,
'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=900&q=80', 'appetizer', 'available'),
('Salad Tom Bo', 'Tom tuoi, bo sap, rau xanh va sot cam mat ong.', 180000,
'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80', 'appetizer', 'available'),
('Pasta Hai San Sot Kem', 'Mi Y sot kem beo nhe voi tom, muc va so diep.', 310000,
'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Tra Dao Cam Sa', 'Tra dao mat lanh, cam tuoi va sa thom.', 85000,
'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80', 'drink', 'available'),
('Ruou Vang Do Ly', 'Ruou vang do phuc vu theo ly, hau vi mem mai.', 190000,
'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80', 'drink', 'available'),
('Tiramisu Ca Phe', 'Banh tiramisu mem, cacao dang nhe, huong ca phe rang.', 145000,
'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80', 'dessert', 'available'),
('Tom Hum Nuong Bo Toi', 'Tom hum tuoi nuong bo toi, dung kem sot chanh vang va rau mui tay.', 1250000,
'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Suon Cuu Sot Ruou Do', 'Suon cuu ap chao, sot ruou do dam vi, khoai tay nghien min.', 760000,
'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Uc Vit Sot Cam', 'Uc vit da gion, sot cam vang, rau cu baby va mat ong rung.', 520000,
'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Risotto Nam Truffle', 'Gao Arborio nau cham voi nam y, parmesan va dau truffle.', 380000,
'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=80', 'main', 'available'),
('Gan Ngong Ap Chao', 'Gan ngong beo min, mut sung, banh brioche nuong gion.', 590000,
'https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=900&q=80', 'appetizer', 'available'),
('Hau Phap Nuong Pho Mai', 'Hau tuoi nuong pho mai bechamel, diem chanh vang va tieu hong.', 320000,
'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80', 'appetizer', 'available'),
('Carpaccio Bo Uc', 'Bo Uc thai mong, rocket, parmesan, dau olive va balsamic lau nam.', 260000,
'https://images.unsplash.com/photo-1543352634-a1c51d9f1fa7?auto=format&fit=crop&w=900&q=80', 'appetizer', 'available'),
('Banh Mi Bo Sot Vang Mini', 'Phien ban khai vi voi bo ham mem, sot vang va banh mi thu cong.', 210000,
'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80', 'appetizer', 'available'),
('Mocktail Vai Hoa Hong', 'Vai tuoi, hoa hong, soda va la bac ha tao huong thanh mat.', 110000,
'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80', 'drink', 'available'),
('Espresso Martini', 'Ca phe espresso, vodka va ruou ca phe, lop bot min thom.', 180000,
'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=80', 'drink', 'available'),
('Nuoc Ep Luu Do', 'Luu do ep lanh, vi chua ngot tu nhien va hau vi tuoi.', 95000,
'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=80', 'drink', 'available'),
('Panna Cotta Dau Tay', 'Kem sua Y mem min, sot dau tay tuoi va hat de cuoi ngay.', 135000,
'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80', 'dessert', 'available'),
('Chocolate Lava Cake', 'Banh chocolate nhan tan chay, kem vanilla va cacao nguyen chat.', 165000,
'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80', 'dessert', 'available'),
('Cheese Cake Chanh Day', 'Cheesecake mem beo, sot chanh day thom va de banh quy bo.', 150000,
'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80', 'dessert', 'available');

INSERT INTO restaurant_tables (table_name, capacity, status) VALUES
('Bàn 01', 2, 'available'),
('Bàn 02', 2, 'available'),
('Bàn 03', 2, 'available'),
('Bàn 04', 2, 'available'),
('Bàn 05', 2, 'available'),
('Bàn 06', 2, 'available'),
('Bàn 07', 2, 'available'),
('Bàn 08', 2, 'available'),
('Bàn 09', 4, 'available'),
('Bàn 10', 4, 'available'),
('Bàn 11', 4, 'available'),
('Bàn 12', 4, 'available'),
('Bàn 13', 4, 'available'),
('Bàn 14', 4, 'available'),
('Bàn 15', 4, 'available'),
('Bàn 16', 4, 'available'),
('Bàn 17', 4, 'available'),
('Bàn 18', 4, 'available'),
('Bàn 19', 4, 'available'),
('Bàn 20', 4, 'available'),
('Bàn 21', 6, 'available'),
('Bàn 22', 6, 'available'),
('Bàn 23', 6, 'available'),
('Bàn 24', 6, 'available'),
('Bàn 25', 6, 'available'),
('Bàn 26', 6, 'available'),
('Bàn 27', 6, 'available'),
('Bàn VIP 01', 10, 'available'),
('Bàn VIP 02', 10, 'available'),
('Bàn gia đình', 12, 'available');

INSERT INTO reservations
(customer_name, phone, email, reservation_date, reservation_time, number_of_guests, note, status) VALUES
('Nguyen Minh Anh', '0901234567', 'minhanh@example.com', '2026-06-02', '18:30:00', 4, 'Muon gan cua so', 'pending'),
('Tran Quoc Bao', '0912345678', 'quocbao@example.com', '2026-06-03', '19:00:00', 2, 'Ky niem ngay cuoi', 'confirmed'),
('Le Hoang Nam', '0923456789', 'hoangnam@example.com', '2026-06-04', '20:00:00', 6, 'Can phong rieng', 'pending'),
('Pham Thu Ha', '0934567890', 'thuha@example.com', '2026-06-05', '18:00:00', 3, '', 'cancelled'),
('Do Gia Huy', '0945678901', 'giahuy@example.com', '2026-06-06', '19:30:00', 8, 'Dat ban VIP', 'confirmed');
