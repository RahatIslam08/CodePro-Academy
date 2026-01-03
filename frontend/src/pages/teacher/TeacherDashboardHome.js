import React, { useEffect, useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../components/ui/table";

const TeacherDashboardHome = () => {
  // Static dummy data
  const [courses, setCourses] = useState([
    {
      id: 1,
      title: "Frontend Development",
      level: "Basic",
      price: 45,
      enrolledStudentsCount: 3,
    },
  ]);

  const [students, setStudents] = useState([
    { id: 1, studentName: "Rahat", email: "rahat@gmail.com", courseTitle: "Frontend Development" },
    { id: 2, studentName: "Shoeb", email: "shoeb@gmail.com", courseTitle: "Frontend Development" },
    { id: 3, studentName: "Mahedi", email: "mahedi@gmail.com", courseTitle: "Frontend Development" },
  ]);

  const [revenue, setRevenue] = useState({
    totalRevenue: 135,
    totalEnrollments: 3,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-sm text-gray-500">
          Overview of your courses, students, and revenue.
        </p>
      </div>

      {/* Revenue summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-xs text-gray-500">Total Revenue</p>
          <p className="mt-2 text-2xl font-semibold text-gray-800">
            ${revenue.totalRevenue.toFixed(2)}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-xs text-gray-500">Total Enrollments</p>
          <p className="mt-2 text-2xl font-semibold text-gray-800">
            {revenue.totalEnrollments}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-4">
          <p className="text-xs text-gray-500">Active Courses</p>
          <p className="mt-2 text-2xl font-semibold text-gray-800">
            {courses.length}
          </p>
        </div>
      </section>

      {/* Courses table */}
      <section className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">Course List</h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course Title</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Enrolled Students</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>{course.title}</TableCell>
                  <TableCell className="capitalize">{course.level}</TableCell>
                  <TableCell>${course.price}</TableCell>
                  <TableCell>{course.enrolledStudentsCount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Students table */}
      <section className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-700">Student Info</h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Course Purchased</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.studentName}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>{s.courseTitle}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
};

export default TeacherDashboardHome;
