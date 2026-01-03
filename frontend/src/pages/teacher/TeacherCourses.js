import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../components/ui/table";
import { Button } from "../../components/ui/button";

const TeacherCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/teacher/courses`
        );
        setCourses(res.data.courses || []);
      } catch (err) {
        console.error("Failed to load teacher courses", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Courses</h1>
          <p className="text-sm text-gray-500">
            Manage all of your published and draft courses.
          </p>
        </div>
        <Button
          onClick={() => navigate("/teacher/courses/new")}
          variant="default"
          size="md"
        >
          Create New Course
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-4">
        {loading ? (
          <p className="text-sm text-gray-500">Loading courses...</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course Title</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Number of Lessons</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.length === 0 ? (
                  <TableRow>
                    <TableCell className="text-sm text-gray-500" colSpan={5}>
                      No courses found.
                    </TableCell>
                  </TableRow>
                ) : (
                  courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>{course.title}</TableCell>
                      <TableCell className="capitalize">
                        {course.level}
                      </TableCell>
                      <TableCell>{course.lessonsCount}</TableCell>
                      <TableCell>${course.price}</TableCell>
                      <TableCell className="capitalize">
                        {course.status}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherCourses;


