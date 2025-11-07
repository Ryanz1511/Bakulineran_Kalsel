import express from "express";
import mysql from "mysql2";

const router = express.Router();

// 🔧 Koneksi database MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "bakuliner",
  charset: "utf8mb4"
});

db.connect(err => {
  if (err) {
    console.error("❌ Gagal konek ke database:", err.message);
  } else {
    console.log("✅ Database terhubung dengan sukses!");
  }
});

// ✅ GET - Ambil semua data kuliner / kategori
router.get("/", (req, res) => {
  const { action, search = "", kategori_id = 0, limit = 100, offset = 0 } = req.query;

  // Jika request untuk kategori
  if (action === "categories") {
    const sql = "SELECT * FROM kategori ORDER BY nama_kategori ASC";
    db.query(sql, (err, result) => {
      if (err) {
        console.error("Error get categories:", err);
        return res.status(500).json({ success: false, error: err.message });
      }
      res.json({ success: true, data: result });
    });
    return;
  }

  // Query untuk data kuliner
  let query = `
    SELECT k.*, kat.nama_kategori 
    FROM kuliner k 
    LEFT JOIN kategori kat ON k.kategori_id = kat.id 
    WHERE 1=1
  `;

  const params = [];

  // Filter pencarian
  if (search) {
    query += ` AND (k.nama LIKE ? OR k.lokasi LIKE ? OR k.deskripsi LIKE ? OR kat.nama_kategori LIKE ?)`;
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  // Filter kategori
  if (kategori_id > 0) {
    query += ` AND k.kategori_id = ?`;
    params.push(kategori_id);
  }

  query += ` ORDER BY k.id DESC LIMIT ? OFFSET ?`;
  params.push(Number(limit), Number(offset));

  db.query(query, params, (err, data) => {
    if (err) {
      console.error("Error get kuliner:", err);
      return res.status(500).json({ success: false, error: err.message });
    }

    // Hitung total data
    let countQuery = `
      SELECT COUNT(*) AS total
      FROM kuliner k 
      LEFT JOIN kategori kat ON k.kategori_id = kat.id 
      WHERE 1=1
    `;
    const countParams = [];

    if (search) {
      countQuery += ` AND (k.nama LIKE ? OR k.lokasi LIKE ? OR k.deskripsi LIKE ? OR kat.nama_kategori LIKE ?)`;
      const s = `%${search}%`;
      countParams.push(s, s, s, s);
    }
    if (kategori_id > 0) {
      countQuery += ` AND k.kategori_id = ?`;
      countParams.push(kategori_id);
    }

    db.query(countQuery, countParams, (err2, totalResult) => {
      if (err2) {
        console.error("Error count kuliner:", err2);
        return res.status(500).json({ success: false, error: err2.message });
      }

      res.json({
        success: true,
        data,
        total: totalResult[0].total,
        limit: Number(limit),
        offset: Number(offset),
      });
    });
  });
});

// ✅ POST - Tambah data kuliner
router.post("/", (req, res) => {
  const { nama, lokasi, kategori_id, deskripsi, gambar, rating } = req.body;

  if (!nama || !kategori_id) {
    return res.status(400).json({ 
      success: false, 
      error: "Nama dan kategori wajib diisi" 
    });
  }

  const sql = `
    INSERT INTO kuliner (nama, lokasi, kategori_id, deskripsi, gambar, rating)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const validRating = Math.min(5, Math.max(0, rating || 4.0));

  db.query(
    sql,
    [nama, lokasi || "", kategori_id, deskripsi || "", gambar || "", validRating],
    (err, result) => {
      if (err) {
        console.error("Error insert kuliner:", err);
        return res.status(500).json({ success: false, error: err.message });
      }

      res.json({
        success: true,
        message: "Data berhasil ditambahkan",
        id: result.insertId,
      });
    }
  );
});

// ✅ PUT - Update data
router.put("/", (req, res) => {
  const { id, nama, lokasi, kategori_id, deskripsi, gambar, rating } = req.body;

  if (!id) {
    return res.status(400).json({ 
      success: false, 
      error: "ID tidak ditemukan" 
    });
  }

  const sql = `
    UPDATE kuliner SET 
      nama = ?, 
      lokasi = ?, 
      kategori_id = ?, 
      deskripsi = ?, 
      gambar = ?, 
      rating = ?
    WHERE id = ?
  `;

  const validRating = Math.min(5, Math.max(0, rating || 4.0));

  db.query(
    sql,
    [nama, lokasi || "", kategori_id, deskripsi || "", gambar || "", validRating, id],
    (err, result) => {
      if (err) {
        console.error("Error update kuliner:", err);
        return res.status(500).json({ success: false, error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ 
          success: false, 
          error: "Data tidak ditemukan" 
        });
      }

      res.json({ 
        success: true, 
        message: "Data berhasil diperbarui" 
      });
    }
  );
});

// ✅ DELETE - Hapus data
router.delete("/", (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ 
      success: false, 
      error: "ID tidak ditemukan" 
    });
  }

  const sql = "DELETE FROM kuliner WHERE id = ?";
  
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error delete kuliner:", err);
      return res.status(500).json({ success: false, error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: "Data tidak ditemukan" 
      });
    }

    res.json({ 
      success: true, 
      message: "Data berhasil dihapus" 
    });
  });
});

export default router;