const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Real UNN Departments Structure
const departments = [
  { id: 1, code: 'COS', name: 'Computer Science' },
  { id: 2, code: 'EEE', name: 'Electrical Engineering' },
  { id: 3, code: 'MCE', name: 'Mechanical Engineering' },
  { id: 4, code: 'CVE', name: 'Civil Engineering' },
  { id: 5, code: 'PHE', name: 'Physics Electronics' },
  { id: 6, code: 'BCH', name: 'Biochemistry' },
  { id: 7, code: 'MCB', name: 'Microbiology' },
  { id: 8, code: 'SLT', name: 'Science Laboratory Technology' },
  { id: 9, code: 'FST', name: 'Food Science Technology' },
  { id: 10, code: 'PSY', name: 'Psychology' }
];

// Department Timetable Officers (admins)
const timetableOfficers = [
  { id: 1, username: 'cos_officer', password: 'admin123', department_id: 1, role: 'timetable_officer' },
  { id: 2, username: 'eee_officer', password: 'admin123', department_id: 2, role: 'timetable_officer' },
  { id: 3, username: 'mce_officer', password: 'admin123', department_id: 3, role: 'timetable_officer' },
  { id: 4, username: 'super_admin', password: 'admin123', department_id: null, role: 'super_admin' }
];

// Sample data - now with department association
let halls = [
  { id: 1, name: 'Hall A', capacity: 100, facilities: 'Projector, AC' },
  { id: 2, name: 'Hall B', capacity: 150, facilities: 'Projector, Whiteboard' },
  { id: 3, name: 'Hall C', capacity: 200, facilities: 'Projector, AC, Sound System' }
];

// Computer Science Courses (COS)
let courses = [
  { id: 1, code: 'COS 101', name: 'Introduction to Computer Science', department_id: 1, level: 100 },
  { id: 2, code: 'COS 121', name: 'Computer Programming I', department_id: 1, level: 100 },
  { id: 3, code: 'COS 201', name: 'Data Structures', department_id: 1, level: 200 },
  { id: 4, code: 'COS 211', name: 'Object-Oriented Programming', department_id: 1, level: 200 },
  { id: 5, code: 'COS 301', name: 'Operating Systems', department_id: 1, level: 300 },
  { id: 6, code: 'COS 321', name: 'Database Management Systems', department_id: 1, level: 300 },
  { id: 7, code: 'COS 431', name: 'Design and Analysis of Algorithms', department_id: 1, level: 400 },
  { id: 8, code: 'COS 441', name: 'Artificial Intelligence', department_id: 1, level: 400 }
];

// =====================
// BATCH SCHEDULING SYSTEM - UPDATED SCHEDULES
// =====================

let batches = [
  { id: 1, name: 'Batch A', description: 'First group of students' },
  { id: 2, name: 'Batch B', description: 'Second group of students' },
  { id: 3, name: 'Batch C', description: 'Third group of students' }
];

let nextBatchId = 4;

// Schedules with batch support
let schedules = [
  { 
    id: 1, 
    course_code: 'COS 101', 
    course_name: 'Introduction to Computer Science',
    hall_name: 'Hall A', 
    day: 'Monday', 
    start_time: '09:00', 
    end_time: '11:00',
    department_id: 1,
    batch_id: null,
    batch_name: null,
    student_count: 95,
    max_capacity: 100,
    is_batch_schedule: false
  },
  { 
    id: 2, 
    course_code: 'COS 201', 
    course_name: 'Data Structures',
    hall_name: 'Hall B', 
    day: 'Monday', 
    start_time: '11:00', 
    end_time: '13:00',
    department_id: 1,
    batch_id: null,
    batch_name: null,
    student_count: 80,
    max_capacity: 150,
    is_batch_schedule: false
  }
];

let nextCourseId = 9;
let nextScheduleId = 3;

// Routes

// Get all departments
app.get('/api/departments', (req, res) => {
  res.json(departments);
});

// Enhanced Login with Department Support
app.post('/api/login', (req, res) => {
  const { username, password, department_id } = req.body;
  
  const officer = timetableOfficers.find(officer => 
    officer.username === username && 
    officer.password === password &&
    (officer.department_id == department_id || officer.role === 'super_admin')
  );

  if (officer) {
    const department = departments.find(dept => dept.id === officer.department_id);
    
    res.json({ 
      success: true, 
      message: 'Login successful!',
      user: { 
        id: officer.id,
        username: officer.username, 
        role: officer.role,
        department: department,
        greeting: department ? 
          `${department.name} Timetable Officer` : 
          'Super Administrator'
      }
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials or department access!' 
    });
  }
});

