const userModel = require('../models/userModel');
const pool = require('../db');

// Admin Dashboard Stats
exports.getAdminStats = async (req, res) => {
  try {
    // Get real stats from database
    const [userStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalUsers,
        COUNT(*) as activeUsers,
        COUNT(CASE WHEN createdAt > DATE_SUB(NOW(), INTERVAL 1 DAY) THEN 1 END) as newUsersToday,
        COUNT(CASE WHEN createdAt > DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as newUsersThisWeek
      FROM users
    `);

    const [courseStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalCourses,
        COUNT(CASE WHEN status = 'published' THEN 1 END) as publishedCourses,
        COUNT(CASE WHEN status = 'draft' THEN 1 END) as draftCourses
      FROM courses
    `);

    const [enrollmentStats] = await pool.query(`
      SELECT 
        COUNT(*) as totalEnrollments,
        AVG(progress) as completionRate,
        0 as averageRating
      FROM enrollments
    `);

    const stats = {
      totalUsers: userStats[0]?.totalUsers || 0,
      activeUsers: userStats[0]?.activeUsers || 0,
      newUsersToday: userStats[0]?.newUsersToday || 0,
      newUsersThisWeek: userStats[0]?.newUsersThisWeek || 0,
      totalCourses: courseStats[0]?.totalCourses || 0,
      publishedCourses: courseStats[0]?.publishedCourses || 0,
      draftCourses: courseStats[0]?.draftCourses || 0,
      totalEnrollments: enrollmentStats[0]?.totalEnrollments || 0,
      completionRate: enrollmentStats[0]?.completionRate || 0,
      averageRating: enrollmentStats[0]?.averageRating || 0,
      systemIssues: 0, // TODO: Implement system monitoring
      pendingApprovals: 0 // TODO: Implement approval system
    };
    
    res.json(stats);
  } catch (err) {
    console.error('[ADMIN STATS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

// User Management
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', role = '', status = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE 1=1';
    const params = [];
    
    if (search) {
      whereClause += ' AND (username LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (role) {
      whereClause += ' AND role = ?';
      params.push(role);
    }
    
    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }
    
    // Get total count
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    );
    
    // Get paginated users
    const [users] = await pool.query(`
      SELECT 
        id, username, email, role, status, createdAt, createdAt as lastLogin,
        (SELECT COUNT(*) FROM enrollments WHERE userId = users.id) as coursesEnrolled
      FROM users 
      ${whereClause}
      ORDER BY createdAt DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);
    
    const total = countResult[0].total;
    
    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        hasNext: offset + parseInt(limit) < total,
        hasPrev: page > 1
      }
    });
  } catch (err) {
    console.error('[GET ALL USERS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [users] = await pool.query(`
      SELECT 
        id, username, email, role, status, createdAt, createdAt as lastLogin,
        (SELECT COUNT(*) FROM enrollments WHERE userId = users.id) as coursesEnrolled,
        (SELECT COUNT(*) FROM enrollments WHERE userId = users.id AND completed = TRUE) as completedCourses
      FROM users 
      WHERE id = ?
    `, [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = users[0];
    
    // Get user's course enrollments
    const [enrollments] = await pool.query(`
      SELECT 
        ce.*, c.title as courseTitle, c.category
      FROM enrollments ce
      JOIN courses c ON ce.courseId = c.id
      WHERE ce.userId = ?
      ORDER BY ce.enrolledAt DESC
    `, [id]);
    
    user.enrollments = enrollments;
    
    res.json(user);
  } catch (err) {
    console.error('[GET USER BY ID] Error:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, status, email, username } = req.body;
    
    const updateFields = [];
    const params = [];
    
    if (role !== undefined) {
      updateFields.push('role = ?');
      params.push(role);
    }
    
    if (status !== undefined) {
      updateFields.push('status = ?');
      params.push(status);
    }
    
    if (email !== undefined) {
      updateFields.push('email = ?');
      params.push(email);
    }
    
    if (username !== undefined) {
      updateFields.push('username = ?');
      params.push(username);
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    updateFields.push('updatedAt = NOW()');
    params.push(id);
    
    await pool.query(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );
    
    res.json({ message: 'User updated successfully', userId: id });
  } catch (err) {
    console.error('[UPDATE USER] Error:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user exists
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Delete user's enrollments first
    await pool.query('DELETE FROM enrollments WHERE userId = ?', [id]);
    
    // Delete user
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    
    res.json({ message: 'User deleted successfully', userId: id });
  } catch (err) {
    console.error('[DELETE USER] Error:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

// Course Management
exports.getAllCourses = async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', category = '', search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE 1=1';
    const params = [];
    
    if (search) {
      whereClause += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }
    
    if (category) {
      whereClause += ' AND category = ?';
      params.push(category);
    }
    
    // Get total count
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM courses ${whereClause}`,
      params
    );
    
    // Get paginated courses with stats
    const [courses] = await pool.query(`
      SELECT 
        c.*,
        COUNT(ce.id) as students,
        AVG(ce.progress) as completion,
        0 as rating
      FROM courses c
      LEFT JOIN enrollments ce ON c.id = ce.courseId
      ${whereClause}
      GROUP BY c.id
      ORDER BY c.createdAt DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);
    
    const total = countResult[0].total;
    
    res.json({
      courses,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalCourses: total,
        hasNext: offset + parseInt(limit) < total,
        hasPrev: page > 1
      }
    });
  } catch (err) {
    console.error('[GET ALL COURSES] Error:', err);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const { title, description, category, content } = req.body;
    
    const [result] = await pool.query(`
      INSERT INTO courses (title, description, category, content, status, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, 'draft', NOW(), NOW())
    `, [title, description, category, content]);
    
    const newCourse = {
      id: result.insertId,
      title,
      description,
      category,
      content,
      status: 'draft',
      students: 0,
      completion: 0,
      rating: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    
    res.status(201).json({ message: 'Course created successfully', course: newCourse });
  } catch (err) {
    console.error('[CREATE COURSE] Error:', err);
    res.status(500).json({ error: 'Failed to create course' });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [courses] = await pool.query(`
      SELECT 
        c.*,
        COUNT(ce.id) as students,
        AVG(ce.progress) as completion,
        0 as rating
      FROM courses c
      LEFT JOIN enrollments ce ON c.id = ce.courseId
      WHERE c.id = ?
      GROUP BY c.id
    `, [id]);
    
    if (courses.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    const course = courses[0];
    
    // Get course modules (if table exists)
    try {
      const [modules] = await pool.query(`
        SELECT * FROM course_modules 
        WHERE course_id = ? 
        ORDER BY module_order
      `, [id]);
      course.modules = modules;
    } catch (moduleErr) {
      course.modules = []; // If table doesn't exist, return empty array
    }
    
    res.json(course);
  } catch (err) {
    console.error('[GET COURSE BY ID] Error:', err);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const updateFields = [];
    const params = [];
    
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        updateFields.push(`${key} = ?`);
        params.push(updateData[key]);
      }
    });
    
    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }
    
    updateFields.push('updatedAt = NOW()');
    params.push(id);
    
    await pool.query(
      `UPDATE courses SET ${updateFields.join(', ')} WHERE id = ?`,
      params
    );
    
    res.json({ message: 'Course updated successfully', courseId: id });
  } catch (err) {
    console.error('[UPDATE COURSE] Error:', err);
    res.status(500).json({ error: 'Failed to update course' });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if course exists
    const [courses] = await pool.query('SELECT id FROM courses WHERE id = ?', [id]);
    if (courses.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    // Delete course enrollments first
    await pool.query('DELETE FROM enrollments WHERE courseId = ?', [id]);
    
    // Delete course modules (if table exists)
    try {
      await pool.query('DELETE FROM course_modules WHERE course_id = ?', [id]);
    } catch (moduleErr) {
      // Ignore if table doesn't exist
    }
    
    // Delete course
    await pool.query('DELETE FROM courses WHERE id = ?', [id]);
    
    res.json({ message: 'Course deleted successfully', courseId: id });
  } catch (err) {
    console.error('[DELETE COURSE] Error:', err);
    res.status(500).json({ error: 'Failed to delete course' });
  }
};

// Analytics
exports.getAnalyticsOverview = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    // Get user growth data
    const [userGrowth] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN createdAt > DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as newUsers,
        COUNT(*) as activeUsers
      FROM users
    `);
    
    // Get course performance data
    const [coursePerformance] = await pool.query(`
      SELECT 
        COUNT(*) as totalEnrollments,
        AVG(progress) as completionRate,
        0 as averageRating
      FROM enrollments
    `);
    
    // Get top course
    const [topCourse] = await pool.query(`
      SELECT c.title, COUNT(ce.id) as enrollments
      FROM courses c
      LEFT JOIN enrollments ce ON c.id = ce.courseId
      GROUP BY c.id
      ORDER BY enrollments DESC
      LIMIT 1
    `);
    
    const analytics = {
      period,
      userGrowth: {
        total: userGrowth[0]?.total || 0,
        newUsers: userGrowth[0]?.newUsers || 0,
        activeUsers: userGrowth[0]?.activeUsers || 0
      },
      coursePerformance: {
        totalEnrollments: coursePerformance[0]?.totalEnrollments || 0,
        completionRate: coursePerformance[0]?.completionRate || 0,
        averageRating: coursePerformance[0]?.averageRating || 0,
        topCourse: topCourse[0]?.title || 'No courses yet'
      },
      engagement: {
        averageSessionDuration: 45, // TODO: Implement session tracking
        pagesPerSession: 8.2,
        bounceRate: 23.1
      },
      revenue: {
        total: 45600, // TODO: Implement payment tracking
        growth: 8.3,
        monthlyRecurring: 3800
      }
    };
    
    res.json(analytics);
  } catch (err) {
    console.error('[ANALYTICS OVERVIEW] Error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

exports.getUserAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    // Get user demographics (mock data for now)
    const userAnalytics = {
      period,
      demographics: {
        ageGroups: [
          { range: '18-24', percentage: 35 },
          { range: '25-34', percentage: 42 },
          { range: '35-44', percentage: 18 },
          { range: '45+', percentage: 5 }
        ],
        locations: [
          { country: 'United States', users: 456 },
          { country: 'United Kingdom', users: 234 },
          { country: 'Canada', users: 189 },
          { country: 'Australia', users: 156 }
        ]
      },
      behavior: {
        averageCoursesPerUser: 3.2,
        averageCompletionTime: 15,
        mostPopularCourses: [
          'Introduction to Cybersecurity',
          'Network Security Fundamentals',
          'Web Application Security'
        ]
      }
    };
    
    res.json(userAnalytics);
  } catch (err) {
    console.error('[USER ANALYTICS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch user analytics' });
  }
};

