const userModel = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

exports.register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'Username, email, and password required' });
  const assignedRole = 'user';
  try {
    const existing = await userModel.findByUsernameOrEmailAny(username, email);
    if (existing) return res.status(409).json({ error: 'Username or email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    await userModel.createUser(username, email, hashed, assignedRole);
    res.json({ username, email, role: assignedRole });
  } catch (err) {
    console.error('[REGISTER] Registration error:', err);
    res.status(500).json({ error: 'Registration failed', details: err.message });
  }
};

exports.login = async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) return res.status(400).json({ error: 'Username/email and password required' });
  try {
    const user = await userModel.findByUsernameOrEmail(identifier);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, username: user.username, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
  } catch (err) {
    console.error('[LOGIN] Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
  res.json({ message: 'Logged out successfully' });
};

exports.me = (req, res) => {
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const user = jwt.verify(token, JWT_SECRET);
    res.json(user);
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Dashboard Controllers
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Mock data - in real app, fetch from database
    const stats = {
      completedCourses: 3,
      totalCourses: 8,
      streak: 7,
      totalHours: 24,
      badges: ["Security Basics", "Network Fundamentals", "Ethical Hacking"],
      rank: "Silver",
      points: 1250,
      level: "Intermediate"
    };
    
    res.json(stats);
  } catch (err) {
    console.error('[DASHBOARD STATS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

exports.getUserCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Mock data - in real app, fetch from database
    const courses = [
      { 
        id: "web-application-security",
        title: "Web Application Security", 
        description: "Master the art of securing web applications",
        instructor: "David Martinez",
        duration: "8 weeks",
        difficulty: "Intermediate",
        rating: 4.9,
        students: 2156,
        image: "🌐",
        link: "/course/web-application-security",
        progress: 60,
        completed: false
      },
      { 
        id: "network-security",
        title: "Network Security & Defense", 
        description: "Learn to protect networks from attacks and implement robust security controls",
        instructor: "Sarah Johnson",
        duration: "10 weeks",
        difficulty: "Intermediate",
        rating: 4.8,
        students: 1892,
        image: "🛡️",
        link: "/course/network-security",
        progress: 45,
        completed: false
      },
      { 
        id: "malware-analysis",
        title: "Malware Analysis & Reverse Engineering", 
        description: "Learn to dissect malware, understand attack techniques, and develop countermeasures",
        instructor: "Alex Chen",
        duration: "12 weeks",
        difficulty: "Advanced",
        rating: 4.7,
        students: 1563,
        image: "🔍",
        link: "/course/malware-analysis",
        progress: 25,
        completed: false
      }
    ];
    
    res.json(courses);
  } catch (err) {
    console.error('[USER COURSES] Error:', err);
    res.status(500).json({ error: 'Failed to fetch user courses' });
  }
};

exports.getUserAchievements = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Mock data - in real app, fetch from database
    const achievements = [
      { name: "First Course", description: "Complete your first course", earned: true, icon: "🎯" },
      { name: "Week Warrior", description: "Maintain a 7-day learning streak", earned: true, icon: "🔥" },
      { name: "Knowledge Seeker", description: "Complete 5 courses", earned: false, icon: "📚" },
      { name: "Community Helper", description: "Help 10 other learners", earned: false, icon: "🤝" },
      { name: "Certification Ready", description: "Complete a career path", earned: false, icon: "🏆" }
    ];
    
    res.json(achievements);
  } catch (err) {
    console.error('[USER ACHIEVEMENTS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch user achievements' });
  }
};

exports.getUserActivity = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Mock data - in real app, fetch from database
    const activity = [
      { 
        id: 1,
        title: "Completed: Network Fundamentals", 
        time: "2 hours ago",
        type: "course",
        icon: "CheckCircle",
        color: "text-green-500"
      },
      { 
        id: 2,
        title: "Started: Web Application Security", 
        time: "1 day ago",
        type: "course",
        icon: "Play",
        color: "text-blue-500"
      },
      { 
        id: 3,
        title: "Earned Badge: Security Basics", 
        time: "3 days ago",
        type: "badge",
        icon: "Award",
        color: "text-yellow-500"
      },
      { 
        id: 4,
        title: "Achieved 7-day streak", 
        time: "1 week ago",
        type: "streak",
        icon: "TrendingUp",
        color: "text-purple-500"
      }
    ];
    
    res.json(activity);
  } catch (err) {
    console.error('[USER ACTIVITY] Error:', err);
    res.status(500).json({ error: 'Failed to fetch user activity' });
  }
};

