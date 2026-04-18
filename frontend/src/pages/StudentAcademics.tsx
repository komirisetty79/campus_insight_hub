import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface StudentUser {
  loginId: string;
  fullName: string;
}

interface Attendance {
  subject: string;
  classes_held: number;
  classes_attended: number;
  percentage: number;
}

interface Mark {
  subject: string;
  mid_marks: number;
  semester_marks: number;
  total_marks: number;
}

interface AcademicData {
  attendance: Attendance[];
  marks: Mark[];
  sgpa: number;
  cgpa: number;
}

const StudentAcademics = ({ student }: { student: StudentUser | null }) => {
  const { data: academicData, isLoading, error, refetch } = useQuery({
    queryKey: ["academicData", student?.loginId],
    queryFn: async (): Promise<AcademicData> => {
      if (!student?.loginId) throw new Error("Student not found");

      // Fetch marks
      const marksResponse = await fetch(`/api/student/marks?loginId=${student.loginId}`);
      if (!marksResponse.ok) throw new Error("Failed to fetch marks");
      const marksData = await marksResponse.json();

      // Fetch attendance
      const attendanceResponse = await fetch(`/api/student/attendance?loginId=${student.loginId}`);
      if (!attendanceResponse.ok) throw new Error("Failed to fetch attendance");
      const attendanceData = await attendanceResponse.json();

      return {
        marks: marksData.marks || [],
        attendance: attendanceData.attendance || [],
        sgpa: marksData.sgpa || 0,
        cgpa: marksData.cgpa || 0,
      };
    },
    enabled: !!student?.loginId,
    refetchInterval: 30000, // Auto-refresh every 30 seconds
    refetchOnWindowFocus: true, // Refresh when window regains focus
  });

  const handleRefresh = () => {
    refetch();
  };

  if (!student) {
    return (
      <div className="p-4">
        <Alert>
          <AlertDescription>Please sign in to view your academics</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="text-center">Loading academic data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <Alert variant="destructive">
          <AlertDescription>
            {error instanceof Error ? error.message : "Failed to fetch academic data"}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Academic Performance</h1>
        <Button onClick={handleRefresh} disabled={isLoading}>
          {isLoading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      {error && (
        <Alert className="border-red-500 bg-red-50">
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}

      {/* GPA Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-600">SGPA</h3>
          <p className="text-3xl font-bold text-blue-600">{academicData?.sgpa.toFixed(2) || "0.00"}</p>
        </Card>
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-600">CGPA</h3>
          <p className="text-3xl font-bold text-green-600">{academicData?.cgpa.toFixed(2) || "0.00"}</p>
        </Card>
      </div>

      {/* Marks */}
      {academicData?.marks && academicData.marks.length > 0 ? (
        <Card className="p-4">
          <h2 className="text-lg font-semibold mb-4">Marks</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Subject</th>
                  <th className="text-center p-2">Mid (30)</th>
                  <th className="text-center p-2">Semester (70)</th>
                  <th className="text-center p-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {academicData.marks.map((mark, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-2">{mark.subject}</td>
                    <td className="text-center p-2 font-semibold">{mark.mid_marks.toFixed(1)}</td>
                    <td className="text-center p-2 font-semibold">{mark.semester_marks.toFixed(1)}</td>
                    <td className="text-center p-2 font-bold text-blue-600">{mark.total_marks.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-4 text-center text-gray-500">
          No marks available yet
        </Card>
      )}

      {/* Attendance */}
      {academicData?.attendance && academicData.attendance.length > 0 ? (
        <Card className="p-4">
          <h2 className="text-lg font-semibold mb-4">Attendance</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Subject</th>
                  <th className="text-center p-2">Attended</th>
                  <th className="text-center p-2">Total</th>
                  <th className="text-center p-2">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {academicData.attendance.map((att, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-2">{att.subject}</td>
                    <td className="text-center p-2">{att.classes_attended}</td>
                    <td className="text-center p-2">{att.classes_held}</td>
                    <td className="text-center p-2">
                      <span
                        className={`font-bold ${
                          att.percentage >= 75
                            ? "text-green-600"
                            : att.percentage >= 60
                              ? "text-yellow-600"
                              : "text-red-600"
                        }`}
                      >
                        {att.percentage.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-4 text-center text-gray-500">
          No attendance records available yet
        </Card>
      )}
    </div>
  );
};

export default StudentAcademics;
