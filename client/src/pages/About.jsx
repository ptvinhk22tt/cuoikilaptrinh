const milestones = [
  { year: "2010", text: "Khởi đầu với một phòng ăn nhỏ dành cho những bữa tối riêng tư." },
  { year: "2016", text: "Mở rộng không gian fine dining, bổ sung hầm rượu và phòng VIP." },
  { year: "2022", text: "Tái định vị phong cách ẩm thực hiện đại, chú trọng nguyên liệu bản địa cao cấp." }
];

export default function About() {
  return (
    <>
      <section className="section split about-page-hero">
        <div>
        <span className="eyebrow">Câu chuyện của chúng tôi</span>
          <h1>Giới thiệu RESTAURANT V</h1>
          <p>
            MANHHOANG RESTAURANT được xây dựng từ mong muốn tạo nên một địa điểm dùng bữa
            sang trọng nhưng gần gũi, nơi mỗi chi tiết từ ánh sáng, âm nhạc đến hương vị đều
            góp phần tạo nên một khoảnh khắc đáng nhớ.
          </p>
          <p>
            Chúng tôi theo đuổi tinh thần quiet luxury: tinh tế, riêng tư và chuẩn mực. Mỗi món
            ăn là sự kết hợp giữa kỹ thuật hiện đại, nguyên liệu rõ nguồn gốc và cách trình bày
            giàu cảm xúc.
          </p>
        </div>
        <img
          className="feature-image"
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80"
          alt="Không gian nhà hàng sang trọng"
        />
      </section>

      <section className="section about-detail-band">
        <div className="about-detail-grid">
          <article className="glass-card about-detail-card">
            <span className="material-symbols-outlined">workspace_premium</span>
            <h3>Không Gian</h3>
            <p>Thiết kế bằng gỗ tối, đá tự nhiên và ánh sáng vàng ấm, phù hợp cho tiệc gia đình, gặp đối tác hoặc buổi hẹn riêng tư.</p>
          </article>
          <article className="glass-card about-detail-card">
            <span className="material-symbols-outlined">room_service</span>
            <h3>Phục Vụ</h3>
            <p>Đội ngũ nhân viên theo dõi từng nhịp dùng bữa, tư vấn món ăn, thức uống và chuẩn bị bàn theo nhu cầu của khách.</p>
          </article>
          <article className="glass-card about-detail-card">
            <span className="material-symbols-outlined">eco</span>
            <h3>Chất Lượng</h3>
            <p>Nguyên liệu được tuyển chọn hằng ngày, ưu tiên nguồn cung ổn định, an toàn và giữ trọn hương vị nguyên bản.</p>
          </article>
        </div>

        <div className="timeline glass-card">
          <div>
            <span className="eyebrow">Dấu mốc</span>
            <h2>Hành trình phát triển</h2>
          </div>
          {milestones.map((item) => (
            <div className="timeline-item" key={item.year}>
              <strong>{item.year}</strong>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