exports.getCareerPaths = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Mock data - in real app, fetch from database
    const careerPaths = [
      {
        id: 1,
        title: "Cybersecurity Fundamentals",
        description: "Learn the basics of protecting digital assets and understanding security threats",
        icon: "Shield",
        progress: 60,
        courses: 5,
        completed: 3,
        difficulty: "Beginner",
        duration: "4 months",
        salary: "$60,000 - $90,000",
        nepaliGuidance: {
          whatItIs: "साइबर सुरक्षा मूलभूत ज्ञान भनेको डिजिटल सुरक्षाको आधारभूत सिद्धान्तहरू सिक्ने हो। यसमा कम्प्युटर सुरक्षा, इन्टरनेट सुरक्षा, र डाटा सुरक्षाको बारेमा जानकारी समावेश छ।",
          jobOpportunities: "नेपालमा साइबर सुरक्षा विशेषज्ञको माग बढ्दैछ। बैंक, टेलिकम, सरकारी संस्था, र प्राइभेट कम्पनीहरूमा रोजगारीको अवसर छ।",
          salaryRange: "नेपालमा सुरुवाती तहमा रु. ३०,००० देखि रु. ६०,००० सम्म, अनुभवी भएमा रु. ८०,००० देखि रु. १,५०,००० सम्म"
        }
      },
      {
        id: 2,
        title: "Ethical Hacking",
        description: "Master penetration testing and vulnerability assessment techniques",
        icon: "Code",
        progress: 30,
        courses: 8,
        completed: 2,
        difficulty: "Advanced",
        duration: "8 months",
        salary: "$85,000 - $140,000",
        nepaliGuidance: {
          whatItIs: "एथिकल हैकिङ भनेको कानूनी रूपमा कम्प्युटर सिस्टमहरूको सुरक्षा जाँच गर्ने कला हो। यसमा सिस्टमको कमजोरीहरू पत्ता लगाउने र सुरक्षा सुधार गर्ने तरिकाहरू सिकिन्छ।",
          jobOpportunities: "नेपालमा साइबर सुरक्षा कम्पनीहरू, बैंकिङ क्षेत्र, र सरकारी सुरक्षा संस्थाहरूमा एथिकल हैकरको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ५०,००० देखि रु. १,२०,००० सम्म, अन्तर्राष्ट्रिय कम्पनीहरूमा रु. १,५०,००० देखि रु. ३,००,००० सम्म"
        }
      },
      {
        id: 3,
        title: "Network Security",
        description: "Secure network infrastructure and prevent unauthorized access",
        icon: "Network",
        progress: 45,
        courses: 6,
        completed: 2,
        difficulty: "Intermediate",
        duration: "7 months",
        salary: "$80,000 - $130,000",
        nepaliGuidance: {
          whatItIs: "नेटवर्क सुरक्षा भनेको कम्प्युटर नेटवर्कहरूलाई अनधिकृत पहुँच र साइबर आक्रमणबाट बचाउने विज्ञान हो। यसमा फायरवल, VPN, र नेटवर्क मोनिटरिङ सिकिन्छ।",
          jobOpportunities: "नेपालमा टेलिकम कम्पनीहरू, बैंक, र ठूला संस्थाहरूमा नेटवर्क सुरक्षा विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ४०,००० देखि रु. १,००,००० सम्म, अनुभवी भएमा रु. १,२०,००० देखि रु. २,५०,००० सम्म"
        }
      },
      {
        id: 4,
        title: "Cryptography & Encryption",
        description: "Master encryption algorithms and secure communication protocols",
        icon: "Lock",
        progress: 25,
        courses: 7,
        completed: 1,
        difficulty: "Advanced",
        duration: "9 months",
        salary: "$90,000 - $150,000",
        nepaliGuidance: {
          whatItIs: "क्रिप्टोग्राफी र एन्क्रिप्शन भनेको डाटा र सन्देशहरूलाई सुरक्षित रूपमा राख्ने र पठाउने विज्ञान हो। यसमा गणितीय एल्गोरिथम प्रयोग गरेर डाटा लुकाउने तरिका सिकिन्छ।",
          jobOpportunities: "नेपालमा बैंकिङ क्षेत्र, सरकारी संस्था, र साइबर सुरक्षा कम्पनीहरूमा क्रिप्टोग्राफी विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ६०,००० देखि रु. १,५०,००० सम्म, अन्तर्राष्ट्रिय स्तरमा रु. २,००,००० देखि रु. ४,००,००० सम्म"
        }
      },
      {
        id: 5,
        title: "Malware Analysis",
        description: "Analyze and reverse engineer malicious software",
        icon: "Bug",
        progress: 15,
        courses: 6,
        completed: 1,
        difficulty: "Expert",
        duration: "10 months",
        salary: "$95,000 - $160,000",
        nepaliGuidance: {
          whatItIs: "मालवेयर विश्लेषण भनेको खराब सफ्टवेयरहरूलाई अध्ययन गरेर तिनको कार्यप्रणाली बुझ्ने विज्ञान हो। यसमा भाइरस, ट्रोजन, र रेन्समवेयर जस्ता खतरनाक प्रोग्रामहरूको विश्लेषण गर्ने तरिका सिकिन्छ।",
          jobOpportunities: "नेपालमा साइबर सुरक्षा कम्पनीहरू, सरकारी सुरक्षा संस्था, र अन्तर्राष्ट्रिय साइबर सुरक्षा संस्थाहरूमा मालवेयर विश्लेषकको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ७०,००० देखि रु. १,८०,००० सम्म, अन्तर्राष्ट्रिय स्तरमा रु. २,५०,००० देखि रु. ५,००,००० सम्म"
        }
      },
      {
        id: 6,
        title: "Cloud Security",
        description: "Secure cloud infrastructure and protect cloud-based applications",
        icon: "Database",
        progress: 40,
        courses: 5,
        completed: 2,
        difficulty: "Intermediate",
        duration: "6 months",
        salary: "$85,000 - $135,000",
        nepaliGuidance: {
          whatItIs: "क्लाउड सुरक्षा भनेको इन्टरनेटमा राखिएका डाटा र एप्लिकेशनहरूलाई सुरक्षित राख्ने विज्ञान हो। यसमा AWS, Azure, र Google Cloud जस्ता क्लाउड सेवाहरूको सुरक्षा सिकिन्छ।",
          jobOpportunities: "नेपालमा IT कम्पनीहरू, बैंक, र ठूला संस्थाहरूमा क्लाउड सुरक्षा विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ५०,००० देखि रु. १,३०,००० सम्म, अनुभवी भएमा रु. १,५०,००० देखि रु. ३,००,००० सम्म"
        }
      },
      {
        id: 7,
        title: "Security Operations",
        description: "Manage security operations center and incident response",
        icon: "Users",
        progress: 55,
        courses: 7,
        completed: 3,
        difficulty: "Intermediate",
        duration: "8 months",
        salary: "$75,000 - $125,000",
        nepaliGuidance: {
          whatItIs: "सुरक्षा सञ्चालन भनेको साइबर सुरक्षा घटनाहरूलाई निगरानी गर्ने र तिनको प्रतिक्रिया गर्ने कार्य हो। यसमा सुरक्षा सञ्चालन केन्द्र (SOC) को प्रबन्धन र साइबर आक्रमणको जवाफ दिने तरिका सिकिन्छ।",
          jobOpportunities: "नेपालमा बैंक, टेलिकम, र ठूला कम्पनीहरूमा सुरक्षा सञ्चालन विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ४५,००० देखि रु. १,२०,००० सम्म, अनुभवी भएमा रु. १,३०,००० देखि रु. २,८०,००० सम्म"
        }
      }
    ];
    
    res.json(careerPaths);
  } catch (err) {
    console.error('[CAREER PATHS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch career paths' });
  }
};