exports.getCourseAnalytics = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    // Get top courses
    const [topCourses] = await pool.query(`
      SELECT 
        c.title, 
        COUNT(ce.id) as enrollments,
        AVG(ce.progress) as completion,
        0 as rating
      FROM courses c
      LEFT JOIN enrollments ce ON c.id = ce.courseId
      GROUP BY c.id
      ORDER BY enrollments DESC
      LIMIT 5
    `);
    
    // Get category stats
    const [categories] = await pool.query(`
      SELECT 
        category as name,
        COUNT(*) as courses,
        COUNT(ce.id) as enrollments
      FROM courses c
      LEFT JOIN enrollments ce ON c.id = ce.courseId
      GROUP BY category
      ORDER BY enrollments DESC
    `);
    
    // Get overall performance
    const [performance] = await pool.query(`
      SELECT 
        AVG(progress) as averageCompletionRate,
        0 as averageRating,
        COUNT(*) as totalEnrollments
      FROM enrollments
    `);
    
    const courseAnalytics = {
      period,
      topCourses,
      categories,
      performance: {
        averageCompletionRate: performance[0]?.averageCompletionRate || 0,
        averageRating: performance[0]?.averageRating || 0,
        totalEnrollments: performance[0]?.totalEnrollments || 0
      }
    };
    
    res.json(courseAnalytics);
  } catch (err) {
    console.error('[COURSE ANALYTICS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch course analytics' });
  }
};

