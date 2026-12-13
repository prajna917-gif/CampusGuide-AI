-- CampusGuide: Reference Timetable Seed Data
-- Run in Supabase SQL Editor AFTER supabase/schema_timetable.sql.
-- Idempotent: uses ON CONFLICT DO NOTHING so re-running is safe.

-- Time slots (same for all classes):
-- P1: 08:30 - 09:20
-- P2: 09:25 - 10:15
-- P3: 10:35 - 11:25
-- P4: 11:30 - 12:20
-- P5: 13:20 - 14:10
-- P6: 14:15 - 15:05

-- ============================================
-- 5th Semester CSE (3rd Year) -- Section A
-- ============================================
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(3, 'CSE', 'A', 5, 'Monday', 1, '08:30:00', '09:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'A', 5, 'Monday', 2, '09:25:00', '10:15:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'A', 5, 'Monday', 3, '10:35:00', '11:25:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'A', 5, 'Monday', 4, '11:30:00', '12:20:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'A', 5, 'Monday', 5, '13:20:00', '14:10:00', 'CN Lab', 'Dr. Rajesh K', 'Lab 3', 'CS501L'),
(3, 'CSE', 'A', 5, 'Monday', 6, '14:15:00', '15:05:00', 'CN Lab', 'Dr. Rajesh K', 'Lab 3', 'CS501L'),
(3, 'CSE', 'A', 5, 'Tuesday', 1, '08:30:00', '09:20:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'A', 5, 'Tuesday', 2, '09:25:00', '10:15:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'A', 5, 'Tuesday', 3, '10:35:00', '11:25:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'A', 5, 'Tuesday', 4, '11:30:00', '12:20:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'A', 5, 'Tuesday', 5, '13:20:00', '14:10:00', 'DBMS Lab', 'Prof. Anita S', 'Lab 2', 'CS502L'),
(3, 'CSE', 'A', 5, 'Tuesday', 6, '14:15:00', '15:05:00', 'DBMS Lab', 'Prof. Anita S', 'Lab 2', 'CS502L'),
(3, 'CSE', 'A', 5, 'Wednesday', 1, '08:30:00', '09:20:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'A', 5, 'Wednesday', 2, '09:25:00', '10:15:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'A', 5, 'Wednesday', 3, '10:35:00', '11:25:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'A', 5, 'Wednesday', 4, '11:30:00', '12:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'A', 5, 'Wednesday', 5, '13:20:00', '14:10:00', 'OS Lab', 'Dr. Vikram P', 'Lab 1', 'CS503L'),
(3, 'CSE', 'A', 5, 'Wednesday', 6, '14:15:00', '15:05:00', 'OS Lab', 'Dr. Vikram P', 'Lab 1', 'CS503L'),
(3, 'CSE', 'A', 5, 'Thursday', 1, '08:30:00', '09:20:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'A', 5, 'Thursday', 2, '09:25:00', '10:15:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'A', 5, 'Thursday', 3, '10:35:00', '11:25:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'A', 5, 'Thursday', 4, '11:30:00', '12:20:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'A', 5, 'Thursday', 5, '13:20:00', '14:10:00', 'WT Lab', 'Prof. Arun M', 'Lab 3', 'CS505L'),
(3, 'CSE', 'A', 5, 'Thursday', 6, '14:15:00', '15:05:00', 'WT Lab', 'Prof. Arun M', 'Lab 3', 'CS505L'),
(3, 'CSE', 'A', 5, 'Friday', 1, '08:30:00', '09:20:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'A', 5, 'Friday', 2, '09:25:00', '10:15:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'A', 5, 'Friday', 3, '10:35:00', '11:25:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'A', 5, 'Friday', 4, '11:30:00', '12:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'A', 5, 'Friday', 5, '13:20:00', '14:10:00', 'Project Work', 'Prof. Meera N', 'Room 204', 'CS506'),
(3, 'CSE', 'A', 5, 'Friday', 6, '14:15:00', '15:05:00', 'Project Work', 'Prof. Meera N', 'Room 204', 'CS506'),
(3, 'CSE', 'A', 5, 'Saturday', 1, '08:30:00', '09:20:00', 'Seminar', 'Dr. Rajesh K', 'Seminar Hall', 'CS507'),
(3, 'CSE', 'A', 5, 'Saturday', 2, '09:25:00', '10:15:00', 'Seminar', 'Dr. Rajesh K', 'Seminar Hall', 'CS507'),
(3, 'CSE', 'A', 5, 'Saturday', 3, '10:35:00', '11:25:00', 'Elective - AI/ML', 'Prof. Arun M', 'Room 204', 'CS508'),
(3, 'CSE', 'A', 5, 'Saturday', 4, '11:30:00', '12:20:00', 'Elective - AI/ML', 'Prof. Arun M', 'Room 204', 'CS508')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- 5th Semester CSE -- Section B
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(3, 'CSE', 'B', 5, 'Monday', 1, '08:30:00', '09:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'B', 5, 'Monday', 2, '09:25:00', '10:15:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'B', 5, 'Monday', 3, '10:35:00', '11:25:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'B', 5, 'Monday', 4, '11:30:00', '12:20:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'B', 5, 'Monday', 5, '13:20:00', '14:10:00', 'CN Lab', 'Dr. Rajesh K', 'Lab 3', 'CS501L'),
(3, 'CSE', 'B', 5, 'Monday', 6, '14:15:00', '15:05:00', 'CN Lab', 'Dr. Rajesh K', 'Lab 3', 'CS501L'),
(3, 'CSE', 'B', 5, 'Tuesday', 1, '08:30:00', '09:20:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'B', 5, 'Tuesday', 2, '09:25:00', '10:15:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'B', 5, 'Tuesday', 3, '10:35:00', '11:25:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'B', 5, 'Tuesday', 4, '11:30:00', '12:20:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'B', 5, 'Tuesday', 5, '13:20:00', '14:10:00', 'DBMS Lab', 'Prof. Anita S', 'Lab 2', 'CS502L'),
(3, 'CSE', 'B', 5, 'Tuesday', 6, '14:15:00', '15:05:00', 'DBMS Lab', 'Prof. Anita S', 'Lab 2', 'CS502L'),
(3, 'CSE', 'B', 5, 'Wednesday', 1, '08:30:00', '09:20:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'B', 5, 'Wednesday', 2, '09:25:00', '10:15:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'B', 5, 'Wednesday', 3, '10:35:00', '11:25:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'B', 5, 'Wednesday', 4, '11:30:00', '12:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'B', 5, 'Wednesday', 5, '13:20:00', '14:10:00', 'OS Lab', 'Dr. Vikram P', 'Lab 1', 'CS503L'),
(3, 'CSE', 'B', 5, 'Wednesday', 6, '14:15:00', '15:05:00', 'OS Lab', 'Dr. Vikram P', 'Lab 1', 'CS503L'),
(3, 'CSE', 'B', 5, 'Thursday', 1, '08:30:00', '09:20:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'B', 5, 'Thursday', 2, '09:25:00', '10:15:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'B', 5, 'Thursday', 3, '10:35:00', '11:25:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'B', 5, 'Thursday', 4, '11:30:00', '12:20:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'B', 5, 'Thursday', 5, '13:20:00', '14:10:00', 'WT Lab', 'Prof. Arun M', 'Lab 3', 'CS505L'),
(3, 'CSE', 'B', 5, 'Thursday', 6, '14:15:00', '15:05:00', 'WT Lab', 'Prof. Arun M', 'Lab 3', 'CS505L'),
(3, 'CSE', 'B', 5, 'Friday', 1, '08:30:00', '09:20:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'B', 5, 'Friday', 2, '09:25:00', '10:15:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'B', 5, 'Friday', 3, '10:35:00', '11:25:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'B', 5, 'Friday', 4, '11:30:00', '12:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'B', 5, 'Friday', 5, '13:20:00', '14:10:00', 'Project Work', 'Prof. Meera N', 'Room 204', 'CS506'),
(3, 'CSE', 'B', 5, 'Friday', 6, '14:15:00', '15:05:00', 'Project Work', 'Prof. Meera N', 'Room 204', 'CS506'),
(3, 'CSE', 'B', 5, 'Saturday', 1, '08:30:00', '09:20:00', 'Seminar', 'Dr. Rajesh K', 'Seminar Hall', 'CS507'),
(3, 'CSE', 'B', 5, 'Saturday', 2, '09:25:00', '10:15:00', 'Seminar', 'Dr. Rajesh K', 'Seminar Hall', 'CS507'),
(3, 'CSE', 'B', 5, 'Saturday', 3, '10:35:00', '11:25:00', 'Elective - AI/ML', 'Prof. Arun M', 'Room 204', 'CS508'),
(3, 'CSE', 'B', 5, 'Saturday', 4, '11:30:00', '12:20:00', 'Elective - AI/ML', 'Prof. Arun M', 'Room 204', 'CS508')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- 5th Semester CSE -- Section C
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(3, 'CSE', 'C', 5, 'Monday', 1, '08:30:00', '09:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'C', 5, 'Monday', 2, '09:25:00', '10:15:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'C', 5, 'Monday', 3, '10:35:00', '11:25:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'C', 5, 'Monday', 4, '11:30:00', '12:20:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'C', 5, 'Monday', 5, '13:20:00', '14:10:00', 'CN Lab', 'Dr. Rajesh K', 'Lab 3', 'CS501L'),
(3, 'CSE', 'C', 5, 'Monday', 6, '14:15:00', '15:05:00', 'CN Lab', 'Dr. Rajesh K', 'Lab 3', 'CS501L'),
(3, 'CSE', 'C', 5, 'Tuesday', 1, '08:30:00', '09:20:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'C', 5, 'Tuesday', 2, '09:25:00', '10:15:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'C', 5, 'Tuesday', 3, '10:35:00', '11:25:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'C', 5, 'Tuesday', 4, '11:30:00', '12:20:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'C', 5, 'Tuesday', 5, '13:20:00', '14:10:00', 'DBMS Lab', 'Prof. Anita S', 'Lab 2', 'CS502L'),
(3, 'CSE', 'C', 5, 'Tuesday', 6, '14:15:00', '15:05:00', 'DBMS Lab', 'Prof. Anita S', 'Lab 2', 'CS502L'),
(3, 'CSE', 'C', 5, 'Wednesday', 1, '08:30:00', '09:20:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'C', 5, 'Wednesday', 2, '09:25:00', '10:15:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'C', 5, 'Wednesday', 3, '10:35:00', '11:25:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'C', 5, 'Wednesday', 4, '11:30:00', '12:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'C', 5, 'Wednesday', 5, '13:20:00', '14:10:00', 'OS Lab', 'Dr. Vikram P', 'Lab 1', 'CS503L'),
(3, 'CSE', 'C', 5, 'Wednesday', 6, '14:15:00', '15:05:00', 'OS Lab', 'Dr. Vikram P', 'Lab 1', 'CS503L'),
(3, 'CSE', 'C', 5, 'Thursday', 1, '08:30:00', '09:20:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'C', 5, 'Thursday', 2, '09:25:00', '10:15:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'C', 5, 'Thursday', 3, '10:35:00', '11:25:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'C', 5, 'Thursday', 4, '11:30:00', '12:20:00', 'Operating Systems', 'Dr. Vikram P', 'Room 204', 'CS503'),
(3, 'CSE', 'C', 5, 'Thursday', 5, '13:20:00', '14:10:00', 'WT Lab', 'Prof. Arun M', 'Lab 3', 'CS505L'),
(3, 'CSE', 'C', 5, 'Thursday', 6, '14:15:00', '15:05:00', 'WT Lab', 'Prof. Arun M', 'Lab 3', 'CS505L'),
(3, 'CSE', 'C', 5, 'Friday', 1, '08:30:00', '09:20:00', 'Web Technologies', 'Prof. Arun M', 'Room 204', 'CS505'),
(3, 'CSE', 'C', 5, 'Friday', 2, '09:25:00', '10:15:00', 'Database Management Systems', 'Prof. Anita S', 'Room 204', 'CS502'),
(3, 'CSE', 'C', 5, 'Friday', 3, '10:35:00', '11:25:00', 'Software Engineering', 'Prof. Meera N', 'Room 204', 'CS504'),
(3, 'CSE', 'C', 5, 'Friday', 4, '11:30:00', '12:20:00', 'Computer Networks', 'Dr. Rajesh K', 'Room 204', 'CS501'),
(3, 'CSE', 'C', 5, 'Friday', 5, '13:20:00', '14:10:00', 'Project Work', 'Prof. Meera N', 'Room 204', 'CS506'),
(3, 'CSE', 'C', 5, 'Friday', 6, '14:15:00', '15:05:00', 'Project Work', 'Prof. Meera N', 'Room 204', 'CS506'),
(3, 'CSE', 'C', 5, 'Saturday', 1, '08:30:00', '09:20:00', 'Seminar', 'Dr. Rajesh K', 'Seminar Hall', 'CS507'),
(3, 'CSE', 'C', 5, 'Saturday', 2, '09:25:00', '10:15:00', 'Seminar', 'Dr. Rajesh K', 'Seminar Hall', 'CS507'),
(3, 'CSE', 'C', 5, 'Saturday', 3, '10:35:00', '11:25:00', 'Elective - AI/ML', 'Prof. Arun M', 'Room 204', 'CS508'),
(3, 'CSE', 'C', 5, 'Saturday', 4, '11:30:00', '12:20:00', 'Elective - AI/ML', 'Prof. Arun M', 'Room 204', 'CS508')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- Verify
select year, branch, section, semester, count(*) as periods
from public.timetable
group by year, branch, section, semester
order by year, branch, section, semester;