exports.getCareerPathById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock data - in real app, fetch from database
    const careerPaths = [
      {
        id: 1,
        title: "Cybersecurity Fundamentals",
        description: "Learn the basics of protecting digital assets and understanding security threats",
        icon: "Shield",
        progress: 60,
        courses: 5,
        completed: 3,
        difficulty: "Beginner",
        duration: "4 months",
        salary: "$60,000 - $90,000",
        nepaliGuidance: {
          whatItIs: "साइबर सुरक्षा मूलभूत ज्ञान भनेको डिजिटल सुरक्षाको आधारभूत सिद्धान्तहरू सिक्ने हो। यसमा कम्प्युटर सुरक्षा, इन्टरनेट सुरक्षा, र डाटा सुरक्षाको बारेमा जानकारी समावेश छ।",
          jobOpportunities: "नेपालमा साइबर सुरक्षा विशेषज्ञको माग बढ्दैछ। बैंक, टेलिकम, सरकारी संस्था, र प्राइभेट कम्पनीहरूमा रोजगारीको अवसर छ।",
          salaryRange: "नेपालमा सुरुवाती तहमा रु. ३०,००० देखि रु. ६०,००० सम्म, अनुभवी भएमा रु. ८०,००० देखि रु. १,५०,००० सम्म"
        }
      },
      {
        id: 2,
        title: "Ethical Hacking",
        description: "Master penetration testing and vulnerability assessment techniques",
        icon: "Code",
        progress: 25,
        courses: 8,
        completed: 2,
        difficulty: "Intermediate",
        duration: "6 months",
        salary: "$80,000 - $130,000",
        nepaliGuidance: {
          whatItIs: "नैतिक हैकिङ भनेको कम्प्युटर सिस्टमहरूको सुरक्षा जाँच गर्ने विज्ञान हो। यसमा सिस्टमहरूको कमजोरीहरू पत्ता लगाउने र तिनलाई सुधार्ने तरिका सिकिन्छ।",
          jobOpportunities: "नेपालमा साइबर सुरक्षा कम्पनीहरू, बैंक, र सरकारी संस्थाहरूमा पेनिट्रेसन टेस्टरको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ४०,००० देखि रु. १,००,००० सम्म, अनुभवी भएमा रु. १,२०,००० देखि रु. २,५०,००० सम्म"
        }
      },
      {
        id: 3,
        title: "Network Security",
        description: "Secure network infrastructure and prevent unauthorized access",
        icon: "Network",
        progress: 45,
        courses: 6,
        completed: 3,
        difficulty: "Intermediate",
        duration: "5 months",
        salary: "$70,000 - $110,000",
        nepaliGuidance: {
          whatItIs: "नेटवर्क सुरक्षा भनेको कम्प्युटर नेटवर्कहरूलाई सुरक्षित राख्ने विज्ञान हो। यसमा फायरवल, VPN, र नेटवर्क मोनिटरिङको बारेमा जानकारी सिकिन्छ।",
          jobOpportunities: "नेपालमा टेलिकम कम्पनीहरू, बैंक, र ठूला संस्थाहरूमा नेटवर्क सुरक्षा विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ३५,००० देखि रु. ९०,००० सम्म, अनुभवी भएमा रु. १,००,००० देखि रु. २,००,००० सम्म"
        }
      },
      {
        id: 4,
        title: "Cryptography & Encryption",
        description: "Master encryption algorithms and secure communication protocols",
        icon: "Lock",
        progress: 30,
        courses: 7,
        completed: 2,
        difficulty: "Advanced",
        duration: "8 months",
        salary: "$90,000 - $150,000",
        nepaliGuidance: {
          whatItIs: "क्रिप्टोग्राफी भनेको डाटा र सञ्चारलाई सुरक्षित राख्ने विज्ञान हो। यसमा एन्क्रिप्शन एल्गोरिथम र सुरक्षित सञ्चार प्रोटोकलहरूको बारेमा जानकारी सिकिन्छ।",
          jobOpportunities: "नेपालमा बैंकिङ क्षेत्र, सरकारी संस्था, र साइबर सुरक्षा कम्पनीहरूमा क्रिप्टोग्राफी विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ६०,००० देखि रु. १,५०,००० सम्म, अन्तर्राष्ट्रिय स्तरमा रु. २,००,००० देखि रु. ४,००,००० सम्म"
        }
      },
      {
        id: 5,
        title: "Malware Analysis",
        description: "Analyze and reverse engineer malicious software",
        icon: "Bug",
        progress: 15,
        courses: 6,
        completed: 1,
        difficulty: "Expert",
        duration: "10 months",
        salary: "$95,000 - $160,000",
        nepaliGuidance: {
          whatItIs: "मालवेयर विश्लेषण भनेको खराब सफ्टवेयरहरूलाई अध्ययन गरेर तिनको कार्यप्रणाली बुझ्ने विज्ञान हो। यसमा भाइरस, ट्रोजन, र रेन्समवेयर जस्ता खतरनाक प्रोग्रामहरूको विश्लेषण गर्ने तरिका सिकिन्छ।",
          jobOpportunities: "नेपालमा साइबर सुरक्षा कम्पनीहरू, सरकारी सुरक्षा संस्था, र अन्तर्राष्ट्रिय साइबर सुरक्षा संस्थाहरूमा मालवेयर विश्लेषकको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ७०,००० देखि रु. १,८०,००० सम्म, अन्तर्राष्ट्रिय स्तरमा रु. २,५०,००० देखि रु. ५,००,००० सम्म"
        }
      },
      {
        id: 6,
        title: "Cloud Security",
        description: "Secure cloud infrastructure and protect cloud-based applications",
        icon: "Database",
        progress: 40,
        courses: 5,
        completed: 2,
        difficulty: "Intermediate",
        duration: "6 months",
        salary: "$85,000 - $135,000",
        nepaliGuidance: {
          whatItIs: "क्लाउड सुरक्षा भनेको इन्टरनेटमा राखिएका डाटा र एप्लिकेशनहरूलाई सुरक्षित राख्ने विज्ञान हो। यसमा AWS, Azure, र Google Cloud जस्ता क्लाउड सेवाहरूको सुरक्षा सिकिन्छ।",
          jobOpportunities: "नेपालमा IT कम्पनीहरू, बैंक, र ठूला संस्थाहरूमा क्लाउड सुरक्षा विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ५०,००० देखि रु. १,३०,००० सम्म, अनुभवी भएमा रु. १,५०,००० देखि रु. ३,००,००० सम्म"
        }
      },
      {
        id: 7,
        title: "Security Operations",
        description: "Manage security operations center and incident response",
        icon: "Users",
        progress: 55,
        courses: 7,
        completed: 3,
        difficulty: "Intermediate",
        duration: "8 months",
        salary: "$75,000 - $125,000",
        nepaliGuidance: {
          whatItIs: "सुरक्षा सञ्चालन भनेको साइबर सुरक्षा घटनाहरूलाई निगरानी गर्ने र तिनको प्रतिक्रिया गर्ने कार्य हो। यसमा सुरक्षा सञ्चालन केन्द्र (SOC) को प्रबन्धन र साइबर आक्रमणको जवाफ दिने तरिका सिकिन्छ।",
          jobOpportunities: "नेपालमा बैंक, टेलिकम, र ठूला कम्पनीहरूमा सुरक्षा सञ्चालन विशेषज्ञको रूपमा काम गर्न सकिन्छ।",
          salaryRange: "नेपालमा रु. ४५,००० देखि रु. १,२०,००० सम्म, अनुभवी भएमा रु. १,३०,००० देखि रु. २,८०,००० सम्म"
        }
      }
    ];
    
    const careerPath = careerPaths.find(path => path.id === parseInt(id));
    
    if (!careerPath) {
      return res.status(404).json({ error: 'Career path not found' });
    }
    
    res.json(careerPath);
  } catch (err) {
    console.error('[CAREER PATH BY ID] Error:', err);
    res.status(500).json({ error: 'Failed to fetch career path' });
  }
};

