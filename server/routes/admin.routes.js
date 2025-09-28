const express = require('express');
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authJwt');
const router = express.Router();

// Admin dashboard statistics
router.get('/dashboard/stats', verifyToken, isAdmin, async (req, res) => {
  try {
    console.log('Fetching dashboard stats...');
    
    // Get total users count
    const [usersResult] = await db.execute('SELECT COUNT(*) as totalUsers FROM users');
    
    // Get total active food items count
    const [itemsResult] = await db.execute('SELECT COUNT(*) as totalItems FROM food_items WHERE is_active = true');
    
    // Get total orders count (with fallback if orders table doesn't exist)
    let totalOrders = 0;
    let revenue = 0;
    
    try {
      const [ordersResult] = await db.execute('SELECT COUNT(*) as totalOrders FROM orders');
      totalOrders = ordersResult[0].totalOrders;
      
      const [revenueResult] = await db.execute(`
        SELECT COALESCE(SUM(total_amount), 0) as revenue 
        FROM orders 
        WHERE status = 'completed'
      `);
      revenue = parseFloat(revenueResult[0].revenue) || 0;
    } catch (orderError) {
      console.log('Orders table might not exist yet, using default values');
      // Use default values if orders table doesn't exist
      totalOrders = 0;
      revenue = 0;
    }

    const stats = {
      totalUsers: usersResult[0].totalUsers,
      totalItems: itemsResult[0].totalItems,
      totalOrders: totalOrders,
      revenue: revenue
    };

    console.log('Stats fetched successfully:', stats);
    res.status(200).json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ 
      message: 'Error fetching statistics',
      error: error.message 
    });
  }
});

// Recent orders with fallback
router.get('/orders/recent', verifyToken, isAdmin, async (req, res) => {
  try {
    let orders = [];
    
    try {
      const [ordersResult] = await db.execute(`
        SELECT o.*, u.name as customer_name 
        FROM orders o 
        LEFT JOIN users u ON o.user_id = u.id 
        ORDER BY o.created_at DESC 
        LIMIT 5
      `);
      orders = ordersResult;
    } catch (orderError) {
      console.log('Orders table might not exist yet, returning empty array');
      orders = [];
    }

    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    res.status(500).json({ 
      message: 'Error fetching recent orders',
      error: error.message 
    });
  }
});

// Popular items with fallback
router.get('/items/popular', verifyToken, isAdmin, async (req, res) => {
  try {
    let items = [];
    
    try {
      const [itemsResult] = await db.execute(`
        SELECT 
          fi.id,
          fi.name,
          fi.image_url,
          fi.rating,
          COUNT(oi.id) as order_count
        FROM food_items fi
        LEFT JOIN order_items oi ON fi.id = oi.food_item_id
        LEFT JOIN orders o ON oi.order_id = o.id
        WHERE fi.is_active = true
        GROUP BY fi.id, fi.name, fi.image_url, fi.rating
        ORDER BY order_count DESC, fi.rating DESC
        LIMIT 5
      `);
      items = itemsResult;
    } catch (itemsError) {
      console.log('Error fetching popular items, trying fallback query');
      
      // Fallback query without order items join
      const [fallbackResult] = await db.execute(`
        SELECT 
          id,
          name,
          image_url,
          rating,
          0 as order_count
        FROM food_items 
        WHERE is_active = true
        ORDER BY rating DESC 
        LIMIT 5
      `);
      items = fallbackResult;
    }

    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching popular items:', error);
    res.status(500).json({ 
      message: 'Error fetching popular items',
      error: error.message 
    });
  }
});

module.exports = router;