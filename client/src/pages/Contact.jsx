import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const restaurant = {
  name: "V Restaurant",
  address: "12 Nguyen Hue, Quan 1, TP. Ho Chi Minh",
  phone: "0909 888 777",
  email: "hello@restaurantv.com",
  hours: "10:00 - 22:30"
};

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [notice, setNotice] = useState("");
  const [locationStatus, setLocationStatus] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);

  const mapQuery = useMemo(() => {
    if (currentLocation) {
      return `${currentLocation.latitude},${currentLocation.longitude}`;
    }
    return restaurant.address;
  }, [currentLocation]);

  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const directionUrl = currentLocation
    ? `https://www.google.com/maps/dir/?api=1&origin=${currentLocation.latitude},${currentLocation.longitude}&destination=${encodeURIComponent(restaurant.address)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`;

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice("");

    try {
      const response = await api.post("/contact", form);
      setNotice(response.data.message);
      setForm({ name: "", email: "", message: "" });
    } catch (error) {
      setNotice(error.response?.data?.message || "Không thể gửi liên hệ.");
    }
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setLocationStatus("Trình duyệt của bạn không hỗ trợ định vị.");
      return;
    }

    setLocationStatus("Đang lấy vị trí hiện tại...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocationStatus("Đã định vị vị trí hiện tại của bạn.");
      },
      () => {
        setLocationStatus("Không thể lấy vị trí. Vui lòng cho phép quyền định vị trên trình duyệt.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  return (
    <section className="contact-page">
      <div className="contact-hero">
        <span className="eyebrow">Liên hệ</span>
        <h1>Liên hệ & chỉ đường</h1>
        <p>Đặt bàn, gửi yêu cầu riêng hoặc tìm đường đến không gian fine dining của V Restaurant.</p>
      </div>

      <div className="contact-layout">
        <div className="contact-info glass-card">
          <div className="contact-info-header">
            <span className="material-symbols-outlined">restaurant</span>
            <div>
              <h2>{restaurant.name}</h2>
              <p>Không gian ẩm thực sang trọng tại trung tâm thành phố.</p>
            </div>
          </div>

          <div className="contact-list">
            <div>
              <span className="material-symbols-outlined">location_on</span>
              <p><strong>Địa chỉ</strong>{restaurant.address}</p>
            </div>
            <div>
              <span className="material-symbols-outlined">call</span>
              <p><strong>Hotline</strong>{restaurant.phone}</p>
            </div>
            <div>
              <span className="material-symbols-outlined">mail</span>
              <p><strong>Email</strong>{restaurant.email}</p>
            </div>
            <div>
              <span className="material-symbols-outlined">schedule</span>
              <p><strong>Giờ mở cửa</strong>{restaurant.hours}</p>
            </div>
          </div>

          <div className="location-panel">
            <button className="btn primary" type="button" onClick={locateMe}>
              Định vị vị trí hiện tại
            </button>
            <a className="btn ghost" href={directionUrl} target="_blank" rel="noreferrer">
              Mở chỉ đường
            </a>
            <Link className="btn ghost" to="/chat">Chat với admin</Link>
            {locationStatus && <p className="form-message">{locationStatus}</p>}
            {currentLocation && (
              <p className="location-coordinates">
                Tọa độ: {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}
              </p>
            )}
          </div>
        </div>

        <div className="map-panel glass-card">
          <iframe
            title="Bản đồ V Restaurant"
            src={mapUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>

      <div className="contact-form-wrap">
        <form className="form-panel contact-form" onSubmit={handleSubmit}>
          <div className="form-intro">
            <span className="eyebrow">Tin nhắn</span>
            <h2>Gửi liên hệ</h2>
            <p>Nhà hàng sẽ phản hồi qua email hoặc điện thoại trong thời gian sớm nhất.</p>
          </div>
          <label>Họ tên<input name="name" value={form.name} onChange={handleChange} required /></label>
          <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
          <label className="form-wide">Nội dung<textarea rows="6" name="message" value={form.message} onChange={handleChange} required /></label>
          <div className="form-actions">
            <button className="btn primary">Gửi liên hệ</button>
            {notice && <p className="form-message">{notice}</p>}
          </div>
        </form>
      </div>
    </section>
  );
}