exports.getUpcomingEvents = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Mock data - in real app, fetch from database
    const events = [
      { 
        id: 1,
        title: "Live Webinar: Cybersecurity Trends 2024", 
        date: "2024-08-10",
        time: "2:00 PM EST",
        type: "webinar",
        attendees: 156,
        host: "Industry Expert Panel"
      },
      { 
        id: 2,
        title: "CTF Competition", 
        date: "2024-08-15",
        time: "6:00 PM EST",
        type: "competition",
        attendees: 89,
        host: "Cyber Career Guide"
      },
      { 
        id: 3,
        title: "Career Q&A Session", 
        date: "2024-08-20",
        time: "1:00 PM EST",
        type: "qa",
        attendees: 234,
        host: "Professional Mentors"
      }
    ];
    
    res.json(events);
  } catch (err) {
    console.error('[UPCOMING EVENTS] Error:', err);
    res.status(500).json({ error: 'Failed to fetch upcoming events' });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId, progress, completed } = req.body;
    
    // Mock update - in real app, update database
    console.log(`Updating progress for user ${userId}, course ${courseId}: ${progress}%`);
    
    res.json({ 
      success: true, 
      message: 'Progress updated successfully',
      data: { courseId, progress, completed }
    });
  } catch (err) {
    console.error('[UPDATE PROGRESS] Error:', err);
    res.status(500).json({ error: 'Failed to update progress' });
  }
}; 