// Get courses by department
app.get('/api/courses', (req, res) => {
  const { department_id } = req.query;
  let filteredCourses = courses;
  
  if (department_id) {
    filteredCourses = filteredCourses.filter(course => course.department_id == department_id);
  }
  
  res.json(filteredCourses);
});

// Add new course (department-specific)
app.post('/api/courses', (req, res) => {
  const { code, name, department_id, level } = req.body;
  
  const newCourse = {
    id: nextCourseId++,
    code,
    name,
    department_id: parseInt(department_id),
    level: parseInt(level)
  };
  courses.push(newCourse);
  res.json({ id: newCourse.id, message: 'Course created successfully' });
});

// Get schedules with department AND batch filtering
app.get('/api/schedules', (req, res) => {
  const { department_id, batch_id } = req.query;
  let filteredSchedules = schedules;
  
  if (department_id) {
    filteredSchedules = filteredSchedules.filter(schedule => schedule.department_id == department_id);
  }
  
  if (batch_id) {
    filteredSchedules = filteredSchedules.filter(schedule => schedule.batch_id == batch_id);
  }
  
  res.json(filteredSchedules);
});

// Enhanced Schedule Route with Department Support
app.post('/api/schedules', (req, res) => {
  const { course_code, course_name, hall_name, day, start_time, end_time, department_id } = req.body;

  // Input validation
  if (!course_code || !hall_name || !day || !start_time || !end_time || !department_id) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  if (end_time <= start_time) {
    return res.status(400).json({ error: 'End time must be after start time!' });
  }

  // Conflict detection
  const conflict = schedules.find(schedule => {
    if (schedule.hall_name === hall_name && schedule.day === day) {
      const newStart = start_time;
      const newEnd = end_time;
      const existingStart = schedule.start_time;
      const existingEnd = schedule.end_time;
      
      return (newStart < existingEnd && newEnd > existingStart);
    }
    return false;
  });

  if (conflict) {
    return res.status(409).json({ 
      error: `🚫 SCHEDULING CONFLICT!`,
      message: `Hall ${hall_name} is already booked for ${conflict.course_name} on ${day}`,
      conflict_details: {
        existing_course: conflict.course_name,
        time: `${conflict.start_time} - ${conflict.end_time}`,
        your_time: `${start_time} - ${end_time}`
      }
    });
  }

  const newSchedule = {
    id: nextScheduleId++,
    course_code,
    course_name,
    hall_name,
    day,
    start_time,
    end_time,
    department_id: parseInt(department_id),
    batch_id: null,
    batch_name: null,
    student_count: 80,
    max_capacity: halls.find(h => h.name === hall_name)?.capacity || 100,
    is_batch_schedule: false
  };
  
  schedules.push(newSchedule);
  res.json({ 
    id: newSchedule.id, 
    message: '✅ Schedule created successfully!'
  });
});

// Availability check with department support
app.post('/api/check-availability', (req, res) => {
  const { hall_name, day, start_time, end_time } = req.body;
  
  const conflict = schedules.find(schedule => {
    if (schedule.hall_name === hall_name && schedule.day === day) {
      const newStart = start_time;
      const newEnd = end_time;
      const existingStart = schedule.start_time;
      const existingEnd = schedule.end_time;
      
      return (newStart < existingEnd && newEnd > existingStart);
    }
    return false;
  });

  if (conflict) {
    res.json({
      available: false,
      conflict: {
        course: conflict.course_name,
        time: `${conflict.start_time} - ${conflict.end_time}`
      }
    });
  } else {
    res.json({
      available: true,
      message: 'Hall is available at this time!'
    });
  }
});

// Hall routes
app.get('/api/halls', (req, res) => {
  res.json(halls);
});

app.post('/api/halls', (req, res) => {
  const { name, capacity, facilities } = req.body;
  const newHall = {
    id: halls.length + 1,
    name,
    capacity: parseInt(capacity),
    facilities
  };
  halls.push(newHall);
  res.json({ id: newHall.id, message: 'Hall created successfully' });
});

// Update hall information
app.put('/api/halls/:id', (req, res) => {
  const hallId = parseInt(req.params.id);
  const { name, capacity, facilities } = req.body;
  
  const hallIndex = halls.findIndex(hall => hall.id === hallId);
  
  if (hallIndex === -1) {
    return res.status(404).json({ error: 'Hall not found!' });
  }

  const nameConflict = halls.find(hall => 
    hall.name === name && hall.id !== hallId
  );
  
  if (nameConflict) {
    return res.status(409).json({ error: 'Hall name already exists!' });
  }

  halls[hallIndex] = {
    ...halls[hallIndex],
    name,
    capacity: parseInt(capacity),
    facilities
  };

  res.json({ 
    message: '✅ Hall updated successfully!',
    hall: halls[hallIndex]
  });
});

