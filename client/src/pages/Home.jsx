import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import RealtimeChatBox from "../components/RealtimeChatBox.jsx";
import ReservationForm from "../components/ReservationForm.jsx";
import { menuService } from "../services/menuService";

const fallbackDishes = [
  {
    id: 1,
    name: "Bò Wagyu A5 Truffle",
    description: "Bò Wagyu Nhật Bản, sốt truffle đen, khoai tây nghiền hữu cơ.",
    price: 2850000,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 2,
    name: "Tôm Hùm Xanh Brittany",
    description: "Tôm hùm xanh, bơ chanh thảo mộc, măng tây trắng Pháp.",
    price: 3200000,
    image: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 3,
    name: "Sò Điệp Hokkaido & Caviar",
    description: "Sò điệp áp chảo, trứng cá tầm, điểm nhấn vàng lá.",
    price: 1950000,
    image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80"
  }
];

const testimonials = [
  {
    text: "Không gian tuyệt vời, âm nhạc nhẹ nhàng và món ăn thực sự là một tác phẩm nghệ thuật.",
    author: "MR. HOÀNG ANH, CEO TECHCORP"
  },
  {
    text: "Dịch vụ 5 sao thực sự. Nhân viên am hiểu sâu sắc về rượu vang và cách kết hợp món ăn.",
    author: "MRS. LAN PHƯƠNG, NGHỆ SĨ"
  },
  {
    text: "Hương vị tinh tế, cách trình bày đầy cảm hứng. V Restaurant nâng tầm ẩm thực cao cấp.",
    author: "MR. DAVID CHEN, FOOD CRITIC"
  }
];

export default function Home() {
  const [featured, setFeatured] = useState(fallbackDishes);
  const [spotlightId, setSpotlightId] = useState(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const carouselRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0 });

  useEffect(() => {
    menuService
      .getAll()
      .then((res) => setFeatured(res.data.length ? res.data : fallbackDishes))
      .catch(() => setFeatured(fallbackDishes));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIndex((current) => (current + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!featured.length) return undefined;

    const showSpotlight = () => {
      const randomDish = featured[Math.floor(Math.random() * featured.length)];
      setSpotlightId(randomDish.id);
      window.setTimeout(() => setSpotlightId(null), 4200);
    };

    const timer = window.setInterval(showSpotlight, 15000);
    return () => window.clearInterval(timer);
  }, [featured]);

  const currentTestimonial = testimonials[testimonialIndex];
  const carouselDishes = useMemo(() => [...featured, ...featured], [featured]);

  function handleWheel(event) {
    const node = carouselRef.current;
    if (!node) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    node.scrollLeft += delta * 2.2;
  }

  function startDrag(event) {
    const node = carouselRef.current;
    if (!node) return;
    dragState.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: node.scrollLeft
    };
    node.classList.add("dragging");
    node.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event) {
    const node = carouselRef.current;
    if (!node || !dragState.current.active) return;
    const distance = event.clientX - dragState.current.startX;
    node.scrollLeft = dragState.current.scrollLeft - distance * 1.8;
  }

  function stopDrag(event) {
    const node = carouselRef.current;
    dragState.current.active = false;
    node?.classList.remove("dragging");
    node?.releasePointerCapture?.(event.pointerId);
  }

  return (
    <>
      <section className="luxury-hero">
        <div className="hero-media">
          <img
            src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1800&q=85"
            alt="Không gian nhà hàng cao cấp với ánh sáng vàng sang trọng"
          />
        </div>
        <div className="hero-overlay" />
        <div className="hero-center">
          <h1>Trải nghiệm ẩm thực đẳng cấp</h1>
          <p>Nơi tinh hoa ẩm thực giao thoa cùng không gian nghệ thuật thượng lưu.</p>
          <div className="hero-actions">
            <Link to="/reservation" className="btn primary">Đặt bàn ngay</Link>
            <Link to="/menu" className="btn ghost">Xem thực đơn</Link>
          </div>
        </div>
      </section>

      <section className="section dark-section">
        <div className="center-heading carousel-heading">
          <h2>Thực Đơn Đặc Sắc</h2>
          <span />
        </div>

        <div
          className="carousel-shell interactive-carousel"
          ref={carouselRef}
          onWheel={handleWheel}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onPointerLeave={stopDrag}
        >
          <div className="carousel-glow" />
          <div className="signature-carousel">
            {carouselDishes.map((dish, index) => (
              <Link
                to={`/menu/${dish.id}`}
                className={`signature-card carousel-card ${spotlightId === dish.id ? "spotlight-dish" : ""}`}
                key={`${dish.id}-${index}`}
                draggable="false"
              >
                <div className="signature-image glass-card">
                  {spotlightId === dish.id && <span className="best-seller-banner">Best Seller</span>}
                  <img src={dish.image} alt={dish.name} draggable="false" />
                </div>
                <div className="dish-line">
                  <h3>{dish.name}</h3>
                  <strong>{Number(dish.price).toLocaleString("vi-VN")}đ</strong>
                </div>
                <p>{dish.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section about-band">
        <div className="about-showcase">
          <div className="chef-frame glass-card">
            <img
              src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=85"
              alt="Bếp trưởng nhà hàng V Restaurant"
            />
          </div>
          <div className="about-copy">
            <span className="eyebrow">Hành trình vị giác</span>
            <h2>Nơi tinh hoa hội tụ qua thập kỷ</h2>
            <p>
              Thành lập từ năm 2010, V RESTAURANT không chỉ là một nhà hàng, mà là biểu tượng
              của lối sống thượng lưu. Mỗi nguyên liệu đều kể một câu chuyện về vùng đất,
              kỹ thuật và sự tận tâm của người đầu bếp.
            </p>
            <div className="metric-row">
              <div><strong>15+</strong><span>Năm kinh nghiệm</span></div>
              <div><strong>3</strong><span>Không gian tiệc riêng</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section booking-section">
        <div className="booking-card glass-card">
          <div className="center-heading compact">
            <h2>Đặt bàn trực tuyến</h2>
            <p>Đảm bảo vị trí hoàn hảo cho buổi tối của bạn.</p>
          </div>
          <ReservationForm compact />
        </div>
      </section>

      <section className="section testimonial-section">
        <div className="testimonial-card">
          <span className="material-symbols-outlined quote-icon">format_quote</span>
          <p>"{currentTestimonial.text}"</p>
          <strong>- {currentTestimonial.author}</strong>
        </div>
      </section>

      <section className="home-chat-section">
        <div className="home-chat-copy">
          <span className="eyebrow">Hỗ trợ tức thì</span>
          <h2>Chat trực tiếp với nhà hàng</h2>
          <p>Trao đổi với admin theo thời gian thực về đặt bàn, thực đơn hoặc yêu cầu riêng.</p>
        </div>
        <div className="home-chat-panel glass-card">
          <RealtimeChatBox compact />
        </div>
      </section>
    </>
  );
}
