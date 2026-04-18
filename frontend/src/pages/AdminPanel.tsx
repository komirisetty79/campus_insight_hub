import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AttendanceManagement from "@/components/AttendanceManagement";
import MarksManagement from "@/components/MarksManagement";

interface AdminPanelProps {
  adminUser: {
    loginId: string;
    branch?: string;
    fullName?: string;
  } | null;
}

interface Student {
  id: number;
  login_id: string;
  full_name: string;
  mobile: string;
  dob: string;
  branch: string;
  year: number;
  semester: number;
  class_section: string;
}

const branchMap: Record<string, string> = {
  "100": "Civil",
  "200": "EEE",
  "300": "Mech",
  "400": "ECE",
  "525": "CSE",
};

const AdminPanel = ({ adminUser }: AdminPanelProps) => {
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>("");
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [dob, setDob] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");
  const [classSection, setClassSection] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (selectedYear && selectedSemester && adminUser) {
      fetchStudents();
    }
  }, [selectedYear, selectedSemester, adminUser]);

  const fetchStudents = async () => {
    if (!adminUser) return;
    try {
      const params = new URLSearchParams({
        adminLoginId: adminUser.loginId,
        adminPassword: adminPassword || "", // Use current password if set
        year: selectedYear,
        semester: selectedSemester,
      });
      const response = await fetch(`/api/admin/students?${params}`);
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Failed to fetch students");
        return;
      }
      setStudents(data.students);
      setSelectedStudent(null);
      setFullName("");
      setMobile("");
      setDob("");
      setYear("");
      setSemester("");
      setClassSection("");
    } catch (error) {
      console.error(error);
      setMessage("Error fetching students");
    }
  };

  const handleStudentSelect = (student: Student) => {
    setSelectedStudent(student);
    setFullName(student.full_name || "");
    setMobile(student.mobile || "");
    setDob(student.dob || "");
    setYear(student.year?.toString() || "");
    setSemester(student.semester?.toString() || "");
    setClassSection(student.class_section || "");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminUser || !selectedStudent || !adminPassword) {
      setMessage("Please select a student and enter admin password.");
      return;
    }

    try {
      const response = await fetch("/api/admin/update-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminLoginId: adminUser.loginId,
          adminPassword,
          studentLoginId: selectedStudent.login_id,
          fullName,
          mobile,
          dob,
          year: year ? parseInt(year) : undefined,
          semester: semester ? parseInt(semester) : undefined,
          classSection,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Unable to update student.");
        return;
      }

      setMessage("Student updated successfully.");
      // Refresh the list
      fetchStudents();
    } catch (error) {
      console.error(error);
      setMessage("Server error while updating student.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Admin Dashboard</h1>
      <p className="text-sm text-muted-foreground mb-4">
        Manage students, attendance, and marks for branch {adminUser?.branch}
      </p>

      <Tabs defaultValue="students" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="marks">Marks</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Select Group</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="year">Year</Label>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Year 1</SelectItem>
                      <SelectItem value="2">Year 2</SelectItem>
                      <SelectItem value="3">Year 3</SelectItem>
                      <SelectItem value="4">Year 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="semester">Semester</Label>
                  <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select semester" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Semester 1</SelectItem>
                      <SelectItem value="2">Semester 2</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="adminPassword">Your Admin Password</Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    value={adminPassword}
                    onChange={(event) => setAdminPassword(event.target.value)}
                    placeholder="Enter your admin password"
                    required
                  />
                </div>

                <Button onClick={fetchStudents} disabled={!selectedYear || !selectedSemester || !adminPassword}>
                  Load Students
                </Button>
              </div>

              {students.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-md font-semibold mb-2">Students in Year {selectedYear}, Semester {selectedSemester}</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className={`p-3 border rounded cursor-pointer ${
                          selectedStudent?.id === student.id ? "border-blue-500 bg-blue-50" : "border-gray-200"
                        }`}
                        onClick={() => handleStudentSelect(student)}
                      >
                        <p className="font-medium">{student.full_name || "No name"}</p>
                        <p className="text-sm text-gray-600">{student.login_id}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {selectedStudent && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Update Student Details</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label>Student ID</Label>
                    <p className="text-sm">{selectedStudent.login_id}</p>
                  </div>

                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Enter full name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="mobile">Mobile Number</Label>
                    <Input
                      id="mobile"
                      type="tel"
                      value={mobile}
                      onChange={(event) => setMobile(event.target.value)}
                      placeholder="1234567890"
                    />
                  </div>

                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={dob}
                      onChange={(event) => setDob(event.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="year">Year</Label>
                    <select
                      id="year"
                      value={year}
                      onChange={(event) => setYear(event.target.value)}
                      className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                    >
                      <option value="">Select Year</option>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="semester">Semester</Label>
                    <select
                      id="semester"
                      value={semester}
                      onChange={(event) => setSemester(event.target.value)}
                      className="mt-2 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                    >
                      <option value="">Select Semester</option>
                      <option value="1">1st Semester</option>
                      <option value="2">2nd Semester</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="classSection">Class Section</Label>
                    <Input
                      id="classSection"
                      value={classSection}
                      onChange={(event) => setClassSection(event.target.value)}
                      placeholder="e.g. A, B, C"
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    Update Student
                  </Button>
                </form>
              </Card>
            )}
          </div>

          {message && <p className="text-sm text-foreground mt-4">{message}</p>}
        </TabsContent>

        <TabsContent value="attendance" className="mt-6">
          <AttendanceManagement adminUser={adminUser} />
        </TabsContent>

        <TabsContent value="marks" className="mt-6">
          <MarksManagement adminUser={adminUser} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;