// Delete hall (with safety checks)
app.delete('/api/halls/:id', (req, res) => {
  const hallId = parseInt(req.params.id);
  
  const hallIndex = halls.findIndex(hall => hall.id === hallId);
  
  if (hallIndex === -1) {
    return res.status(404).json({ error: 'Hall not found!' });
  }

  const hallSchedules = schedules.filter(schedule => 
    schedule.hall_name === halls[hallIndex].name
  );

  if (hallSchedules.length > 0) {
    return res.status(409).json({
      error: 'Cannot delete hall!',
      message: `This hall has ${hallSchedules.length} scheduled classes.`,
      conflicts: hallSchedules.map(s => ({
        course: s.course_name,
        day: s.day,
        time: `${s.start_time} - ${s.end_time}`
      })),
      suggestion: 'Please reassign or delete the scheduled classes first.'
    });
  }

  const deletedHall = halls.splice(hallIndex, 1)[0];
  
  res.json({ 
    message: '✅ Hall deleted successfully!',
    deletedHall
  });
});

// Get hall utilization statistics
app.get('/api/halls/:id/usage', (req, res) => {
  const hallId = parseInt(req.params.id);
  const hall = halls.find(h => h.id === hallId);
  
  if (!hall) {
    return res.status(404).json({ error: 'Hall not found!' });
  }

  const hallSchedules = schedules.filter(s => s.hall_name === hall.name);
  const totalHours = hallSchedules.length * 2;
  const utilizationRate = Math.min((totalHours / 40) * 100, 100);

  res.json({
    hall: hall.name,
    total_classes: hallSchedules.length,
    total_hours: totalHours,
    utilization_rate: Math.round(utilizationRate),
    weekly_schedule: hallSchedules,
    capacity_warning: hallSchedules.length > 10 ? 'High usage - consider adding more halls' : 'Normal usage'
  });
});

// Update course
app.put('/api/courses/:id', (req, res) => {
    const courseId = parseInt(req.params.id);
    const { code, name, department_id, level, credits, description } = req.body;
    
    const courseIndex = courses.findIndex(course => course.id === courseId);
    
    if (courseIndex === -1) {
        return res.status(404).json({ error: 'Course not found!' });
    }

    courses[courseIndex] = {
        ...courses[courseIndex],
        code,
        name,
        department_id: parseInt(department_id),
        level: parseInt(level),
        credits,
        description
    };

    res.json({ 
        message: '✅ Course updated successfully!',
        course: courses[courseIndex]
    });
});

// Delete course
app.delete('/api/courses/:id', (req, res) => {
    const courseId = parseInt(req.params.id);
    
    const courseIndex = courses.findIndex(course => course.id === courseId);
    
    if (courseIndex === -1) {
        return res.status(404).json({ error: 'Course not found!' });
    }

    const deletedCourse = courses.splice(courseIndex, 1)[0];
    
    res.json({ 
        message: '✅ Course deleted successfully!',
        deletedCourse
    });
});

// Enhanced Student Login Route
app.post('/api/student-login', (req, res) => {
    const { studentId } = req.body;
    
    console.log('📧 Student login attempt with ID:', studentId);
    
    const students = [
        { 
            id: 1, 
            studentId: '2021/249093',
            name: 'ONAH NMACHUKWU LORETTA',
            department_id: 1, 
            department: 'Computer Science',
            level: 300
        },
        { 
            id: 2, 
            studentId: '2021/249094', 
            name: 'Jane Smith', 
            department_id: 1, 
            department: 'Computer Science',
            level: 300
        },
        { 
            id: 3, 
            studentId: '2020/245678', 
            name: 'Mike Johnson', 
            department_id: 2, 
            department: 'Electrical Engineering',
            level: 400
        }
    ];

    const student = students.find(s => s.studentId === studentId);
    
    if (student) {
        const studentSchedules = schedules.filter(s => s.department_id === student.department_id);
        
        res.json({ 
            success: true, 
            message: 'Student login successful!',
            student: student,
            schedules: studentSchedules
        });
    } else {
        res.status(404).json({ 
            success: false, 
            message: 'Student ID not found!' 
        });
    }
});

// =====================
// BATCH SCHEDULING ROUTES
// =====================

// Get all batches
app.get('/api/batches', (req, res) => {
  res.json(batches);
});

