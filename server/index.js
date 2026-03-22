const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database(path.join(__dirname, 'data.db'), (err) => {
  if (err) console.error('Database error:', err);
  else console.log('✅ SQLite database connected');
});

// Create tables if they don't exist
db.serialize(() => {
  // Admins table
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      permissions JSON
    )
  `, (err) => {
    if (err) console.error('Admins table error:', err);
    else console.log('✅ Admins table ready');
  });

  // Visitors table
  db.run(`
    CREATE TABLE IF NOT EXISTS visitors (
      id TEXT PRIMARY KEY,
      ip TEXT,
      country TEXT,
      city TEXT,
      page TEXT,
      user_agent TEXT,
      referrer TEXT,
      language TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Visitors table error:', err);
    else console.log('✅ Visitors table ready');
  });

  // Daily stats table
  db.run(`
    CREATE TABLE IF NOT EXISTS daily_stats (
      date TEXT PRIMARY KEY,
      volume REAL DEFAULT 0,
      unlogged_visits INTEGER DEFAULT 0,
      connected_users INTEGER DEFAULT 0
    )
  `, (err) => {
    if (err) console.error('Daily stats table error:', err);
    else console.log('✅ Daily stats table ready');
  });

  // Create super admin if doesn't exist
  db.get(`SELECT id FROM admins WHERE id = ?`, ['admin-1'], (err, row) => {
    if (!row) {
      db.run(
        `INSERT INTO admins (id, username, email, password, permissions) VALUES (?, ?, ?, ?, ?)`,
        ['admin-1', 'yasarpack', 'admin@yasarpack.store', 'kiuap2026', JSON.stringify({
          editSiteContent: true,
          manageUsers: true,
          manageTransactions: true,
          manageAdmins: true,
          viewAnalytics: true,
          manageSettings: true
        })],
        (err) => {
          if (!err) console.log('✅ Super admin created');
        }
      );
    }
  });
});

// ==================== ADMIN ENDPOINTS ====================

// Login admin
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  
  db.get(`SELECT * FROM admins WHERE username = ?`, [username], (err, admin) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!admin) return res.status(401).json({ error: 'Admin not found' });
    
    // Simple password check (in production, use bcrypt!)
    if (admin.password !== password) {
      return res.status(401).json({ error: 'Invalid password' });
    }
    
    res.json({
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: 'admin',
      permissions: JSON.parse(admin.permissions),
      createdAt: admin.created_at
    });
  });
});

// Create new admin (only super admin)
app.post('/api/admin/create', (req, res) => {
  const { adminId, username, password, permissions } = req.body;
  
  // Verification that requester is super admin
  if (adminId !== 'admin-1') {
    return res.status(403).json({ error: 'Only super admin can create admins' });
  }
  
  const newAdminId = 'admin-' + Date.now();
  const defaultPerms = {
    editSiteContent: false,
    manageUsers: false,
    manageTransactions: true,
    manageAdmins: false,
    viewAnalytics: true,
    manageSettings: false,
    ...permissions
  };
  
  db.run(
    `INSERT INTO admins (id, username, email, password, permissions) VALUES (?, ?, ?, ?, ?)`,
    [newAdminId, username, password, `${username}@admin.local`, JSON.stringify(defaultPerms)],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Username already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }
      
      res.json({
        id: newAdminId,
        username: username,
        email: `${username}@admin.local`,
        permissions: defaultPerms,
        message: 'Admin created successfully'
      });
    }
  );
});

// Get all admins
app.get('/api/admin/list', (req, res) => {
  db.all(`SELECT id, username, email, created_at, permissions FROM admins`, (err, admins) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    
    const formattedAdmins = admins.map(admin => ({
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: 'admin',
      createdAt: admin.created_at,
      permissions: JSON.parse(admin.permissions)
    }));
    
    res.json(formattedAdmins);
  });
});

// ==================== VISITOR TRACKING ENDPOINTS ====================

// Record visit
app.post('/api/visitor/record', (req, res) => {
  const { ip, country, city, page, userAgent, referrer, language } = req.body;
  const visitId = 'visit_' + Date.now() + '_' + Math.random().toString(36).substring(7);
  
  db.run(
    `INSERT INTO visitors (id, ip, country, city, page, user_agent, referrer, language) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [visitId, ip || 'Unknown', country || 'Unknown', city || 'Unknown', page, userAgent, referrer || 'Direct', language],
    (err) => {
      if (err) return res.status(500).json({ error: 'Failed to record visit' });
      res.json({ success: true, visitId });
    }
  );
});

// Get all visits
app.get('/api/visitor/all', (req, res) => {
  db.all(
    `SELECT id, ip, country, city, page, user_agent as userAgent, referrer, language, timestamp 
     FROM visitors ORDER BY timestamp DESC LIMIT 500`,
    (err, visits) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(visits || []);
    }
  );
});

// Get today's visitor count
app.get('/api/visitor/today', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  db.get(
    `SELECT COUNT(*) as count FROM visitors WHERE DATE(timestamp) = ?`,
    [today],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ todayVisits: result?.count || 0 });
    }
  );
});

// Get visitor statistics
app.get('/api/visitor/stats', (req, res) => {
  db.get(`SELECT COUNT(*) as totalVisits FROM visitors`, (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    
    const totalVisits = result?.totalVisits || 0;
    
    db.all(
      `SELECT DISTINCT country FROM visitors ORDER BY country`,
      (err, countries) => {
        res.json({
          totalVisits,
          uniqueCountries: countries?.length || 0,
          stats: { totalVisits, uniqueCountries: countries?.length || 0 }
        });
      }
    );
  });
});

// ==================== HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running ✅', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Backend API running on http://localhost:${PORT}`);
  console.log(`📊 Admin endpoints: /api/admin/*`);
  console.log(`👥 Visitor endpoints: /api/visitor/*`);
  console.log(`💚 Health check: /api/health\n`);
});
