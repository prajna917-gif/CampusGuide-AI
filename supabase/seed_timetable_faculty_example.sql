-- Example timetable seed data (run in Supabase SQL Editor).
-- Adjust the year/branch/section/semester to match your profiles.

insert into public.timetable (
  year, branch, section, semester, day, period_number,
  start_time, end_time, subject, faculty, room, subject_code
) values
  -- Monday
  (3, 'CSE', 'B', 5, 'Monday', 1, '09:00', '10:00', 'Database Management Systems', 'Dr. Sneha', 'Room 204', 'CS501'),
  (3, 'CSE', 'B', 5, 'Monday', 2, '10:00', '11:00', 'Operating Systems', 'Dr. Sneha', 'Room 204', 'CS502'),
  (3, 'CSE', 'B', 5, 'Monday', 3, '11:15', '12:15', 'Computer Networks', 'Prof. Rajesh', 'Room 205', 'CS503'),
  (3, 'CSE', 'B', 5, 'Monday', 4, '12:15', '13:15', 'Software Engineering', 'Dr. Sneha', 'Lab 2', 'CS504'),

  -- Tuesday
  (3, 'CSE', 'B', 5, 'Tuesday', 1, '09:00', '10:00', 'Database Management Systems', 'Dr. Sneha', 'Room 204', 'CS501'),
  (3, 'CSE', 'B', 5, 'Tuesday', 2, '10:00', '11:00', 'Web Technologies', 'Prof. Rajesh', 'Room 205', 'CS505'),
  (3, 'CSE', 'B', 5, 'Tuesday', 3, '11:15', '12:15', 'Operating Systems', 'Dr. Sneha', 'Room 204', 'CS502'),
  (3, 'CSE', 'B', 5, 'Tuesday', 4, '12:15', '13:15', 'Computer Networks', 'Prof. Rajesh', 'Lab 2', 'CS503'),

  -- Wednesday
  (3, 'CSE', 'B', 5, 'Wednesday', 1, '09:00', '10:00', 'Software Engineering', 'Dr. Sneha', 'Room 204', 'CS504'),
  (3, 'CSE', 'B', 5, 'Wednesday', 2, '10:00', '11:00', 'Computer Networks', 'Prof. Rajesh', 'Room 205', 'CS503'),
  (3, 'CSE', 'B', 5, 'Wednesday', 3, '11:15', '12:15', 'Database Management Systems', 'Dr. Sneha', 'Room 204', 'CS501'),
  (3, 'CSE', 'B', 5, 'Wednesday', 4, '12:15', '13:15', 'Web Technologies', 'Prof. Rajesh', 'Lab 2', 'CS505'),

  -- Thursday
  (3, 'CSE', 'B', 5, 'Thursday', 1, '09:00', '10:00', 'Operating Systems', 'Dr. Sneha', 'Room 204', 'CS502'),
  (3, 'CSE', 'B', 5, 'Thursday', 2, '10:00', '11:00', 'Software Engineering', 'Dr. Sneha', 'Room 204', 'CS504'),
  (3, 'CSE', 'B', 5, 'Thursday', 3, '11:15', '12:15', 'Web Technologies', 'Prof. Rajesh', 'Room 205', 'CS505'),
  (3, 'CSE', 'B', 5, 'Thursday', 4, '12:15', '13:15', 'Computer Networks', 'Prof. Rajesh', 'Lab 2', 'CS503'),

  -- Friday
  (3, 'CSE', 'B', 5, 'Friday', 1, '09:00', '10:00', 'Web Technologies', 'Prof. Rajesh', 'Room 205', 'CS505'),
  (3, 'CSE', 'B', 5, 'Friday', 2, '10:00', '11:00', 'Database Management Systems', 'Dr. Sneha', 'Room 204', 'CS501'),
  (3, 'CSE', 'B', 5, 'Friday', 3, '11:15', '12:15', 'Operating Systems', 'Dr. Sneha', 'Room 204', 'CS502'),
  (3, 'CSE', 'B', 5, 'Friday', 4, '12:15', '13:15', 'Software Engineering', 'Dr. Sneha', 'Lab 2', 'CS504')
on conflict (year, branch, section, semester, day, period_number) do nothing;
