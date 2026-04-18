import { FormEvent, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AdminUser {
  loginId: string;
  branch?: string;
  fullName?: string;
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

const subjects = [
  "Data Structures",
  "Algorithms",
  "Database Management",
  "Web Development",
  "Operating Systems",
  "Compiler Design",
  "Computer Networks",
  "Artificial Intelligence",
];

const MarksManagement = ({ adminUser }: { adminUser: AdminUser | null }) => {
  const queryClient = useQueryClient();
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [adminPassword, setAdminPassword] = useState("");
  const [subject, setSubject] = useState("");
  const [midMarks, setMidMarks] = useState("");
  const [semesterMarks, setSemesterMarks] = useState("");

  // Query for fetching students
  const { data: studentsData, isLoading: studentsLoading, refetch: refetchStudents } = useQuery({
    queryKey: ["adminStudents", adminUser?.loginId, selectedYear, selectedSemester, adminPassword],
    queryFn: async (): Promise<Student[]> => {
      if (!selectedYear || !selectedSemester || !adminPassword || !adminUser?.loginId) {
        return [];
      }

      const response = await fetch(
        `/api/admin/students?adminLoginId=${adminUser.loginId}&adminPassword=${adminPassword}&year=${selectedYear}&semester=${selectedSemester}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }

      const data = await response.json();
      return data.students || [];
    },
    enabled: !!(selectedYear && selectedSemester && adminPassword && adminUser?.loginId),
    refetchInterval: 60000, // Auto-refresh every minute
  });

  // Mutation for updating marks
  const updateMarksMutation = useMutation({
    mutationFn: async (marksData: {
      adminLoginId: string;
      adminPassword: string;
      studentLoginId: string;
      subject: string;
      midMarks: number;
      semesterMarks: number;
    }) => {
      const response = await fetch("/api/admin/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(marksData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update marks");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch student academic data
      queryClient.invalidateQueries({ queryKey: ["academicData"] });
      alert("Marks updated successfully!");
      // Reset form
      setSubject("");
      setMidMarks("");
      setSemesterMarks("");
    },
    onError: (error) => {
      alert(`Error: ${error instanceof Error ? error.message : "Failed to update marks"}`);
    },
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!selectedStudent || !subject || !midMarks || !semesterMarks || !adminPassword) {
      alert("Please fill all fields");
      return;
    }

    const midMarksNum = parseFloat(midMarks);
    const semesterMarksNum = parseFloat(semesterMarks);

    if (midMarksNum < 0 || midMarksNum > 30 || semesterMarksNum < 0 || semesterMarksNum > 70) {
      alert("Mid marks should be 0-30 and semester marks should be 0-70");
      return;
    }

    updateMarksMutation.mutate({
      adminLoginId: adminUser!.loginId,
      adminPassword,
      studentLoginId: selectedStudent.login_id,
      subject,
      midMarks: midMarksNum,
      semesterMarks: semesterMarksNum,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Filter Students</h2>

        <div className="space-y-4">
          <div>
            <Label htmlFor="year">Year</Label>
            <select
              id="year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
            >
              <option value="">Select Year</option>
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
            </select>
          </div>

          <div>
            <Label htmlFor="semester">Semester</Label>
            <select
              id="semester"
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
            >
              <option value="">Select Semester</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>

          <div>
            <Label htmlFor="adminPassword">Admin Password</Label>
            <Input
              id="adminPassword"
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter your admin password"
            />
          </div>

          <Button
            onClick={() => refetchStudents()}
            disabled={!selectedYear || !selectedSemester || !adminPassword || studentsLoading}
            className="w-full"
          >
            {studentsLoading ? "Loading..." : "Load Students"}
          </Button>
        </div>
      </Card>

      {studentsData && studentsData.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Update Marks</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="student">Select Student</Label>
              <select
                id="student"
                value={selectedStudent?.id || ""}
                onChange={(e) => {
                  const student = studentsData.find(s => s.id === parseInt(e.target.value));
                  setSelectedStudent(student || null);
                }}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                required
              >
                <option value="">Select Student</option>
                {studentsData.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.full_name} ({student.login_id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="subject">Subject</Label>
              <select
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
                required
              >
                <option value="">Select Subject</option>
                {subjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="midMarks">Mid Exam (30)</Label>
                <Input
                  id="midMarks"
                  type="number"
                  min="0"
                  max="30"
                  step="0.5"
                  value={midMarks}
                  onChange={(e) => setMidMarks(e.target.value)}
                  placeholder="0-30"
                  required
                />
              </div>
              <div>
                <Label htmlFor="semesterMarks">Semester Exam (70)</Label>
                <Input
                  id="semesterMarks"
                  type="number"
                  min="0"
                  max="70"
                  step="0.5"
                  value={semesterMarks}
                  onChange={(e) => setSemesterMarks(e.target.value)}
                  placeholder="0-70"
                  required
                />
              </div>
            </div>

            {midMarks && semesterMarks && (
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-600">
                  Total Marks: <span className="font-semibold">
                    {(parseFloat(midMarks) + parseFloat(semesterMarks)).toFixed(2)}/100
                  </span>
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={updateMarksMutation.isPending}
              className="w-full"
            >
              {updateMarksMutation.isPending ? "Updating..." : "Update Marks"}
            </Button>
          </form>
        </Card>
      )}

      {message && (
        <Alert className={messageType === "success" ? "bg-green-50 border-green-500" : "bg-red-50 border-red-500"}>
          <AlertDescription
            className={messageType === "success" ? "text-green-800" : "text-red-800"}
          >
            {message}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default MarksManagement;
