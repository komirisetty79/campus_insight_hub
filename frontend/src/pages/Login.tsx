import { FormEvent, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"

type AuthMode = "signin" | "signup"
type UserType = "student" | "admin"

interface LoginProps {
  onLogin: (user: {
    id: number;
    role: "student" | "admin";
    loginId: string;
    fullName?: string;
    mobile?: string;
    branch?: string;
  }) => void
}

const branchMap: Record<string, string> = {
  "100": "Civil",
  "200": "EEE",
  "300": "Mech",
  "400": "ECE",
  "525": "CSE",
}

const getBranchFromStudentId = (loginId: string) => {
  if (!loginId || loginId.length < 3) return ""
  const code = parseInt(loginId.slice(-3), 10)
  if (code >= 100 && code <= 199) return "Civil"
  if (code >= 200 && code <= 299) return "EEE"
  if (code >= 300 && code <= 399) return "Mech"
  if (code >= 400 && code <= 499) return "ECE"
  if (code >= 500 && code <= 599) return "CSE"
  return ""
}

const getYearSemesterFromId = (loginId: string) => {
  if (!loginId) return { year: null, semester: null }
  const digits = loginId.replace(/\D/g, "")
  if (digits.length < 3) return { year: null, semester: null }

  const parseSemester = (yearValue: number, semCode: number) => {
    if (isNaN(yearValue) || isNaN(semCode) || semCode < 1 || semCode > 8) return null
    const year = Math.ceil(semCode / 2)
    const semester = semCode % 2 === 0 ? 2 : 1
    if (year !== yearValue && !(yearValue >= 1 && yearValue <= 4)) return null
    return { year, semester }
  }

  const tryPattern = (yearDigits: number, semDigits: number) => {
    if (digits.length < yearDigits + semDigits) return null
    const yearValue = parseInt(digits.slice(0, yearDigits), 10)
    const semCode = parseInt(digits.slice(yearDigits, yearDigits + semDigits), 10)
    const result = parseSemester(yearValue, semCode)
    if (!result) return null
    return result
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

export default function Login({ onLogin }: LoginProps) {
  const navigate = useNavigate()
  const [authMode, setAuthMode] = useState<AuthMode>("signin")
  const [userType, setUserType] = useState<UserType>("student")
  const [loginId, setLoginId] = useState("")
  const [fullName, setFullName] = useState("")
  const [mobile, setMobile] = useState("")
  const [dob, setDob] = useState("")
  const [adminCode, setAdminCode] = useState("")
  const [adminBranchCode, setAdminBranchCode] = useState("Civil")
  const [branchHint, setBranchHint] = useState("")
  const [studentBranch, setStudentBranch] = useState("")
  const [studentYear, setStudentYear] = useState("")
  const [studentSemester, setStudentSemester] = useState("")

  useEffect(() => {
    if (userType === "student") {
      const branch = getBranchFromStudentId(loginId)
      let hint = ""
      if (branch) hint = `Branch: ${branch}`
      setBranchHint(hint)

      if (authMode === "signup") {
        if (branch && !studentBranch) {
          setStudentBranch(branch)
        }
      }
    } else {
      setBranchHint("")
    }
  }, [loginId, userType, authMode, studentYear, studentSemester])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (authMode === "signin" && userType === "student" && dob.trim() === "") {
      alert("Please enter your date of birth to sign in.")
      return
    }

    if (authMode === "signup" && userType === "student" && (!fullName.trim() || mobile.trim() === "" || dob.trim() === "" || !studentBranch || !studentYear || !studentSemester)) {
      alert("Full name, mobile number, date of birth, branch, year, and semester are required for student signup")
      return
    }

    if (authMode === "signup" && userType === "admin" && adminCode.trim() === "") {
      alert("Admin unique code is required")
      return
    }

    if (authMode === "signup" && userType === "admin" && dob.trim() === "") {
      alert("Admin date of birth is required")
      return
    }

    if (userType === "student" && loginId.length >= 4 && !getBranchFromStudentId(loginId)) {
      alert("Student ID must end with digits in 100-199 (Civil), 200-299 (EEE), 300-399 (Mech), 400-499 (ECE), 500-599 (CSE).")
      return
    }

    if (userType === "student" && loginId.length >= 4) {
      const idBranch = getBranchFromStudentId(loginId)
      if (studentBranch && idBranch && studentBranch !== idBranch) {
        alert("Selected branch must match the branch encoded in the student ID.")
        return
      }
    }

    const trimmedLoginId = loginId.trim()
    const trimmedDob = dob.trim()

    const payload: any = {
      role: userType,
      loginId: trimmedLoginId,
      dob: trimmedDob,
      password: trimmedDob,
    }

    if (authMode === "signup") {
      payload.fullName = fullName.trim()
      payload.mobile = mobile.trim()
      if (userType === "admin") {
        payload.adminCode = adminCode.trim()
        payload.branchCode = adminBranchCode
      } else if (userType === "student") {
        payload.branch = studentBranch
        payload.year = parseInt(studentYear)
        payload.semester = parseInt(studentSemester)
      }
    }

    const url = authMode === "signup" ? "/api/auth/signup" : "/api/auth/signin"

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || "Authentication failed")
        return
      }

      if (authMode === "signin") {
        localStorage.setItem("user", JSON.stringify(data.user))
        onLogin(data.user)
      } else if (authMode === "signup" && userType === "admin") {
        alert("Admin account created successfully. Please sign in.")
        setAuthMode("signin")
        return
      }

      navigate(userType === "admin" ? "/admin" : "/dashboard")
    } catch (error) {
      console.error(error)
      alert("Unable to connect to the server.")
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.2),_transparent_25%)]" />
      <div className="relative min-h-screen flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl">
          <div className="bg-gradient-to-b from-sky-700 via-sky-600 to-slate-800 px-8 py-10 text-center">
            <h1 className="text-3xl font-semibold text-white">Campus Insight Hub</h1>
            <p className="mt-2 text-sm text-slate-200">
              Student Information & Community System
            </p>
          </div>

          <div className="space-y-4 px-8 py-8">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={userType === "student" ? "default" : "outline"}
                onClick={() => setUserType("student")}
                type="button"
              >
                Student
              </Button>
              <Button
                variant={userType === "admin" ? "default" : "outline"}
                onClick={() => setUserType("admin")}
                type="button"
              >
                Admin
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={authMode === "signin" ? "default" : "outline"}
                onClick={() => setAuthMode("signin")}
                type="button"
              >
                Sign In
              </Button>
              <Button
                variant={authMode === "signup" ? "default" : "outline"}
                onClick={() => setAuthMode("signup")}
                type="button"
              >
                Sign Up
              </Button>
            </div>

            <div className="rounded-2xl border border-slate-700 bg-slate-950/90 p-5">
              <h2 className="text-lg font-semibold">
                {authMode === "signin"
                  ? "Student Login"
                  : `${userType === "student" ? "Student" : "Admin"} Sign Up`}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {authMode === "signin"
                  ? userType === "student"
                    ? "Enter your register number and DOB as password."
                    : "Enter your admin login ID and DOB as password."
                  : userType === "admin"
                  ? "Fill in the admin details. Admin DOB is required and becomes your password."
                  : "Fill in the details to create your account."}
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {authMode === "signup" && (
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="loginId">
                    {userType === "student" ? "Register Number" : "Login ID"}
                  </Label>
                  <Input
                    id="loginId"
                    value={loginId}
                    onChange={(event) => setLoginId(event.target.value)}
                    placeholder={userType === "student" ? "e.g. 24031A0525" : "Enter admin ID"}
                    required
                  />
                  {userType === "student" && loginId && (
                    <p className="text-xs text-slate-400 mt-1">
                      Student ID must contain year, semester and branch. The last 3 digits determine the branch: 100-199 (Civil), 200-299 (EEE), 300-399 (Mech), 400-499 (ECE), 500-599 (CSE).
                    </p>
                  )}
                  {userType === "student" && branchHint && (
                    <p className="text-xs text-slate-400 mt-1">{branchHint}</p>
                  )}
                </div>

                {authMode === "signup" && userType === "student" && (
                  <>
                    <div>
                      <Label htmlFor="mobile">Mobile</Label>
                      <Input
                        id="mobile"
                        type="tel"
                        value={mobile}
                        onChange={(event) => setMobile(event.target.value)}
                        placeholder="1234567890"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="studentBranch">Branch</Label>
                      <select
                        id="studentBranch"
                        value={studentBranch}
                        onChange={(event) => setStudentBranch(event.target.value)}
                        className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-slate-100"
                        required
                      >
                        <option value="">Select Branch</option>
                        <option value="Civil">Civil</option>
                        <option value="EEE">EEE</option>
                        <option value="Mech">Mech</option>
                        <option value="ECE">ECE</option>
                        <option value="CSE">CSE</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="studentYear">Year</Label>
                      <select
                        id="studentYear"
                        value={studentYear}
                        onChange={(event) => setStudentYear(event.target.value)}
                        className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-slate-100"
                        required
                      >
                        <option value="">Select Year</option>
                        <option value="1">1st Year</option>
                        <option value="2">2nd Year</option>
                        <option value="3">3rd Year</option>
                        <option value="4">4th Year</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="studentSemester">Semester</Label>
                      <select
                        id="studentSemester"
                        value={studentSemester}
                        onChange={(event) => setStudentSemester(event.target.value)}
                        className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-slate-100"
                        required
                      >
                        <option value="">Select Semester</option>
                        <option value="1">1st Semester</option>
                        <option value="2">2nd Semester</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Input
                        id="dob"
                        type="date"
                        value={dob}
                        onChange={(event) => setDob(event.target.value)}
                        required
                      />
                    </div>
                  </>
                )}

                {authMode === "signin" && userType === "student" && (
                  <div>
                    <Label htmlFor="password">Date of Birth</Label>
                    <Input
                      id="password"
                      type="date"
                      value={dob}
                      onChange={(event) => setDob(event.target.value)}
                      placeholder="DD/MM/YYYY"
                      required
                    />
                  </div>
                )}

                {authMode === "signin" && userType === "admin" && (
                  <div>
                    <Label htmlFor="adminDob">Date of Birth</Label>
                    <Input
                      id="adminDob"
                      type="date"
                      value={dob}
                      onChange={(event) => setDob(event.target.value)}
                      placeholder="DD/MM/YYYY"
                      required
                    />
                  </div>
                )}

                {authMode === "signup" && userType === "admin" && (
                  <>
                    <div>
                      <Label htmlFor="adminCode">Admin Unique Code</Label>
                      <Input
                        id="adminCode"
                        value={adminCode}
                        onChange={(event) => setAdminCode(event.target.value)}
                        placeholder="Enter unique admin code"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="adminBranch">Admin Branch</Label>
                      <select
                        id="adminBranch"
                        value={adminBranchCode}
                        onChange={(event) => setAdminBranchCode(event.target.value)}
                        className="mt-2 block w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-slate-100"
                      >
                        <option value="Civil">Civil</option>
                        <option value="EEE">EEE</option>
                        <option value="Mech">Mech</option>
                        <option value="ECE">ECE</option>
                        <option value="CSE">CSE</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor="dob">Date of Birth</Label>
                      <Input
                        id="dob"
                        type="date"
                        value={dob}
                        onChange={(event) => setDob(event.target.value)}
                        required
                      />
                      <p className="text-xs text-slate-400 mt-1">Admin DOB is required and also used as your login password.</p>
                    </div>
                  </>
                )}

                <Button type="submit" className="w-full">
                  {authMode === "signin" ? "Login to Portal" : "Create Account"}
                </Button>
              </form>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}