// Smart scheduling with batch auto-creation
app.post('/api/smart-schedule', (req, res) => {
  console.log('🎯 Smart schedule request received:', req.body);
  
  const { course_code, course_name, hall_name, day, start_time, end_time, department_id, total_students } = req.body;

  // Input validation
  if (!course_code || !hall_name || !day || !start_time || !end_time || !department_id || !total_students) {
    return res.status(400).json({ error: 'All fields including total students are required!' });
  }

  // Get hall capacity
  const hall = halls.find(h => h.name === hall_name);
  if (!hall) {
    return res.status(404).json({ error: 'Hall not found!' });
  }

  const hallCapacity = hall.capacity;
  const totalStudents = parseInt(total_students);

  // Calculate required batches
  const batchesRequired = Math.ceil(totalStudents / hallCapacity);
  
  console.log(`📊 Batch calculation: ${totalStudents} students / ${hallCapacity} capacity = ${batchesRequired} batches`);
  
  if (batchesRequired > 3) {
    return res.status(400).json({ 
      error: 'Too many students!',
      message: `Course has ${totalStudents} students but hall capacity is ${hallCapacity}. Requires ${batchesRequired} batches (max: 3 batches supported). Consider using a larger hall.`
    });
  }

  // Check for conflicts and create schedules for each batch
  const createdSchedules = [];
  const batchTimeSlots = generateTimeSlots(start_time, end_time, batchesRequired);

  for (let i = 0; i < batchesRequired; i++) {
    const batch = batches[i] || { id: i + 1, name: `Batch ${String.fromCharCode(65 + i)}` };
    const batchStartTime = batchTimeSlots[i].start;
    const batchEndTime = batchTimeSlots[i].end;
    const studentsInBatch = Math.min(hallCapacity, totalStudents - (i * hallCapacity));

    console.log(`🕐 Creating ${batch.name}: ${batchStartTime} - ${batchEndTime} (${studentsInBatch} students)`);

    // Check for conflicts
    const conflict = schedules.find(schedule => {
      if (schedule.hall_name === hall_name && schedule.day === day) {
        const newStart = batchStartTime;
        const newEnd = batchEndTime;
        const existingStart = schedule.start_time;
        const existingEnd = schedule.end_time;
        
        return (newStart < existingEnd && newEnd > existingStart);
      }
      return false;
    });

    if (conflict) {
      return res.status(409).json({ 
        error: `Scheduling conflict for ${batch.name}!`,
        message: `Hall ${hall_name} is already booked for ${conflict.course_name} during this time.`
      });
    }

    // Create schedule for this batch
    const newSchedule = {
      id: nextScheduleId++,
      course_code,
      course_name,
      hall_name,
      day,
      start_time: batchStartTime,
      end_time: batchEndTime,
      department_id: parseInt(department_id),
      batch_id: batch.id,
      batch_name: batch.name,
      student_count: studentsInBatch,
      max_capacity: hallCapacity,
      is_batch_schedule: true
    };

    schedules.push(newSchedule);
    createdSchedules.push(newSchedule);
    console.log(`✅ Created schedule for ${batch.name}`);
  }

  console.log(`🎉 Successfully created ${batchesRequired} batch schedules`);
  console.log('📋 All schedules:', schedules);

  res.json({ 
    message: `✅ Successfully created ${batchesRequired} batch schedule(s)!`,
    batches: batchesRequired,
    total_students: totalStudents,
    hall_capacity: hallCapacity,
    schedules: createdSchedules
  });
});

// Helper function to split time into slots
function generateTimeSlots(startTime, endTime, slots) {
  const start = new Date(`2000-01-01T${startTime}`);
  const end = new Date(`2000-01-01T${endTime}`);
  const duration = (end - start) / slots;
  
  const timeSlots = [];
  for (let i = 0; i < slots; i++) {
    const slotStart = new Date(start.getTime() + (i * duration));
    const slotEnd = new Date(slotStart.getTime() + duration);
    
    timeSlots.push({
      start: slotStart.toTimeString().slice(0, 5),
      end: slotEnd.toTimeString().slice(0, 5)
    });
  }
  
  return timeSlots;
}

// Student batch assignment
app.post('/api/assign-student-batch', (req, res) => {
  const { studentId, courseCode } = req.body;
  
  const courseSchedules = schedules.filter(s => s.course_code === courseCode && s.is_batch_schedule);
  
  if (courseSchedules.length === 0) {
    return res.status(404).json({ error: 'No batch schedules found for this course' });
  }
  
  const assignedBatch = courseSchedules[Math.floor(Math.random() * courseSchedules.length)];
  
  res.json({
    studentId,
    courseCode,
    assignedBatch: assignedBatch.batch_name,
    schedule: {
      day: assignedBatch.day,
      time: `${assignedBatch.start_time} - ${assignedBatch.end_time}`,
      hall: assignedBatch.hall_name
    },
    message: `Assigned to ${assignedBatch.batch_name}`
  });
});

// Serve static files (HTML, CSS, JS)
app.use(express.static('.'));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`✅ Department system activated`);
  console.log(`✅ Batch scheduling system READY`);
  console.log(`✅ Test login: cos_officer / admin123 (Computer Science)`);
});