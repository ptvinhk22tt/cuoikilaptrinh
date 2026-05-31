const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "restaurant_v_secret_key";

function verifyAdmin(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Vui long dang nhap admin." });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Ban khong co quyen truy cap." });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token khong hop le hoac da het han." });
  }
}

function verifyCustomer(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Vui long dang nhap tai khoan khach hang." });
  }

  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.role !== "customer") {
      return res.status(403).json({ message: "Tai khoan khong co quyen khach hang." });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token khong hop le hoac da het han." });
  }
}

module.exports = { verifyAdmin, verifyCustomer, JWT_SECRET };
