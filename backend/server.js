import express from "express"
import cors from "cors"
import bcrypt from "bcryptjs"
import { pool } from "./db.js"

const branchMap = {
  "100": "Civil",
  "200": "EEE",
  "300": "Mech",
  "400": "ECE",
  "525": "CSE",
}

const getBranchFromStudentId = (loginId) => {
  if (!loginId || loginId.length < 3) return null
  const code = parseInt(loginId.slice(-3), 10)
  if (code >= 100 && code <= 199) return "Civil"
  if (code >= 200 && code <= 299) return "EEE"
  if (code >= 300 && code <= 399) return "Mech"
  if (code >= 400 && code <= 499) return "ECE"
  if (code >= 500 && code <= 599) return "CSE"
  return null
}

const branchNameMap = Object.values(branchMap).reduce((map, name) => {
  map[name.toLowerCase()] = name
  return map
}, {})

const getBranchFromCode = (branchCode) => {
  if (!branchCode) return null
  const code = branchCode.toString().trim()
  return branchMap[code] || branchNameMap[code.toLowerCase()] || null
}

const getYearSemesterFromId = (loginId) => {
  if (!loginId) return { year: null, semester: null }
  const digits = loginId.replace(/\D/g, "")
  if (digits.length < 3) return { year: null, semester: null }

  const parseSemester = (yearValue, semCode) => {
    if (isNaN(yearValue) || isNaN(semCode) || semCode < 1 || semCode > 8) return null
    const year = Math.ceil(semCode / 2)
    const semester = semCode % 2 === 0 ? 2 : 1
    if (year !== yearValue && !(yearValue >= 1 && yearValue <= 4)) return null
    return { year, semester }
  }

  const tryPattern = (yearDigits, semDigits) => {
    if (digits.length < yearDigits + semDigits) return null
    const yearValue = parseInt(digits.slice(0, yearDigits), 10)
    const semCode = parseInt(digits.slice(yearDigits, yearDigits + semDigits), 10)
    return parseSemester(yearValue, semCode)
  }

  let result = tryPattern(2, 2)
  if (!result) {
    result = tryPattern(1, 1)
  }
  if (!result) {
    result = tryPattern(2, 1)
  }

  return result || { year: null, semester: null }
}

const ensureUsersTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      role ENUM('student','admin') NOT NULL,
      login_id VARCHAR(80) NOT NULL UNIQUE,
      full_name VARCHAR(120),
      mobile VARCHAR(20),
      dob DATE,
      password_hash VARCHAR(255) NOT NULL,
      admin_code VARCHAR(120),
      branch VARCHAR(40),
      year INT,
      semester INT,
      class_section VARCHAR(10),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
    console.log("Created users table")
  }
}

const ensureBranchColumn = async () => {
  try {
    const [columns] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'branch'",
      [process.env.DB_NAME]
    )
    if (!columns.length) {
      await pool.query("ALTER TABLE users ADD COLUMN branch VARCHAR(40) NULL")
      console.log("Added missing branch column to users table")
    }

    const [semesterCol] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'semester'",
      [process.env.DB_NAME]
    )
    if (!semesterCol.length) {
      await pool.query("ALTER TABLE users ADD COLUMN semester INT NULL")
      console.log("Added missing semester column to users table")
    }

    const [classSectionCol] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'class_section'",
      [process.env.DB_NAME]
    )
    if (!classSectionCol.length) {
      await pool.query("ALTER TABLE users ADD COLUMN class_section VARCHAR(10) NULL")
      console.log("Added missing class_section column to users table")
    }

    const [attendanceCol] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'attendance'",
      [process.env.DB_NAME]
    )
    if (!attendanceCol.length) {
      await pool.query("ALTER TABLE users ADD COLUMN attendance INT NULL")
      console.log("Added missing attendance column to users table")
    }

    const [marksCol] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'marks'",
      [process.env.DB_NAME]
    )
    if (!marksCol.length) {
      await pool.query("ALTER TABLE users ADD COLUMN marks TEXT NULL")
      console.log("Added missing marks column to users table")
    }

    const [yearCol] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'year'",
      [process.env.DB_NAME]
    )
    if (!yearCol.length) {
      await pool.query("ALTER TABLE users ADD COLUMN year INT NULL")
      console.log("Added missing year column to users table")
    }
  } catch (error) {
    console.error('Error in database setup:', error)
  }
}

const ensureDiscussionTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'discussion_posts'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE discussion_posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      login_id VARCHAR(80) NOT NULL,
      author_name VARCHAR(120) NOT NULL,
      role ENUM('student','admin') NOT NULL,
      title VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      subject VARCHAR(80),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
    console.log("Created discussion_posts table")
  }
}

const ensureDiscussionVotesTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'discussion_votes'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE discussion_votes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      post_id INT NOT NULL,
      user_login_id VARCHAR(80) NOT NULL,
      vote_type ENUM('upvote','downvote') NOT NULL DEFAULT 'upvote',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_user_post (post_id, user_login_id),
      FOREIGN KEY (post_id) REFERENCES discussion_posts(id) ON DELETE CASCADE
    )`)
    console.log("Created discussion_votes table")
  }
}

const ensureAcademicTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'academic_core'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE academic_core (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_login_id VARCHAR(80) NOT NULL,
      admin_login_id VARCHAR(80) NOT NULL,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      subject VARCHAR(80),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
    console.log("Created academic_core table")
  }
}

const ensureCareerTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'career_posts'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE career_posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      admin_login_id VARCHAR(80) NOT NULL,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      tags VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
    console.log("Created career_posts table")
  }
}

const ensureCampusTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'campus_activities'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE campus_activities (
      id INT AUTO_INCREMENT PRIMARY KEY,
      admin_login_id VARCHAR(80) NOT NULL,
      branch VARCHAR(40) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      event_date VARCHAR(80),
      venue VARCHAR(255),
      tags VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
    console.log("Created campus_activities table")
  }
}

const ensureAttendanceTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'student_attendance'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE student_attendance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_login_id VARCHAR(80) NOT NULL,
      subject VARCHAR(80) NOT NULL,
      classes_held INT DEFAULT 0,
      classes_attended INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_student_subject (student_login_id, subject),
      FOREIGN KEY (student_login_id) REFERENCES users(login_id) ON DELETE CASCADE
    )`)
    console.log("Created student_attendance table")
  }
}

const ensureMarksTable = async () => {
  const [tables] = await pool.query(
    "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'student_marks'",
    [process.env.DB_NAME]
  )
  if (!tables.length) {
    await pool.query(`CREATE TABLE student_marks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_login_id VARCHAR(80) NOT NULL,
      subject VARCHAR(80) NOT NULL,
      mid_marks DECIMAL(5,2) DEFAULT 0,
      semester_marks DECIMAL(5,2) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_student_marks (student_login_id, subject),
      FOREIGN KEY (student_login_id) REFERENCES users(login_id) ON DELETE CASCADE
    )`)
    console.log("Created student_marks table")
  }
}

const app = express()
app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
  console.log("Root endpoint called")
  res.send("Backend running")
})

