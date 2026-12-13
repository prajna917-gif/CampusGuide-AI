-- CampusGuide: Reference Timetable Seed Data
-- Run in Supabase SQL Editor AFTER supabase/schema_timetable.sql.
-- Idempotent: uses ON CONFLICT DO NOTHING so re-running is safe.
-- Seeds timetables for common class combinations across years,
-- branches, sections, and semesters.

-- ============================================
-- TIME SLOTS (same for all classes)
-- ============================================
-- P1: 08:30 - 09:20
-- P2: 09:25 - 10:15
-- P3: 10:35 - 11:25
-- P4: 11:30 - 12:20
-- P5: 13:20 - 14:10
-- P6: 14:15 - 15:05

-- ============================================
-- 5th Semester CSE (3rd Year) -- A, B, C sections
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

-- Section B (same timetable as A)
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code)
select 3, 'CSE', 'B', 5, day, period_number, start_time, end_time, subject, faculty, room, subject_code
from public.timetable
where year = 3 and branch = 'CSE' and section = 'A' and semester = 5
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- Section C (same timetable as A)
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code)
select 3, 'CSE', 'C', 5, day, period_number, start_time, end_time, subject, faculty, room, subject_code
from public.timetable
where year = 3 and branch = 'CSE' and section = 'A' and semester = 5
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ============================================
-- 1st Semester CSE (1st Year) -- A, B, C sections
-- ============================================
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(1, 'CSE', 'A', 1, 'Monday', 1, '08:30:00', '09:20:00', 'Programming Fundamentals', 'Prof. Anita S', 'Room 101', 'CS101'),
(1, 'CSE', 'A', 1, 'Monday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 101', 'MA101'),
(1, 'CSE', 'A', 1, 'Monday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 101', 'PH101'),
(1, 'CSE', 'A', 1, 'Monday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 101', 'EN101'),
(1, 'CSE', 'A', 1, 'Monday', 5, '13:20:00', '14:10:00', 'Programming Lab', 'Prof. Anita S', 'Lab 1', 'CS101L'),
(1, 'CSE', 'A', 1, 'Monday', 6, '14:15:00', '15:05:00', 'Programming Lab', 'Prof. Anita S', 'Lab 1', 'CS101L'),
(1, 'CSE', 'A', 1, 'Tuesday', 1, '08:30:00', '09:20:00', 'Mathematics I', 'Dr. Suresh R', 'Room 101', 'MA101'),
(1, 'CSE', 'A', 1, 'Tuesday', 2, '09:25:00', '10:15:00', 'Physics', 'Prof. Lakshmi P', 'Room 101', 'PH101'),
(1, 'CSE', 'A', 1, 'Tuesday', 3, '10:35:00', '11:25:00', 'English', 'Prof. Meera N', 'Room 101', 'EN101'),
(1, 'CSE', 'A', 1, 'Tuesday', 4, '11:30:00', '12:20:00', 'Programming Fundamentals', 'Prof. Anita S', 'Room 101', 'CS101'),
(1, 'CSE', 'A', 1, 'Tuesday', 5, '13:20:00', '14:10:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'CSE', 'A', 1, 'Tuesday', 6, '14:15:00', '15:05:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'CSE', 'A', 1, 'Wednesday', 1, '08:30:00', '09:20:00', 'English', 'Prof. Meera N', 'Room 101', 'EN101'),
(1, 'CSE', 'A', 1, 'Wednesday', 2, '09:25:00', '10:15:00', 'Programming Fundamentals', 'Prof. Anita S', 'Room 101', 'CS101'),
(1, 'CSE', 'A', 1, 'Wednesday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 101', 'MA101'),
(1, 'CSE', 'A', 1, 'Wednesday', 4, '11:30:00', '12:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 101', 'PH101'),
(1, 'CSE', 'A', 1, 'Wednesday', 5, '13:20:00', '14:10:00', 'English Lab', 'Prof. Meera N', 'Lab 3', 'EN101L'),
(1, 'CSE', 'A', 1, 'Wednesday', 6, '14:15:00', '15:05:00', 'English Lab', 'Prof. Meera N', 'Lab 3', 'EN101L'),
(1, 'CSE', 'A', 1, 'Thursday', 1, '08:30:00', '09:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 101', 'PH101'),
(1, 'CSE', 'A', 1, 'Thursday', 2, '09:25:00', '10:15:00', 'English', 'Prof. Meera N', 'Room 101', 'EN101'),
(1, 'CSE', 'A', 1, 'Thursday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 101', 'MA101'),
(1, 'CSE', 'A', 1, 'Thursday', 4, '11:30:00', '12:20:00', 'Programming Fundamentals', 'Prof. Anita S', 'Room 101', 'CS101'),
(1, 'CSE', 'A', 1, 'Thursday', 5, '13:20:00', '14:10:00', 'Workshop', 'Prof. Arun M', 'Workshop', 'WS101'),
(1, 'CSE', 'A', 1, 'Thursday', 6, '14:15:00', '15:05:00', 'Workshop', 'Prof. Arun M', 'Workshop', 'WS101'),
(1, 'CSE', 'A', 1, 'Friday', 1, '08:30:00', '09:20:00', 'Programming Fundamentals', 'Prof. Anita S', 'Room 101', 'CS101'),
(1, 'CSE', 'A', 1, 'Friday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 101', 'MA101'),
(1, 'CSE', 'A', 1, 'Friday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 101', 'PH101'),
(1, 'CSE', 'A', 1, 'Friday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 101', 'EN101'),
(1, 'CSE', 'A', 1, 'Friday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'CSE', 'A', 1, 'Friday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'CSE', 'A', 1, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Prof. Anita S', 'Room 101', 'MM101'),
(1, 'CSE', 'A', 1, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Prof. Anita S', 'Room 101', 'MM101'),
(1, 'CSE', 'A', 1, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'CSE', 'A', 1, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS101')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- Section B
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code)
select 1, 'CSE', 'B', 1, day, period_number, start_time, end_time, subject, faculty, room, subject_code
from public.timetable
where year = 1 and branch = 'CSE' and section = 'A' and semester = 1
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- Section C
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code)
select 1, 'CSE', 'C', 1, day, period_number, start_time, end_time, subject, faculty, room, subject_code
from public.timetable
where year = 1 and branch = 'CSE' and section = 'A' and semester = 1
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ============================================
-- 3rd Semester CSE (2nd Year) -- A, B sections
-- ============================================
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(2, 'CSE', 'A', 3, 'Monday', 1, '08:30:00', '09:20:00', 'Data Structures', 'Prof. Anita S', 'Room 201', 'CS301'),
(2, 'CSE', 'A', 3, 'Monday', 2, '09:25:00', '10:15:00', 'Digital Logic', 'Dr. Vikram P', 'Room 201', 'CS302'),
(2, 'CSE', 'A', 3, 'Monday', 3, '10:35:00', '11:25:00', 'Discrete Mathematics', 'Dr. Suresh R', 'Room 201', 'MA301'),
(2, 'CSE', 'A', 3, 'Monday', 4, '11:30:00', '12:20:00', 'Computer Organization', 'Prof. Arun M', 'Room 201', 'CS303'),
(2, 'CSE', 'A', 3, 'Monday', 5, '13:20:00', '14:10:00', 'Data Structures Lab', 'Prof. Anita S', 'Lab 1', 'CS301L'),
(2, 'CSE', 'A', 3, 'Monday', 6, '14:15:00', '15:05:00', 'Data Structures Lab', 'Prof. Anita S', 'Lab 1', 'CS301L'),
(2, 'CSE', 'A', 3, 'Tuesday', 1, '08:30:00', '09:20:00', 'Digital Logic', 'Dr. Vikram P', 'Room 201', 'CS302'),
(2, 'CSE', 'A', 3, 'Tuesday', 2, '09:25:00', '10:15:00', 'Discrete Mathematics', 'Dr. Suresh R', 'Room 201', 'MA301'),
(2, 'CSE', 'A', 3, 'Tuesday', 3, '10:35:00', '11:25:00', 'Computer Organization', 'Prof. Arun M', 'Room 201', 'CS303'),
(2, 'CSE', 'A', 3, 'Tuesday', 4, '11:30:00', '12:20:00', 'Data Structures', 'Prof. Anita S', 'Room 201', 'CS301'),
(2, 'CSE', 'A', 3, 'Tuesday', 5, '13:20:00', '14:10:00', 'Digital Logic Lab', 'Dr. Vikram P', 'Lab 2', 'CS302L'),
(2, 'CSE', 'A', 3, 'Tuesday', 6, '14:15:00', '15:05:00', 'Digital Logic Lab', 'Dr. Vikram P', 'Lab 2', 'CS302L'),
(2, 'CSE', 'A', 3, 'Wednesday', 1, '08:30:00', '09:20:00', 'Discrete Mathematics', 'Dr. Suresh R', 'Room 201', 'MA301'),
(2, 'CSE', 'A', 3, 'Wednesday', 2, '09:25:00', '10:15:00', 'Computer Organization', 'Prof. Arun M', 'Room 201', 'CS303'),
(2, 'CSE', 'A', 3, 'Wednesday', 3, '10:35:00', '11:25:00', 'Data Structures', 'Prof. Anita S', 'Room 201', 'CS301'),
(2, 'CSE', 'A', 3, 'Wednesday', 4, '11:30:00', '12:20:00', 'Digital Logic', 'Dr. Vikram P', 'Room 201', 'CS302'),
(2, 'CSE', 'A', 3, 'Wednesday', 5, '13:20:00', '14:10:00', 'Computer Org Lab', 'Prof. Arun M', 'Lab 3', 'CS303L'),
(2, 'CSE', 'A', 3, 'Wednesday', 6, '14:15:00', '15:05:00', 'Computer Org Lab', 'Prof. Arun M', 'Lab 3', 'CS303L'),
(2, 'CSE', 'A', 3, 'Thursday', 1, '08:30:00', '09:20:00', 'Computer Organization', 'Prof. Arun M', 'Room 201', 'CS303'),
(2, 'CSE', 'A', 3, 'Thursday', 2, '09:25:00', '10:15:00', 'Data Structures', 'Prof. Anita S', 'Room 201', 'CS301'),
(2, 'CSE', 'A', 3, 'Thursday', 3, '10:35:00', '11:25:00', 'Digital Logic', 'Dr. Vikram P', 'Room 201', 'CS302'),
(2, 'CSE', 'A', 3, 'Thursday', 4, '11:30:00', '12:20:00', 'Discrete Mathematics', 'Dr. Suresh R', 'Room 201', 'MA301'),
(2, 'CSE', 'A', 3, 'Thursday', 5, '13:20:00', '14:10:00', 'Aptitude', 'Prof. Meera N', 'Room 201', 'AP301'),
(2, 'CSE', 'A', 3, 'Thursday', 6, '14:15:00', '15:05:00', 'Aptitude', 'Prof. Meera N', 'Room 201', 'AP301'),
(2, 'CSE', 'A', 3, 'Friday', 1, '08:30:00', '09:20:00', 'Data Structures', 'Prof. Anita S', 'Room 201', 'CS301'),
(2, 'CSE', 'A', 3, 'Friday', 2, '09:25:00', '10:15:00', 'Digital Logic', 'Dr. Vikram P', 'Room 201', 'CS302'),
(2, 'CSE', 'A', 3, 'Friday', 3, '10:35:00', '11:25:00', 'Discrete Mathematics', 'Dr. Suresh R', 'Room 201', 'MA301'),
(2, 'CSE', 'A', 3, 'Friday', 4, '11:30:00', '12:20:00', 'Computer Organization', 'Prof. Arun M', 'Room 201', 'CS303'),
(2, 'CSE', 'A', 3, 'Friday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB301'),
(2, 'CSE', 'A', 3, 'Friday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB301'),
(2, 'CSE', 'A', 3, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Prof. Anita S', 'Room 201', 'MM301'),
(2, 'CSE', 'A', 3, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Prof. Anita S', 'Room 201', 'MM301'),
(2, 'CSE', 'A', 3, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS301'),
(2, 'CSE', 'A', 3, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS301')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- Section B
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code)
select 2, 'CSE', 'B', 3, day, period_number, start_time, end_time, subject, faculty, room, subject_code
from public.timetable
where year = 2 and branch = 'CSE' and section = 'A' and semester = 3
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ============================================
-- 7th Semester CSE (4th Year) -- A, B sections
-- ============================================
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(4, 'CSE', 'A', 7, 'Monday', 1, '08:30:00', '09:20:00', 'Machine Learning', 'Dr. Rajesh K', 'Room 301', 'CS701'),
(4, 'CSE', 'A', 7, 'Monday', 2, '09:25:00', '10:15:00', 'Cloud Computing', 'Prof. Arun M', 'Room 301', 'CS702'),
(4, 'CSE', 'A', 7, 'Monday', 3, '10:35:00', '11:25:00', 'Distributed Systems', 'Dr. Vikram P', 'Room 301', 'CS703'),
(4, 'CSE', 'A', 7, 'Monday', 4, '11:30:00', '12:20:00', 'Software Project Mgmt', 'Prof. Meera N', 'Room 301', 'CS704'),
(4, 'CSE', 'A', 7, 'Monday', 5, '13:20:00', '14:10:00', 'ML Lab', 'Dr. Rajesh K', 'Lab 3', 'CS701L'),
(4, 'CSE', 'A', 7, 'Monday', 6, '14:15:00', '15:05:00', 'ML Lab', 'Dr. Rajesh K', 'Lab 3', 'CS701L'),
(4, 'CSE', 'A', 7, 'Tuesday', 1, '08:30:00', '09:20:00', 'Distributed Systems', 'Dr. Vikram P', 'Room 301', 'CS703'),
(4, 'CSE', 'A', 7, 'Tuesday', 2, '09:25:00', '10:15:00', 'Machine Learning', 'Dr. Rajesh K', 'Room 301', 'CS701'),
(4, 'CSE', 'A', 7, 'Tuesday', 3, '10:35:00', '11:25:00', 'Cloud Computing', 'Prof. Arun M', 'Room 301', 'CS702'),
(4, 'CSE', 'A', 7, 'Tuesday', 4, '11:30:00', '12:20:00', 'Software Project Mgmt', 'Prof. Meera N', 'Room 301', 'CS704'),
(4, 'CSE', 'A', 7, 'Tuesday', 5, '13:20:00', '14:10:00', 'Cloud Lab', 'Prof. Arun M', 'Lab 2', 'CS702L'),
(4, 'CSE', 'A', 7, 'Tuesday', 6, '14:15:00', '15:05:00', 'Cloud Lab', 'Prof. Arun M', 'Lab 2', 'CS702L'),
(4, 'CSE', 'A', 7, 'Wednesday', 1, '08:30:00', '09:20:00', 'Software Project Mgmt', 'Prof. Meera N', 'Room 301', 'CS704'),
(4, 'CSE', 'A', 7, 'Wednesday', 2, '09:25:00', '10:15:00', 'Distributed Systems', 'Dr. Vikram P', 'Room 301', 'CS703'),
(4, 'CSE', 'A', 7, 'Wednesday', 3, '10:35:00', '11:25:00', 'Machine Learning', 'Dr. Rajesh K', 'Room 301', 'CS701'),
(4, 'CSE', 'A', 7, 'Wednesday', 4, '11:30:00', '12:20:00', 'Cloud Computing', 'Prof. Arun M', 'Room 301', 'CS702'),
(4, 'CSE', 'A', 7, 'Wednesday', 5, '13:20:00', '14:10:00', 'Major Project', 'Dr. Rajesh K', 'Lab 1', 'CS705'),
(4, 'CSE', 'A', 7, 'Wednesday', 6, '14:15:00', '15:05:00', 'Major Project', 'Dr. Rajesh K', 'Lab 1', 'CS705'),
(4, 'CSE', 'A', 7, 'Thursday', 1, '08:30:00', '09:20:00', 'Cloud Computing', 'Prof. Arun M', 'Room 301', 'CS702'),
(4, 'CSE', 'A', 7, 'Thursday', 2, '09:25:00', '10:15:00', 'Software Project Mgmt', 'Prof. Meera N', 'Room 301', 'CS704'),
(4, 'CSE', 'A', 7, 'Thursday', 3, '10:35:00', '11:25:00', 'Distributed Systems', 'Dr. Vikram P', 'Room 301', 'CS703'),
(4, 'CSE', 'A', 7, 'Thursday', 4, '11:30:00', '12:20:00', 'Machine Learning', 'Dr. Rajesh K', 'Room 301', 'CS701'),
(4, 'CSE', 'A', 7, 'Thursday', 5, '13:20:00', '14:10:00', 'Distributed Lab', 'Dr. Vikram P', 'Lab 3', 'CS703L'),
(4, 'CSE', 'A', 7, 'Thursday', 6, '14:15:00', '15:05:00', 'Distributed Lab', 'Dr. Vikram P', 'Lab 3', 'CS703L'),
(4, 'CSE', 'A', 7, 'Friday', 1, '08:30:00', '09:20:00', 'Machine Learning', 'Dr. Rajesh K', 'Room 301', 'CS701'),
(4, 'CSE', 'A', 7, 'Friday', 2, '09:25:00', '10:15:00', 'Cloud Computing', 'Prof. Arun M', 'Room 301', 'CS702'),
(4, 'CSE', 'A', 7, 'Friday', 3, '10:35:00', '11:25:00', 'Distributed Systems', 'Dr. Vikram P', 'Room 301', 'CS703'),
(4, 'CSE', 'A', 7, 'Friday', 4, '11:30:00', '12:20:00', 'Software Project Mgmt', 'Prof. Meera N', 'Room 301', 'CS704'),
(4, 'CSE', 'A', 7, 'Friday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB701'),
(4, 'CSE', 'A', 7, 'Friday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB701'),
(4, 'CSE', 'A', 7, 'Saturday', 1, '08:30:00', '09:20:00', 'Seminar', 'Prof. Meera N', 'Seminar Hall', 'CS706'),
(4, 'CSE', 'A', 7, 'Saturday', 2, '09:25:00', '10:15:00', 'Seminar', 'Prof. Meera N', 'Seminar Hall', 'CS706'),
(4, 'CSE', 'A', 7, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS701'),
(4, 'CSE', 'A', 7, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS701')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- Section B
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code)
select 4, 'CSE', 'B', 7, day, period_number, start_time, end_time, subject, faculty, room, subject_code
from public.timetable
where year = 4 and branch = 'CSE' and section = 'A' and semester = 7
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ============================================
-- ECE 1st, 3rd, 5th Semester -- A section
-- ============================================
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(1, 'ECE', 'A', 1, 'Monday', 1, '08:30:00', '09:20:00', 'Basic Electronics', 'Dr. Sneha M', 'Room 102', 'EC101'),
(1, 'ECE', 'A', 1, 'Monday', 2, '09:25:00', '10:15:00', 'Circuit Theory', 'Prof. Ramesh K', 'Room 102', 'EC102'),
(1, 'ECE', 'A', 1, 'Monday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 102', 'MA101'),
(1, 'ECE', 'A', 1, 'Monday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 102', 'EN101'),
(1, 'ECE', 'A', 1, 'Monday', 5, '13:20:00', '14:10:00', 'Basic Electronics Lab', 'Dr. Sneha M', 'Lab 1', 'EC101L'),
(1, 'ECE', 'A', 1, 'Monday', 6, '14:15:00', '15:05:00', 'Basic Electronics Lab', 'Dr. Sneha M', 'Lab 1', 'EC101L'),
(1, 'ECE', 'A', 1, 'Tuesday', 1, '08:30:00', '09:20:00', 'Circuit Theory', 'Prof. Ramesh K', 'Room 102', 'EC102'),
(1, 'ECE', 'A', 1, 'Tuesday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 102', 'MA101'),
(1, 'ECE', 'A', 1, 'Tuesday', 3, '10:35:00', '11:25:00', 'English', 'Prof. Meera N', 'Room 102', 'EN101'),
(1, 'ECE', 'A', 1, 'Tuesday', 4, '11:30:00', '12:20:00', 'Basic Electronics', 'Dr. Sneha M', 'Room 102', 'EC101'),
(1, 'ECE', 'A', 1, 'Tuesday', 5, '13:20:00', '14:10:00', 'Circuit Lab', 'Prof. Ramesh K', 'Lab 2', 'EC102L'),
(1, 'ECE', 'A', 1, 'Tuesday', 6, '14:15:00', '15:05:00', 'Circuit Lab', 'Prof. Ramesh K', 'Lab 2', 'EC102L'),
(1, 'ECE', 'A', 1, 'Wednesday', 1, '08:30:00', '09:20:00', 'Mathematics I', 'Dr. Suresh R', 'Room 102', 'MA101'),
(1, 'ECE', 'A', 1, 'Wednesday', 2, '09:25:00', '10:15:00', 'Basic Electronics', 'Dr. Sneha M', 'Room 102', 'EC101'),
(1, 'ECE', 'A', 1, 'Wednesday', 3, '10:35:00', '11:25:00', 'Circuit Theory', 'Prof. Ramesh K', 'Room 102', 'EC102'),
(1, 'ECE', 'A', 1, 'Wednesday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 102', 'EN101'),
(1, 'ECE', 'A', 1, 'Wednesday', 5, '13:20:00', '14:10:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'ECE', 'A', 1, 'Wednesday', 6, '14:15:00', '15:05:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'ECE', 'A', 1, 'Thursday', 1, '08:30:00', '09:20:00', 'English', 'Prof. Meera N', 'Room 102', 'EN101'),
(1, 'ECE', 'A', 1, 'Thursday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 102', 'MA101'),
(1, 'ECE', 'A', 1, 'Thursday', 3, '10:35:00', '11:25:00', 'Basic Electronics', 'Dr. Sneha M', 'Room 102', 'EC101'),
(1, 'ECE', 'A', 1, 'Thursday', 4, '11:30:00', '12:20:00', 'Circuit Theory', 'Prof. Ramesh K', 'Room 102', 'EC102'),
(1, 'ECE', 'A', 1, 'Thursday', 5, '13:20:00', '14:10:00', 'Workshop', 'Prof. Arun M', 'Workshop', 'WS101'),
(1, 'ECE', 'A', 1, 'Thursday', 6, '14:15:00', '15:05:00', 'Workshop', 'Prof. Arun M', 'Workshop', 'WS101'),
(1, 'ECE', 'A', 1, 'Friday', 1, '08:30:00', '09:20:00', 'Basic Electronics', 'Dr. Sneha M', 'Room 102', 'EC101'),
(1, 'ECE', 'A', 1, 'Friday', 2, '09:25:00', '10:15:00', 'Circuit Theory', 'Prof. Ramesh K', 'Room 102', 'EC102'),
(1, 'ECE', 'A', 1, 'Friday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 102', 'MA101'),
(1, 'ECE', 'A', 1, 'Friday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 102', 'EN101'),
(1, 'ECE', 'A', 1, 'Friday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'ECE', 'A', 1, 'Friday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'ECE', 'A', 1, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Dr. Sneha M', 'Room 102', 'MM101'),
(1, 'ECE', 'A', 1, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Dr. Sneha M', 'Room 102', 'MM101'),
(1, 'ECE', 'A', 1, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'ECE', 'A', 1, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS101')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ECE 3rd Sem
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(2, 'ECE', 'A', 3, 'Monday', 1, '08:30:00', '09:20:00', 'Signals & Systems', 'Dr. Sneha M', 'Room 202', 'EC301'),
(2, 'ECE', 'A', 3, 'Monday', 2, '09:25:00', '10:15:00', 'Analog Circuits', 'Prof. Ramesh K', 'Room 202', 'EC302'),
(2, 'ECE', 'A', 3, 'Monday', 3, '10:35:00', '11:25:00', 'Electromagnetic Theory', 'Dr. Vikram P', 'Room 202', 'EC303'),
(2, 'ECE', 'A', 3, 'Monday', 4, '11:30:00', '12:20:00', 'Mathematics III', 'Dr. Suresh R', 'Room 202', 'MA301'),
(2, 'ECE', 'A', 3, 'Monday', 5, '13:20:00', '14:10:00', 'Signals Lab', 'Dr. Sneha M', 'Lab 1', 'EC301L'),
(2, 'ECE', 'A', 3, 'Monday', 6, '14:15:00', '15:05:00', 'Signals Lab', 'Dr. Sneha M', 'Lab 1', 'EC301L'),
(2, 'ECE', 'A', 3, 'Tuesday', 1, '08:30:00', '09:20:00', 'Analog Circuits', 'Prof. Ramesh K', 'Room 202', 'EC302'),
(2, 'ECE', 'A', 3, 'Tuesday', 2, '09:25:00', '10:15:00', 'Electromagnetic Theory', 'Dr. Vikram P', 'Room 202', 'EC303'),
(2, 'ECE', 'A', 3, 'Tuesday', 3, '10:35:00', '11:25:00', 'Mathematics III', 'Dr. Suresh R', 'Room 202', 'MA301'),
(2, 'ECE', 'A', 3, 'Tuesday', 4, '11:30:00', '12:20:00', 'Signals & Systems', 'Dr. Sneha M', 'Room 202', 'EC301'),
(2, 'ECE', 'A', 3, 'Tuesday', 5, '13:20:00', '14:10:00', 'Analog Lab', 'Prof. Ramesh K', 'Lab 2', 'EC302L'),
(2, 'ECE', 'A', 3, 'Tuesday', 6, '14:15:00', '15:05:00', 'Analog Lab', 'Prof. Ramesh K', 'Lab 2', 'EC302L'),
(2, 'ECE', 'A', 3, 'Wednesday', 1, '08:30:00', '09:20:00', 'Mathematics III', 'Dr. Suresh R', 'Room 202', 'MA301'),
(2, 'ECE', 'A', 3, 'Wednesday', 2, '09:25:00', '10:15:00', 'Signals & Systems', 'Dr. Sneha M', 'Room 202', 'EC301'),
(2, 'ECE', 'A', 3, 'Wednesday', 3, '10:35:00', '11:25:00', 'Analog Circuits', 'Prof. Ramesh K', 'Room 202', 'EC302'),
(2, 'ECE', 'A', 3, 'Wednesday', 4, '11:30:00', '12:20:00', 'Electromagnetic Theory', 'Dr. Vikram P', 'Room 202', 'EC303'),
(2, 'ECE', 'A', 3, 'Wednesday', 5, '13:20:00', '14:10:00', 'EM Theory Lab', 'Dr. Vikram P', 'Lab 3', 'EC303L'),
(2, 'ECE', 'A', 3, 'Wednesday', 6, '14:15:00', '15:05:00', 'EM Theory Lab', 'Dr. Vikram P', 'Lab 3', 'EC303L'),
(2, 'ECE', 'A', 3, 'Thursday', 1, '08:30:00', '09:20:00', 'Electromagnetic Theory', 'Dr. Vikram P', 'Room 202', 'EC303'),
(2, 'ECE', 'A', 3, 'Thursday', 2, '09:25:00', '10:15:00', 'Mathematics III', 'Dr. Suresh R', 'Room 202', 'MA301'),
(2, 'ECE', 'A', 3, 'Thursday', 3, '10:35:00', '11:25:00', 'Signals & Systems', 'Dr. Sneha M', 'Room 202', 'EC301'),
(2, 'ECE', 'A', 3, 'Thursday', 4, '11:30:00', '12:20:00', 'Analog Circuits', 'Prof. Ramesh K', 'Room 202', 'EC302'),
(2, 'ECE', 'A', 3, 'Thursday', 5, '13:20:00', '14:10:00', 'Aptitude', 'Prof. Meera N', 'Room 202', 'AP301'),
(2, 'ECE', 'A', 3, 'Thursday', 6, '14:15:00', '15:05:00', 'Aptitude', 'Prof. Meera N', 'Room 202', 'AP301'),
(2, 'ECE', 'A', 3, 'Friday', 1, '08:30:00', '09:20:00', 'Signals & Systems', 'Dr. Sneha M', 'Room 202', 'EC301'),
(2, 'ECE', 'A', 3, 'Friday', 2, '09:25:00', '10:15:00', 'Analog Circuits', 'Prof. Ramesh K', 'Room 202', 'EC302'),
(2, 'ECE', 'A', 3, 'Friday', 3, '10:35:00', '11:25:00', 'Electromagnetic Theory', 'Dr. Vikram P', 'Room 202', 'EC303'),
(2, 'ECE', 'A', 3, 'Friday', 4, '11:30:00', '12:20:00', 'Mathematics III', 'Dr. Suresh R', 'Room 202', 'MA301'),
(2, 'ECE', 'A', 3, 'Friday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB301'),
(2, 'ECE', 'A', 3, 'Friday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB301'),
(2, 'ECE', 'A', 3, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Dr. Sneha M', 'Room 202', 'MM301'),
(2, 'ECE', 'A', 3, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Dr. Sneha M', 'Room 202', 'MM301'),
(2, 'ECE', 'A', 3, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS301'),
(2, 'ECE', 'A', 3, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS301')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ECE 5th Sem
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(3, 'ECE', 'A', 5, 'Monday', 1, '08:30:00', '09:20:00', 'Microprocessors', 'Dr. Sneha M', 'Room 203', 'EC501'),
(3, 'ECE', 'A', 5, 'Monday', 2, '09:25:00', '10:15:00', 'Communication Systems', 'Prof. Ramesh K', 'Room 203', 'EC502'),
(3, 'ECE', 'A', 5, 'Monday', 3, '10:35:00', '11:25:00', 'Control Systems', 'Dr. Vikram P', 'Room 203', 'EC503'),
(3, 'ECE', 'A', 5, 'Monday', 4, '11:30:00', '12:20:00', 'Digital Signal Processing', 'Prof. Arun M', 'Room 203', 'EC504'),
(3, 'ECE', 'A', 5, 'Monday', 5, '13:20:00', '14:10:00', 'Microprocessor Lab', 'Dr. Sneha M', 'Lab 3', 'EC501L'),
(3, 'ECE', 'A', 5, 'Monday', 6, '14:15:00', '15:05:00', 'Microprocessor Lab', 'Dr. Sneha M', 'Lab 3', 'EC501L'),
(3, 'ECE', 'A', 5, 'Tuesday', 1, '08:30:00', '09:20:00', 'Communication Systems', 'Prof. Ramesh K', 'Room 203', 'EC502'),
(3, 'ECE', 'A', 5, 'Tuesday', 2, '09:25:00', '10:15:00', 'Control Systems', 'Dr. Vikram P', 'Room 203', 'EC503'),
(3, 'ECE', 'A', 5, 'Tuesday', 3, '10:35:00', '11:25:00', 'Digital Signal Processing', 'Prof. Arun M', 'Room 203', 'EC504'),
(3, 'ECE', 'A', 5, 'Tuesday', 4, '11:30:00', '12:20:00', 'Microprocessors', 'Dr. Sneha M', 'Room 203', 'EC501'),
(3, 'ECE', 'A', 5, 'Tuesday', 5, '13:20:00', '14:10:00', 'Comm Systems Lab', 'Prof. Ramesh K', 'Lab 2', 'EC502L'),
(3, 'ECE', 'A', 5, 'Tuesday', 6, '14:15:00', '15:05:00', 'Comm Systems Lab', 'Prof. Ramesh K', 'Lab 2', 'EC502L'),
(3, 'ECE', 'A', 5, 'Wednesday', 1, '08:30:00', '09:20:00', 'Control Systems', 'Dr. Vikram P', 'Room 203', 'EC503'),
(3, 'ECE', 'A', 5, 'Wednesday', 2, '09:25:00', '10:15:00', 'Communication Systems', 'Prof. Ramesh K', 'Room 203', 'EC502'),
(3, 'ECE', 'A', 5, 'Wednesday', 3, '10:35:00', '11:25:00', 'Microprocessors', 'Dr. Sneha M', 'Room 203', 'EC501'),
(3, 'ECE', 'A', 5, 'Wednesday', 4, '11:30:00', '12:20:00', 'Digital Signal Processing', 'Prof. Arun M', 'Room 203', 'EC504'),
(3, 'ECE', 'A', 5, 'Wednesday', 5, '13:20:00', '14:10:00', 'DSP Lab', 'Prof. Arun M', 'Lab 3', 'EC504L'),
(3, 'ECE', 'A', 5, 'Wednesday', 6, '14:15:00', '15:05:00', 'DSP Lab', 'Prof. Arun M', 'Lab 3', 'EC504L'),
(3, 'ECE', 'A', 5, 'Thursday', 1, '08:30:00', '09:20:00', 'Digital Signal Processing', 'Prof. Arun M', 'Room 203', 'EC504'),
(3, 'ECE', 'A', 5, 'Thursday', 2, '09:25:00', '10:15:00', 'Microprocessors', 'Dr. Sneha M', 'Room 203', 'EC501'),
(3, 'ECE', 'A', 5, 'Thursday', 3, '10:35:00', '11:25:00', 'Communication Systems', 'Prof. Ramesh K', 'Room 203', 'EC502'),
(3, 'ECE', 'A', 5, 'Thursday', 4, '11:30:00', '12:20:00', 'Control Systems', 'Dr. Vikram P', 'Room 203', 'EC503'),
(3, 'ECE', 'A', 5, 'Thursday', 5, '13:20:00', '14:10:00', 'Aptitude', 'Prof. Meera N', 'Room 203', 'AP301'),
(3, 'ECE', 'A', 5, 'Thursday', 6, '14:15:00', '15:05:00', 'Aptitude', 'Prof. Meera N', 'Room 203', 'AP301'),
(3, 'ECE', 'A', 5, 'Friday', 1, '08:30:00', '09:20:00', 'Microprocessors', 'Dr. Sneha M', 'Room 203', 'EC501'),
(3, 'ECE', 'A', 5, 'Friday', 2, '09:25:00', '10:15:00', 'Communication Systems', 'Prof. Ramesh K', 'Room 203', 'EC502'),
(3, 'ECE', 'A', 5, 'Friday', 3, '10:35:00', '11:25:00', 'Control Systems', 'Dr. Vikram P', 'Room 203', 'EC503'),
(3, 'ECE', 'A', 5, 'Friday', 4, '11:30:00', '12:20:00', 'Digital Signal Processing', 'Prof. Arun M', 'Room 203', 'EC504'),
(3, 'ECE', 'A', 5, 'Friday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB501'),
(3, 'ECE', 'A', 5, 'Friday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB501'),
(3, 'ECE', 'A', 5, 'Saturday', 1, '08:30:00', '09:20:00', 'Seminar', 'Prof. Meera N', 'Seminar Hall', 'CS706'),
(3, 'ECE', 'A', 5, 'Saturday', 2, '09:25:00', '10:15:00', 'Seminar', 'Prof. Meera N', 'Seminar Hall', 'CS706'),
(3, 'ECE', 'A', 5, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS501'),
(3, 'ECE', 'A', 5, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS501')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ============================================
-- Other branches 1st Semester -- A section
-- ============================================
insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(1, 'MECH', 'A', 1, 'Monday', 1, '08:30:00', '09:20:00', 'Engineering Drawing', 'Prof. Arun M', 'Room 103', 'ME101'),
(1, 'MECH', 'A', 1, 'Monday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 103', 'MA101'),
(1, 'MECH', 'A', 1, 'Monday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 103', 'PH101'),
(1, 'MECH', 'A', 1, 'Monday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 103', 'EN101'),
(1, 'MECH', 'A', 1, 'Monday', 5, '13:20:00', '14:10:00', 'Workshop', 'Prof. Arun M', 'Workshop', 'WS101'),
(1, 'MECH', 'A', 1, 'Monday', 6, '14:15:00', '15:05:00', 'Workshop', 'Prof. Arun M', 'Workshop', 'WS101'),
(1, 'MECH', 'A', 1, 'Tuesday', 1, '08:30:00', '09:20:00', 'Mathematics I', 'Dr. Suresh R', 'Room 103', 'MA101'),
(1, 'MECH', 'A', 1, 'Tuesday', 2, '09:25:00', '10:15:00', 'Physics', 'Prof. Lakshmi P', 'Room 103', 'PH101'),
(1, 'MECH', 'A', 1, 'Tuesday', 3, '10:35:00', '11:25:00', 'English', 'Prof. Meera N', 'Room 103', 'EN101'),
(1, 'MECH', 'A', 1, 'Tuesday', 4, '11:30:00', '12:20:00', 'Engineering Drawing', 'Prof. Arun M', 'Room 103', 'ME101'),
(1, 'MECH', 'A', 1, 'Tuesday', 5, '13:20:00', '14:10:00', 'Workshop Lab', 'Prof. Arun M', 'Workshop', 'WS101L'),
(1, 'MECH', 'A', 1, 'Tuesday', 6, '14:15:00', '15:05:00', 'Workshop Lab', 'Prof. Arun M', 'Workshop', 'WS101L'),
(1, 'MECH', 'A', 1, 'Wednesday', 1, '08:30:00', '09:20:00', 'English', 'Prof. Meera N', 'Room 103', 'EN101'),
(1, 'MECH', 'A', 1, 'Wednesday', 2, '09:25:00', '10:15:00', 'Engineering Drawing', 'Prof. Arun M', 'Room 103', 'ME101'),
(1, 'MECH', 'A', 1, 'Wednesday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 103', 'MA101'),
(1, 'MECH', 'A', 1, 'Wednesday', 4, '11:30:00', '12:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 103', 'PH101'),
(1, 'MECH', 'A', 1, 'Wednesday', 5, '13:20:00', '14:10:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'MECH', 'A', 1, 'Wednesday', 6, '14:15:00', '15:05:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'MECH', 'A', 1, 'Thursday', 1, '08:30:00', '09:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 103', 'PH101'),
(1, 'MECH', 'A', 1, 'Thursday', 2, '09:25:00', '10:15:00', 'English', 'Prof. Meera N', 'Room 103', 'EN101'),
(1, 'MECH', 'A', 1, 'Thursday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 103', 'MA101'),
(1, 'MECH', 'A', 1, 'Thursday', 4, '11:30:00', '12:20:00', 'Engineering Drawing', 'Prof. Arun M', 'Room 103', 'ME101'),
(1, 'MECH', 'A', 1, 'Thursday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'MECH', 'A', 1, 'Thursday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'MECH', 'A', 1, 'Friday', 1, '08:30:00', '09:20:00', 'Engineering Drawing', 'Prof. Arun M', 'Room 103', 'ME101'),
(1, 'MECH', 'A', 1, 'Friday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 103', 'MA101'),
(1, 'MECH', 'A', 1, 'Friday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 103', 'PH101'),
(1, 'MECH', 'A', 1, 'Friday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 103', 'EN101'),
(1, 'MECH', 'A', 1, 'Friday', 5, '13:20:00', '14:10:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'MECH', 'A', 1, 'Friday', 6, '14:15:00', '15:05:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'MECH', 'A', 1, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Prof. Arun M', 'Room 103', 'MM101'),
(1, 'MECH', 'A', 1, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Prof. Arun M', 'Room 103', 'MM101'),
(1, 'MECH', 'A', 1, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'MECH', 'A', 1, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS101')
on conflict (year, branch, section, semester, day, period_number) do nothing;

insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(1, 'CIVIL', 'A', 1, 'Monday', 1, '08:30:00', '09:20:00', 'Engineering Mechanics', 'Prof. Arun M', 'Room 104', 'CE101'),
(1, 'CIVIL', 'A', 1, 'Monday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 104', 'MA101'),
(1, 'CIVIL', 'A', 1, 'Monday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 104', 'PH101'),
(1, 'CIVIL', 'A', 1, 'Monday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 104', 'EN101'),
(1, 'CIVIL', 'A', 1, 'Monday', 5, '13:20:00', '14:10:00', 'Surveying Lab', 'Prof. Arun M', 'Lab 1', 'CE101L'),
(1, 'CIVIL', 'A', 1, 'Monday', 6, '14:15:00', '15:05:00', 'Surveying Lab', 'Prof. Arun M', 'Lab 1', 'CE101L'),
(1, 'CIVIL', 'A', 1, 'Tuesday', 1, '08:30:00', '09:20:00', 'Mathematics I', 'Dr. Suresh R', 'Room 104', 'MA101'),
(1, 'CIVIL', 'A', 1, 'Tuesday', 2, '09:25:00', '10:15:00', 'Physics', 'Prof. Lakshmi P', 'Room 104', 'PH101'),
(1, 'CIVIL', 'A', 1, 'Tuesday', 3, '10:35:00', '11:25:00', 'English', 'Prof. Meera N', 'Room 104', 'EN101'),
(1, 'CIVIL', 'A', 1, 'Tuesday', 4, '11:30:00', '12:20:00', 'Engineering Mechanics', 'Prof. Arun M', 'Room 104', 'CE101'),
(1, 'CIVIL', 'A', 1, 'Tuesday', 5, '13:20:00', '14:10:00', 'Surveying Lab', 'Prof. Arun M', 'Lab 1', 'CE101L'),
(1, 'CIVIL', 'A', 1, 'Tuesday', 6, '14:15:00', '15:05:00', 'Surveying Lab', 'Prof. Arun M', 'Lab 1', 'CE101L'),
(1, 'CIVIL', 'A', 1, 'Wednesday', 1, '08:30:00', '09:20:00', 'English', 'Prof. Meera N', 'Room 104', 'EN101'),
(1, 'CIVIL', 'A', 1, 'Wednesday', 2, '09:25:00', '10:15:00', 'Engineering Mechanics', 'Prof. Arun M', 'Room 104', 'CE101'),
(1, 'CIVIL', 'A', 1, 'Wednesday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 104', 'MA101'),
(1, 'CIVIL', 'A', 1, 'Wednesday', 4, '11:30:00', '12:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 104', 'PH101'),
(1, 'CIVIL', 'A', 1, 'Wednesday', 5, '13:20:00', '14:10:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'CIVIL', 'A', 1, 'Wednesday', 6, '14:15:00', '15:05:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'CIVIL', 'A', 1, 'Thursday', 1, '08:30:00', '09:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 104', 'PH101'),
(1, 'CIVIL', 'A', 1, 'Thursday', 2, '09:25:00', '10:15:00', 'English', 'Prof. Meera N', 'Room 104', 'EN101'),
(1, 'CIVIL', 'A', 1, 'Thursday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 104', 'MA101'),
(1, 'CIVIL', 'A', 1, 'Thursday', 4, '11:30:00', '12:20:00', 'Engineering Mechanics', 'Prof. Arun M', 'Room 104', 'CE101'),
(1, 'CIVIL', 'A', 1, 'Thursday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'CIVIL', 'A', 1, 'Thursday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'CIVIL', 'A', 1, 'Friday', 1, '08:30:00', '09:20:00', 'Engineering Mechanics', 'Prof. Arun M', 'Room 104', 'CE101'),
(1, 'CIVIL', 'A', 1, 'Friday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 104', 'MA101'),
(1, 'CIVIL', 'A', 1, 'Friday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 104', 'PH101'),
(1, 'CIVIL', 'A', 1, 'Friday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 104', 'EN101'),
(1, 'CIVIL', 'A', 1, 'Friday', 5, '13:20:00', '14:10:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'CIVIL', 'A', 1, 'Friday', 6, '14:15:00', '15:05:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'CIVIL', 'A', 1, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Prof. Arun M', 'Room 104', 'MM101'),
(1, 'CIVIL', 'A', 1, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Prof. Arun M', 'Room 104', 'MM101'),
(1, 'CIVIL', 'A', 1, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'CIVIL', 'A', 1, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS101')
on conflict (year, branch, section, semester, day, period_number) do nothing;

insert into public.timetable (year, branch, section, semester, day, period_number, start_time, end_time, subject, faculty, room, subject_code) values
(1, 'ISE', 'A', 1, 'Monday', 1, '08:30:00', '09:20:00', 'Information Systems', 'Prof. Anita S', 'Room 105', 'IS101'),
(1, 'ISE', 'A', 1, 'Monday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 105', 'MA101'),
(1, 'ISE', 'A', 1, 'Monday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 105', 'PH101'),
(1, 'ISE', 'A', 1, 'Monday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 105', 'EN101'),
(1, 'ISE', 'A', 1, 'Monday', 5, '13:20:00', '14:10:00', 'IS Lab', 'Prof. Anita S', 'Lab 3', 'IS101L'),
(1, 'ISE', 'A', 1, 'Monday', 6, '14:15:00', '15:05:00', 'IS Lab', 'Prof. Anita S', 'Lab 3', 'IS101L'),
(1, 'ISE', 'A', 1, 'Tuesday', 1, '08:30:00', '09:20:00', 'Mathematics I', 'Dr. Suresh R', 'Room 105', 'MA101'),
(1, 'ISE', 'A', 1, 'Tuesday', 2, '09:25:00', '10:15:00', 'Physics', 'Prof. Lakshmi P', 'Room 105', 'PH101'),
(1, 'ISE', 'A', 1, 'Tuesday', 3, '10:35:00', '11:25:00', 'English', 'Prof. Meera N', 'Room 105', 'EN101'),
(1, 'ISE', 'A', 1, 'Tuesday', 4, '11:30:00', '12:20:00', 'Information Systems', 'Prof. Anita S', 'Room 105', 'IS101'),
(1, 'ISE', 'A', 1, 'Tuesday', 5, '13:20:00', '14:10:00', 'IS Lab', 'Prof. Anita S', 'Lab 3', 'IS101L'),
(1, 'ISE', 'A', 1, 'Tuesday', 6, '14:15:00', '15:05:00', 'IS Lab', 'Prof. Anita S', 'Lab 3', 'IS101L'),
(1, 'ISE', 'A', 1, 'Wednesday', 1, '08:30:00', '09:20:00', 'English', 'Prof. Meera N', 'Room 105', 'EN101'),
(1, 'ISE', 'A', 1, 'Wednesday', 2, '09:25:00', '10:15:00', 'Information Systems', 'Prof. Anita S', 'Room 105', 'IS101'),
(1, 'ISE', 'A', 1, 'Wednesday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 105', 'MA101'),
(1, 'ISE', 'A', 1, 'Wednesday', 4, '11:30:00', '12:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 105', 'PH101'),
(1, 'ISE', 'A', 1, 'Wednesday', 5, '13:20:00', '14:10:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'ISE', 'A', 1, 'Wednesday', 6, '14:15:00', '15:05:00', 'Physics Lab', 'Prof. Lakshmi P', 'Lab 2', 'PH101L'),
(1, 'ISE', 'A', 1, 'Thursday', 1, '08:30:00', '09:20:00', 'Physics', 'Prof. Lakshmi P', 'Room 105', 'PH101'),
(1, 'ISE', 'A', 1, 'Thursday', 2, '09:25:00', '10:15:00', 'English', 'Prof. Meera N', 'Room 105', 'EN101'),
(1, 'ISE', 'A', 1, 'Thursday', 3, '10:35:00', '11:25:00', 'Mathematics I', 'Dr. Suresh R', 'Room 105', 'MA101'),
(1, 'ISE', 'A', 1, 'Thursday', 4, '11:30:00', '12:20:00', 'Information Systems', 'Prof. Anita S', 'Room 105', 'IS101'),
(1, 'ISE', 'A', 1, 'Thursday', 5, '13:20:00', '14:10:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'ISE', 'A', 1, 'Thursday', 6, '14:15:00', '15:05:00', 'Library', 'Librarian', 'Library', 'LB101'),
(1, 'ISE', 'A', 1, 'Friday', 1, '08:30:00', '09:20:00', 'Information Systems', 'Prof. Anita S', 'Room 105', 'IS101'),
(1, 'ISE', 'A', 1, 'Friday', 2, '09:25:00', '10:15:00', 'Mathematics I', 'Dr. Suresh R', 'Room 105', 'MA101'),
(1, 'ISE', 'A', 1, 'Friday', 3, '10:35:00', '11:25:00', 'Physics', 'Prof. Lakshmi P', 'Room 105', 'PH101'),
(1, 'ISE', 'A', 1, 'Friday', 4, '11:30:00', '12:20:00', 'English', 'Prof. Meera N', 'Room 105', 'EN101'),
(1, 'ISE', 'A', 1, 'Friday', 5, '13:20:00', '14:10:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'ISE', 'A', 1, 'Friday', 6, '14:15:00', '15:05:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'ISE', 'A', 1, 'Saturday', 1, '08:30:00', '09:20:00', 'Mentor Meeting', 'Prof. Anita S', 'Room 105', 'MM101'),
(1, 'ISE', 'A', 1, 'Saturday', 2, '09:25:00', '10:15:00', 'Mentor Meeting', 'Prof. Anita S', 'Room 105', 'MM101'),
(1, 'ISE', 'A', 1, 'Saturday', 3, '10:35:00', '11:25:00', 'Self Study', '-', 'Library', 'SS101'),
(1, 'ISE', 'A', 1, 'Saturday', 4, '11:30:00', '12:20:00', 'Self Study', '-', 'Library', 'SS101')
on conflict (year, branch, section, semester, day, period_number) do nothing;

-- ============================================
-- DONE
-- ============================================
-- Verify: select year, branch, section, semester, count(*) from public.timetable group by 1,2,3,4 order by 1,2,3,4;
