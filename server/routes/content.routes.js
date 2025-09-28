const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authJwt');
const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Public routes - no authentication required
router.get('/banners/active', async (req, res) => {
  try {
    const [banners] = await db.execute(
      'SELECT * FROM banners WHERE is_active = true ORDER BY created_at DESC'
    );
    res.status(200).json(banners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/categories/active', async (req, res) => {
  try {
    const [categories] = await db.execute(
      'SELECT * FROM categories WHERE is_active = true ORDER BY name'
    );
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/food-items/active', async (req, res) => {
  try {
    let query = `
      SELECT fi.*, c.name as category_name 
      FROM food_items fi 
      LEFT JOIN categories c ON fi.category_id = c.id 
      WHERE fi.is_active = true
    `;
    let params = [];
    
    if (req.query.featured === 'true') {
      query += ' AND fi.is_featured = true';
    }
    
    if (req.query.category) {
      query += ' AND c.name = ?';
      params.push(req.query.category);
    }
    
    if (req.query.search) {
      query += ' AND (fi.name LIKE ? OR fi.description LIKE ?)';
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm, searchTerm);
    }
    
    query += ' ORDER BY fi.created_at DESC';
    
    const [items] = await db.execute(query, params);
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin protected routes
router.get('/banners', verifyToken, isAdmin, async (req, res) => {
  try {
    const [banners] = await db.execute('SELECT * FROM banners ORDER BY created_at DESC');
    res.status(200).json(banners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/banners', verifyToken, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, subtitle, button_text, button_link, is_active } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    if (!image_url) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const [result] = await db.execute(
      'INSERT INTO banners (title, subtitle, image_url, button_text, button_link, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [title, subtitle, image_url, button_text, button_link, is_active || true]
    );
    
    const [newBanner] = await db.execute('SELECT * FROM banners WHERE id = ?', [result.insertId]);
    res.status(201).json(newBanner[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/banners/:id', verifyToken, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, button_text, button_link, is_active } = req.body;
    
    let image_url;
    let query;
    let params;
    
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
      query = 'UPDATE banners SET title = ?, subtitle = ?, image_url = ?, button_text = ?, button_link = ?, is_active = ? WHERE id = ?';
      params = [title, subtitle, image_url, button_text, button_link, is_active, id];
    } else {
      query = 'UPDATE banners SET title = ?, subtitle = ?, button_text = ?, button_link = ?, is_active = ? WHERE id = ?';
      params = [title, subtitle, button_text, button_link, is_active, id];
    }
    
    await db.execute(query, params);
    
    const [updatedBanner] = await db.execute('SELECT * FROM banners WHERE id = ?', [id]);
    res.status(200).json(updatedBanner[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/banners/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM banners WHERE id = ?', [id]);
    res.status(200).json({ message: 'Banner deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Similar CRUD operations for categories and food items with admin protection
router.get('/categories', verifyToken, isAdmin, async (req, res) => {
  try {
    const [categories] = await db.execute('SELECT * FROM categories ORDER BY name');
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/categories', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, icon_name, is_active } = req.body;
    
    const [result] = await db.execute(
      'INSERT INTO categories (name, icon_name, is_active) VALUES (?, ?, ?)',
      [name, icon_name, is_active || true]
    );
    
    const [newCategory] = await db.execute('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json(newCategory[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/categories/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon_name, is_active } = req.body;
    
    await db.execute(
      'UPDATE categories SET name = ?, icon_name = ?, is_active = ? WHERE id = ?',
      [name, icon_name, is_active, id]
    );
    
    const [updatedCategory] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    res.status(200).json(updatedCategory[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/categories/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM categories WHERE id = ?', [id]);
    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/food-items', verifyToken, isAdmin, async (req, res) => {
  try {
    const [items] = await db.execute(`
      SELECT fi.*, c.name as category_name 
      FROM food_items fi 
      LEFT JOIN categories c ON fi.category_id = c.id 
      ORDER BY fi.created_at DESC
    `);
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/food-items', verifyToken, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, rating, prep_time, category_id, is_featured, is_active } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    const [result] = await db.execute(
      'INSERT INTO food_items (name, description, price, rating, prep_time, image_url, category_id, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, description, price, rating || 0, prep_time || 15, image_url, category_id, is_featured || false, is_active || true]
    );
    
    // Update category item count
    await db.execute(
      'UPDATE categories SET item_count = (SELECT COUNT(*) FROM food_items WHERE category_id = ? AND is_active = true) WHERE id = ?',
      [category_id, category_id]
    );
    
    const [newItem] = await db.execute(`
      SELECT fi.*, c.name as category_name 
      FROM food_items fi 
      LEFT JOIN categories c ON fi.category_id = c.id 
      WHERE fi.id = ?
    `, [result.insertId]);
    
    res.status(201).json(newItem[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/food-items/:id', verifyToken, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, rating, prep_time, category_id, is_featured, is_active } = req.body;
    
    let image_url;
    let query;
    let params;
    
    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
      query = 'UPDATE food_items SET name = ?, description = ?, price = ?, rating = ?, prep_time = ?, image_url = ?, category_id = ?, is_featured = ?, is_active = ? WHERE id = ?';
      params = [name, description, price, rating, prep_time, image_url, category_id, is_featured, is_active, id];
    } else {
      query = 'UPDATE food_items SET name = ?, description = ?, price = ?, rating = ?, prep_time = ?, category_id = ?, is_featured = ?, is_active = ? WHERE id = ?';
      params = [name, description, price, rating, prep_time, category_id, is_featured, is_active, id];
    }
    
    await db.execute(query, params);
    
    // Update category item count
    await db.execute(
      'UPDATE categories SET item_count = (SELECT COUNT(*) FROM food_items WHERE category_id = ? AND is_active = true) WHERE id = ?',
      [category_id, category_id]
    );
    
    const [updatedItem] = await db.execute(`
      SELECT fi.*, c.name as category_name 
      FROM food_items fi 
      LEFT JOIN categories c ON fi.category_id = c.id 
      WHERE fi.id = ?
    `, [id]);
    
    res.status(200).json(updatedItem[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/food-items/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get category_id before deletion to update count
    const [item] = await db.execute('SELECT category_id FROM food_items WHERE id = ?', [id]);
    const category_id = item[0]?.category_id;
    
    await db.execute('DELETE FROM food_items WHERE id = ?', [id]);
    
    // Update category item count
    if (category_id) {
      await db.execute(
        'UPDATE categories SET item_count = (SELECT COUNT(*) FROM food_items WHERE category_id = ? AND is_active = true) WHERE id = ?',
        [category_id, category_id]
      );
    }
    
    res.status(200).json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;