// System Management
exports.getSystemHealth = async (req, res) => {
  try {
    // Get database stats
    const [dbStats] = await pool.query('SELECT COUNT(*) as connections FROM information_schema.processlist');
    
    // Get server stats (mock for now)
    const systemHealth = {
      status: 'healthy',
      uptime: '99.9%',
      responseTime: '120ms',
      database: {
        status: 'connected',
        connections: dbStats[0]?.connections || 0,
        queries: 1234
      },
      server: {
        cpu: 23,
        memory: 67,
        disk: 45
      },
      lastCheck: new Date().toISOString()
    };
    
    res.json(systemHealth);
  } catch (err) {
    console.error('[SYSTEM HEALTH] Error:', err);
    res.status(500).json({ error: 'Failed to fetch system health' });
  }
};

exports.getSystemLogs = async (req, res) => {
  try {
    const { level = 'all', limit = 50 } = req.query;
    
    // Mock system logs - in real app, implement proper logging
    const logs = [
      { id: 1, level: 'info', message: 'User login successful', timestamp: '2024-01-20T10:30:00Z', userId: 123 },
      { id: 2, level: 'warn', message: 'High memory usage detected', timestamp: '2024-01-20T10:25:00Z' },
      { id: 3, level: 'error', message: 'Database connection failed', timestamp: '2024-01-20T10:20:00Z' },
      { id: 4, level: 'info', message: 'Course created successfully', timestamp: '2024-01-20T10:15:00Z', courseId: 456 }
    ];
    
    res.json({ logs: logs.slice(0, parseInt(limit)) });
  } catch (err) {
    console.error('[SYSTEM LOGS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch system logs' });
  }
};