app.post("/api/auth/signup", async (req, res) => {
  try {
    const role = req.body.role?.toString().trim()
    const loginId = req.body.loginId?.toString().trim()
    const fullName = req.body.fullName?.toString().trim()
    const mobile = req.body.mobile?.toString().trim()
    const dob = req.body.dob?.toString().trim()
    const password = req.body.password?.toString().trim()
    const adminCode = req.body.adminCode?.toString().trim()
    const branchCode = req.body.branchCode?.toString().trim()
    let branch = req.body.branch?.toString().trim()
    let year = req.body.year
    let semester = req.body.semester

    console.log("Signup request received:", { role, loginId })

    if (!role || !loginId || !password) {
      console.log("Missing required fields")
      return res.status(400).json({ message: "Required fields missing" })
    }

    let branchValue = null
    let parsedYear = null
    let parsedSemester = null
    if (role === "student") {
      if (!fullName || !mobile || !dob || !branch || !year || !semester) {
        return res.status(400).json({ message: "Full name, mobile, date of birth, branch, year, and semester are required for student signup" })
      }
      const numericYear = Number(year)
      const numericSemester = Number(semester)
      if (![1, 2, 3, 4].includes(numericYear) || ![1, 2].includes(numericSemester)) {
        return res.status(400).json({ message: "Year must be 1-4 and semester must be 1 or 2" })
      }
      branchValue = getBranchFromCode(branch)
      if (!branchValue) {
        return res.status(400).json({ message: "Branch must be one of Civil, EEE, Mech, ECE, CSE" })
      }
      const idBranch = getBranchFromStudentId(loginId)
      if (!idBranch) {
        return res.status(400).json({ message: "Student ID must contain a valid branch code in the last three digits" })
      }
      if (idBranch !== branchValue) {
        return res.status(400).json({ message: "Selected branch must match the branch encoded in the student ID" })
      }
      branch = branchValue
      year = numericYear
      semester = numericSemester
    } else if (role === "admin") {
      if (!adminCode) {
        return res.status(400).json({ message: "Admin unique code is required" })
      }
      if (!dob) {
        return res.status(400).json({ message: "Admin date of birth is required" })
      }
      branch = getBranchFromCode(branchCode)
      if (!branch) {
        return res.status(400).json({ message: "Admin branch must be one of Civil, EEE, Mech, ECE, CSE" })
      }
    }

    const [existing] = await pool.query("SELECT id FROM users WHERE login_id = ?", [loginId])
    if (existing.length) {
      return res.status(409).json({ message: "Login ID already exists" })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    await pool.query(
      `INSERT INTO users (role, login_id, full_name, mobile, dob, password_hash, admin_code, branch, year, semester)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [role, loginId, fullName || null, mobile || null, dob || null, passwordHash, adminCode || null, branch || null, year || null, semester || null]
    )

    res.status(201).json({ message: "Signup successful" })
  } catch (error) {
    console.error("Signup error:", error.message)
    console.error("Stack:", error.stack)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/auth/signin", async (req, res) => {
  try {
    const role = req.body.role?.toString().trim()
    const loginId = req.body.loginId?.toString().trim()
    const password = req.body.password?.toString().trim()

    if (!role || !loginId || !password) {
      return res.status(400).json({ message: "Required fields missing" })
    }

    console.log("Signin request received:", { role, loginId })

    const [rows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = ?", [loginId, role])
    if (!rows.length) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const user = rows[0]
    const matched = await bcrypt.compare(password, user.password_hash)
    if (!matched) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    if (role === "student") {
      const expectedBranch = getBranchFromStudentId(loginId)
      if (user.branch && expectedBranch && user.branch !== expectedBranch) {
        return res.status(401).json({ message: "Student ID branch mismatch" })
      }
    }

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        role: user.role,
        loginId: user.login_id,
        fullName: user.full_name,
        mobile: user.mobile,
        branch: user.branch || getBranchFromStudentId(loginId),
        year: user.year,
        semester: user.semester,
      },
    })
  } catch (error) {
    console.error("Signin error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/admin/create-student", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, studentLoginId, fullName, mobile, dob, year, semester, classSection } = req.body

    if (!adminLoginId || !adminPassword || !studentLoginId || !fullName || !mobile || !dob || !year || !semester) {
      return res.status(400).json({ message: "Required fields missing" })
    }
    const numericYear = Number(year)
    const numericSemester = Number(semester)
    if (![1, 2, 3, 4].includes(numericYear) || ![1, 2].includes(numericSemester)) {
      return res.status(400).json({ message: "Year must be 1-4 and semester must be 1 or 2" })
    }
    const expected = getYearSemesterFromId(studentLoginId)
    if (!expected.year || !expected.semester) {
      return res.status(400).json({ message: "Student ID must contain valid year and semester information" })
    }
    if (expected.year !== numericYear || expected.semester !== numericSemester) {
      return res.status(400).json({ message: "Student year and semester must match the student ID" })
    }

    const [adminRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminRows.length) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    const adminUser = adminRows[0]
    const adminMatched = await bcrypt.compare(adminPassword, adminUser.password_hash)
    if (!adminMatched) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    const branch = getBranchFromStudentId(studentLoginId)
    if (!branch) {
      return res.status(400).json({ message: "Student ID must end with 100, 200, 300, 400, or 525" })
    }

    if (adminUser.branch !== branch) {
      return res.status(403).json({ message: "Admin can only create students for their own branch" })
    }

    const [existing] = await pool.query("SELECT id FROM users WHERE login_id = ?", [studentLoginId])
    if (existing.length) {
      return res.status(409).json({ message: "Student login ID already exists" })
    }

    const passwordHash = await bcrypt.hash(dob, 10)
    await pool.query(
      `INSERT INTO users (role, login_id, full_name, mobile, dob, password_hash, admin_code, branch, year, semester, class_section)
       VALUES ('student', ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
      [studentLoginId, fullName, mobile, dob, passwordHash, branch, year, semester, classSection || null]
    )

    res.status(201).json({ message: "Student created successfully" })
  } catch (error) {
    console.error("Create student error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/admin/update-student", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, studentLoginId, fullName, mobile, dob, year, semester, classSection, attendance, marks } = req.body

    if (!adminLoginId || !adminPassword || !studentLoginId) {
      return res.status(400).json({ message: "Required fields missing" })
    }

    const [adminRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminRows.length) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    const adminUser = adminRows[0]
    const adminMatched = await bcrypt.compare(adminPassword, adminUser.password_hash)
    if (!adminMatched) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    const [studentRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'student'", [studentLoginId])
    if (!studentRows.length) {
      return res.status(404).json({ message: "Student not found" })
    }

    const student = studentRows[0]
    const branch = getBranchFromStudentId(studentLoginId)
    if (adminUser.branch !== branch) {
      return res.status(403).json({ message: "Admin can only update students for their own branch" })
    }

    await pool.query(
      `UPDATE users SET full_name = ?, mobile = ?, dob = ?, year = ?, semester = ?, class_section = ?, attendance = ?, marks = ? WHERE id = ?`,
      [fullName || student.full_name, mobile || student.mobile, dob || student.dob, year || student.year, semester || student.semester, classSection || student.class_section, attendance || student.attendance, marks || student.marks, student.id]
    )

    res.status(200).json({ message: "Student updated successfully" })
  } catch (error) {
    console.error("Update student error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/discussion", async (req, res) => {
  try {
    const currentLoginId = req.query.loginId || null
    const [posts] = await pool.query(`
      SELECT
        dp.*,
        COUNT(CASE WHEN dv.vote_type = 'upvote' THEN 1 END) as upvotes,
        CASE WHEN EXISTS(
          SELECT 1 FROM discussion_votes 
          WHERE post_id = dp.id AND user_login_id = ? AND vote_type = 'upvote'
        ) THEN true ELSE false END as userHasVoted
      FROM discussion_posts dp
      LEFT JOIN discussion_votes dv ON dp.id = dv.post_id
      GROUP BY dp.id
      ORDER BY dp.created_at DESC
    `, [currentLoginId])
    res.json({ discussions: posts })
  } catch (error) {
    console.error("Discussion fetch error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/discussion", async (req, res) => {
  try {
    const { loginId, role, fullName, title, body, subject } = req.body
    if (!loginId || !role || !fullName || !title || !body) {
      return res.status(400).json({ message: "Required fields missing" })
    }

    // Validate user exists
    const [userRows] = await pool.query("SELECT id FROM users WHERE login_id = ?", [loginId])
    if (!userRows.length) {
      return res.status(401).json({ message: "User not found" })
    }

    const [result] = await pool.query(
      `INSERT INTO discussion_posts (login_id, role, author_name, title, body, subject) VALUES (?, ?, ?, ?, ?, ?)`,
      [loginId, role, fullName, title, body, subject || null]
    )

    res.status(201).json({
      message: "Discussion posted",
      postId: result.insertId
    })
  } catch (error) {
    console.error("Discussion post error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/discussion/:postId/vote", async (req, res) => {
  try {
    const { postId } = req.params
    const { loginId, voteType } = req.body // 'upvote' or 'downvote'

    if (!loginId || !voteType) {
      return res.status(400).json({ message: "Login ID and vote type required" })
    }

    // Check if user already voted
    const [existingVote] = await pool.query(
      "SELECT id, vote_type FROM discussion_votes WHERE post_id = ? AND user_login_id = ?",
      [postId, loginId]
    )

    if (existingVote.length > 0) {
      if (existingVote[0].vote_type === voteType) {
        // Remove vote if same type
        await pool.query("DELETE FROM discussion_votes WHERE id = ?", [existingVote[0].id])
      } else {
        // Change vote type
        await pool.query("UPDATE discussion_votes SET vote_type = ? WHERE id = ?", [voteType, existingVote[0].id])
      }
    } else {
      // Add new vote
      await pool.query(
        "INSERT INTO discussion_votes (post_id, user_login_id, vote_type) VALUES (?, ?, ?)",
        [postId, loginId, voteType]
      )
    }

    // Get updated vote count
    const [voteCount] = await pool.query(
      "SELECT COUNT(*) as upvotes FROM discussion_votes WHERE post_id = ? AND vote_type = 'upvote'",
      [postId]
    )

    res.json({ upvotes: voteCount[0].upvotes })
  } catch (error) {
    console.error("Discussion vote error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/academic", async (req, res) => {
  try {
    const { adminLoginId, loginId } = req.query
    if (adminLoginId) {
      const [adminRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
      if (!adminRows.length) {
        return res.status(401).json({ message: "Admin authentication failed" })
      }
      const adminUser = adminRows[0]
      const [entries] = await pool.query(
        `SELECT ac.* FROM academic_core ac
         JOIN users u ON ac.student_login_id = u.login_id
         WHERE u.branch = ?
         ORDER BY ac.created_at DESC`,
        [adminUser.branch]
      )
      return res.json({ entries })
    }

    if (!loginId) {
      return res.status(400).json({ message: "Student login ID required" })
    }
    const [entries] = await pool.query("SELECT * FROM academic_core WHERE student_login_id = ? ORDER BY created_at DESC", [loginId])
    res.json({ entries })
  } catch (error) {
    console.error("Academic fetch error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/academic", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, studentLoginId, title, content, subject } = req.body
    if (!adminLoginId || !adminPassword || !studentLoginId || !title || !content) {
      return res.status(400).json({ message: "Required fields missing" })
    }
    const [adminRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminRows.length) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }
    const adminUser = adminRows[0]
    const adminMatched = await bcrypt.compare(adminPassword, adminUser.password_hash)
    if (!adminMatched) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }
    const [studentRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'student'", [studentLoginId])
    if (!studentRows.length) {
      return res.status(404).json({ message: "Student not found" })
    }
    const student = studentRows[0]
    if (adminUser.branch !== student.branch) {
      return res.status(403).json({ message: "Admin can only add academic core entries for students in the same branch" })
    }
    await pool.query(
      `INSERT INTO academic_core (student_login_id, admin_login_id, title, content, subject) VALUES (?, ?, ?, ?, ?)`,
      [studentLoginId, adminLoginId, title, content, subject || null]
    )
    res.status(201).json({ message: "Academic core entry saved" })
  } catch (error) {
    console.error("Academic post error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/career", async (req, res) => {
  try {
    const [posts] = await pool.query("SELECT * FROM career_posts ORDER BY created_at DESC")
    res.json({ posts })
  } catch (error) {
    console.error("Career fetch error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.post("/api/career", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, title, content, tags } = req.body
    if (!adminLoginId || !adminPassword || !title || !content) {
      return res.status(400).json({ message: "Required fields missing" })
    }
    const [adminRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminRows.length) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }
    const adminUser = adminRows[0]
    const adminMatched = await bcrypt.compare(adminPassword, adminUser.password_hash)
    if (!adminMatched) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }
    await pool.query(
      `INSERT INTO career_posts (admin_login_id, title, content, tags) VALUES (?, ?, ?, ?)`,
      [adminLoginId, title, content, tags || null]
    )
    res.status(201).json({ message: "Career post created" })
  } catch (error) {
    console.error("Career post error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/admin/students", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, year, semester } = req.query

    if (!adminLoginId || !adminPassword) {
      return res.status(400).json({ message: "Admin credentials required" })
    }

    const [adminRows] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminRows.length) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    const adminUser = adminRows[0]
    const adminMatched = await bcrypt.compare(adminPassword, adminUser.password_hash)
    if (!adminMatched) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    let query = "SELECT id, login_id, full_name, mobile, dob, branch, year, semester, class_section, attendance, marks FROM users WHERE role = 'student' AND branch = ?"
    let params = [adminUser.branch]

    if (year) {
      query += " AND year = ?"
      params.push(year)
    }
    if (semester) {
      query += " AND semester = ?"
      params.push(semester)
    }

    const [students] = await pool.query(query, params)

    res.json({ students })
  } catch (error) {
    console.error("Get students error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Attendance Management
app.post("/api/admin/attendance", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, studentLoginId, subject, classesHeld, classesAttended } = req.body

    if (!adminLoginId || !adminPassword) {
      return res.status(400).json({ message: "Admin credentials required" })
    }

    const [adminUser] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminUser.length || adminUser[0].password !== adminPassword) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    // Verify student exists and is in same branch
    const [studentUser] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'student'", [studentLoginId])
    if (!studentUser.length) {
      return res.status(404).json({ message: "Student not found" })
    }

    // Check branch match - only admins can manage students from their own branch
    if (adminUser[0].branch !== studentUser[0].branch) {
      return res.status(403).json({ message: "Admin can only manage attendance for students in their own branch" })
    }

    await pool.query(
      `INSERT INTO student_attendance (student_login_id, subject, classes_held, classes_attended) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE classes_held = ?, classes_attended = ?, updated_at = CURRENT_TIMESTAMP`,
      [studentLoginId, subject, classesHeld, classesAttended, classesHeld, classesAttended]
    )

    res.status(201).json({ message: "Attendance updated" })
  } catch (error) {
    console.error("Attendance error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/student/attendance", async (req, res) => {
  try {
    const { studentLoginId } = req.query

    if (!studentLoginId) {
      return res.status(400).json({ message: "Student login ID required" })
    }

    const [attendance] = await pool.query(
      "SELECT subject, classes_held, classes_attended, ROUND((classes_attended/classes_held)*100, 2) as percentage FROM student_attendance WHERE student_login_id = ?",
      [studentLoginId]
    )

    res.json({ attendance })
  } catch (error) {
    console.error("Get attendance error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Marks Management
app.post("/api/admin/marks", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, studentLoginId, subject, midMarks, semesterMarks } = req.body

    if (!adminLoginId || !adminPassword) {
      return res.status(400).json({ message: "Admin credentials required" })
    }

    const [adminUser] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminUser.length || adminUser[0].password !== adminPassword) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    // Verify student exists and is in same branch
    const [studentUser] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'student'", [studentLoginId])
    if (!studentUser.length) {
      return res.status(404).json({ message: "Student not found" })
    }

    // Check branch match - only admins can manage students from their own branch
    if (adminUser[0].branch !== studentUser[0].branch) {
      return res.status(403).json({ message: "Admin can only manage marks for students in their own branch" })
    }

    await pool.query(
      `INSERT INTO student_marks (student_login_id, subject, mid_marks, semester_marks) 
       VALUES (?, ?, ?, ?) 
       ON DUPLICATE KEY UPDATE mid_marks = ?, semester_marks = ?, updated_at = CURRENT_TIMESTAMP`,
      [studentLoginId, subject, midMarks, semesterMarks, midMarks, semesterMarks]
    )

    res.status(201).json({ message: "Marks updated" })
  } catch (error) {
    console.error("Marks error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/student/marks", async (req, res) => {
  try {
    const { studentLoginId } = req.query

    if (!studentLoginId) {
      return res.status(400).json({ message: "Student login ID required" })
    }

    const [marks] = await pool.query(
      `SELECT subject, mid_marks, semester_marks, 
              ROUND(((mid_marks * 0.3) + (semester_marks * 0.7)), 2) as total_marks 
       FROM student_marks WHERE student_login_id = ?`,
      [studentLoginId]
    )

    // Calculate GPA (assuming SGPA = Average of all total marks / 10)
    const totalGPA = marks.length > 0 
      ? marks.reduce((sum, m) => sum + m.total_marks, 0) / marks.length / 10
      : 0

    res.json({ 
      marks, 
      sgpa: Math.min(parseFloat(totalGPA.toFixed(2)), 10),
      cgpa: Math.min(parseFloat(totalGPA.toFixed(2)), 10)
    })
  } catch (error) {
    console.error("Get marks error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

app.get("/api/admin/student-performance", async (req, res) => {
  try {
    const { adminLoginId, adminPassword, studentLoginId } = req.query

    if (!adminLoginId || !adminPassword) {
      return res.status(400).json({ message: "Admin credentials required" })
    }

    const [adminUser] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'admin'", [adminLoginId])
    if (!adminUser.length || adminUser[0].password !== adminPassword) {
      return res.status(401).json({ message: "Admin authentication failed" })
    }

    // Verify student exists and is in same branch
    const [studentUser] = await pool.query("SELECT * FROM users WHERE login_id = ? AND role = 'student'", [studentLoginId])
    if (!studentUser.length) {
      return res.status(404).json({ message: "Student not found" })
    }

    // Check branch match - only admins can view students from their own branch
    if (adminUser[0].branch !== studentUser[0].branch) {
      return res.status(403).json({ message: "Admin can only view performance for students in their own branch" })
    }

    // Get attendance
    const [attendance] = await pool.query(
      "SELECT subject, classes_held, classes_attended, ROUND((classes_attended/classes_held)*100, 2) as percentage FROM student_attendance WHERE student_login_id = ?",
      [studentLoginId]
    )

    // Get marks
    const [marks] = await pool.query(
      `SELECT subject, mid_marks, semester_marks, 
              ROUND(((mid_marks * 0.3) + (semester_marks * 0.7)), 2) as total_marks 
       FROM student_marks WHERE student_login_id = ?`,
      [studentLoginId]
    )

    // Calculate GPA
    const totalGPA = marks.length > 0 
      ? marks.reduce((sum, m) => sum + m.total_marks, 0) / marks.length / 10
      : 0

    res.json({ 
      attendance,
      marks,
      sgpa: Math.min(parseFloat(totalGPA.toFixed(2)), 10),
      cgpa: Math.min(parseFloat(totalGPA.toFixed(2)), 10)
    })
  } catch (error) {
    console.error("Student performance error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

const port = process.env.PORT || 4000
app.listen(port, async () => {
  try {
    await ensureUsersTable()
    await ensureBranchColumn()
    await ensureDiscussionTable()
    await ensureDiscussionVotesTable()
    await ensureAcademicTable()
    await ensureCareerTable()
    await ensureCampusTable()
    await ensureAttendanceTable()
    await ensureMarksTable()
  } catch (err) {
    console.error('Database setup error:', err)
  }
  console.log(`Backend running on http://localhost:${port}`)
})