// Additional admin features
exports.getDashboardCharts = async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    // Get user growth over time
    const [userGrowth] = await pool.query(`
      SELECT 
        DATE(createdAt) as date,
        COUNT(*) as newUsers
      FROM users
      WHERE createdAt > DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(createdAt)
      ORDER BY date
    `, [period === '30d' ? 30 : period === '7d' ? 7 : 90]);
    
    // Get course enrollments over time
    const [enrollments] = await pool.query(`
      SELECT 
        DATE(enrolledAt) as date,
        COUNT(*) as enrollments
      FROM enrollments
      WHERE enrolledAt > DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(enrolledAt)
      ORDER BY date
    `, [period === '30d' ? 30 : period === '7d' ? 7 : 90]);
    
    // Get category distribution
    const [categories] = await pool.query(`
      SELECT 
        category,
        COUNT(*) as courses,
        COUNT(ce.id) as enrollments
      FROM courses c
      LEFT JOIN enrollments ce ON c.id = ce.courseId
      GROUP BY category
      ORDER BY enrollments DESC
    `);
    
    res.json({
      userGrowth,
      enrollments,
      categories
    });
  } catch (err) {
    console.error('[DASHBOARD CHARTS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch chart data' });
  }
};

exports.bulkUserActions = async (req, res) => {
  try {
    const { action, userIds } = req.body;
    
    if (!action || !userIds || !Array.isArray(userIds)) {
      return res.status(400).json({ error: 'Invalid request data' });
    }
    
    let query;
    switch (action) {
      case 'activate':
        query = 'UPDATE users SET status = "active" WHERE id IN (?)';
        break;
      case 'suspend':
        query = 'UPDATE users SET status = "suspended" WHERE id IN (?)';
        break;
      case 'delete':
        // Delete enrollments first
        await pool.query('DELETE FROM enrollments WHERE userId IN (?)', [userIds]);
        query = 'DELETE FROM users WHERE id IN (?)';
        break;
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
    
    await pool.query(query, [userIds]);
    
    res.json({ 
      message: `Bulk ${action} completed successfully`, 
      affectedUsers: userIds.length 
    });
  } catch (err) {
    console.error('[BULK USER ACTIONS] Error:', err);
    res.status(500).json({ error: 'Failed to perform bulk actions' });
  }
}; 