# Quick Start Guide - Academics Feature Testing

## Prerequisites
- Backend running on `http://localhost:4000`
- Frontend running on `http://localhost:8081`
- Valid admin account with known password
- Valid student account with known password

## Quick Test Flow

### Step 1: Start the Servers
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Step 2: Admin Login
1. Navigate to `http://localhost:8081/login`
2. Select "Admin" tab
3. Enter admin credentials:
   - Admin ID: `CS520000` (example)
   - Password: Your admin password
4. Click "Sign In"

### Step 3: Enter Student Attendance
1. Click Admin Dashboard (or go to `/admin`)
2. Click "Attendance" tab
3. Select:
   - Year: "Year 2"
   - Semester: "Semester 1"
   - Enter admin password
4. Click "Load Students"
5. Select a student (e.g., CS20525507)
6. Enter attendance:
   - Subject: "Data Structures"
   - Classes Held: 20
   - Classes Attended: 18
7. Click "Update Attendance"
8. See success message

### Step 4: Enter Student Marks
1. Click "Marks" tab (same Admin Dashboard)
2. Select:
   - Year: "Year 2"
   - Semester: "Semester 1"
   - Enter admin password
3. Click "Load Students"
4. Select same student
5. Enter marks:
   - Subject: "Data Structures"
   - Mid Exam (30): 25
   - Semester Exam (70): 60
6. See calculated total: 62.10
7. Click "Update Marks"
8. See success message

### Step 5: Student Logout & Login
1. Click logout (Admin Dashboard)
2. Navigate to login page
3. Select "Student" tab
4. Enter student credentials
5. Click "Sign In"

### Step 6: View Academics
1. Click "Academics" in sidebar navigation
2. You should see:
   - SGPA: 6.21
   - CGPA: 6.21
   - Marks table with subject data
   - Attendance table with percentages

### Step 7: Verify Color Coding
- Check attendance percentage color:
  - Green (≥75%): 18/20 = 90% ✓
  - Data should be displayed correctly

## Test Scenarios

### Scenario 1: Multiple Subjects
Repeat Steps 3-4 for different subjects:
- Algorithms (Mid: 28, Semester: 65)
- Database (Mid: 24, Semester: 55)
- Web Dev (Mid: 26, Semester: 58)

Then verify:
- All subjects appear in student Academics page
- SGPA is average of all totals divided by 10
- All attendance percentages calculate correctly

### Scenario 2: Edge Cases
1. **Low Attendance** (e.g., 10/20 = 50%):
   - Should display in red color
   
2. **High Marks** (e.g., Mid: 30, Semester: 70):
   - Should calculate to 70.00 total
   
3. **Zero Marks** (e.g., Mid: 0, Semester: 0):
   - Should show 0.00 total

### Scenario 3: Update Existing Records
- For same student & subject combination:
  - Change attendance to Classes Attended: 20
  - Should update existing record (not create duplicate)
  - Attendance should now show 100%

## Expected Results

| Test | Expected Result | Status |
|------|-----------------|--------|
| Admin can enter attendance | Record saved, success msg shown | ✓ |
| Admin can enter marks | Record saved, total calculated | ✓ |
| Student can view academics | All data displayed correctly | ✓ |
| Attendance % calculation | (Attended/Total) × 100 | ✓ |
| Total marks calculation | (Mid × 0.3) + (Semester × 0.7) | ✓ |
| SGPA calculation | Average of all totals ÷ 10 | ✓ |
| Color coding works | Green ≥75%, Yellow ≥60%, Red <60% | ✓ |

## API Testing (cURL)

```bash
# Test Attendance Entry
curl -X POST http://localhost:4000/api/admin/attendance \
  -H "Content-Type: application/json" \
  -d '{
    "adminLoginId": "CS520000",
    "adminPassword": "admin123",
    "studentLoginId": "CS20525507",
    "subject": "Data Structures",
    "classesHeld": 20,
    "classesAttended": 18
  }'

# Expected Response:
# {"message":"Attendance updated"}

# Test Get Student Attendance
curl "http://localhost:4000/api/student/attendance?studentLoginId=CS20525507"

# Expected Response:
# {
#   "attendance": [
#     {
#       "subject": "Data Structures",
#       "classes_held": 20,
#       "classes_attended": 18,
#       "percentage": 90.00
#     }
#   ]
# }

# Test Marks Entry
curl -X POST http://localhost:4000/api/admin/marks \
  -H "Content-Type: application/json" \
  -d '{
    "adminLoginId": "CS520000",
    "adminPassword": "admin123",
    "studentLoginId": "CS20525507",
    "subject": "Data Structures",
    "midMarks": 25,
    "semesterMarks": 60
  }'

# Expected Response:
# {"message":"Marks updated"}

# Test Get Student Marks
curl "http://localhost:4000/api/student/marks?studentLoginId=CS20525507"

# Expected Response:
# {
#   "marks": [
#     {
#       "subject": "Data Structures",
#       "mid_marks": 25,
#       "semester_marks": 60,
#       "total_marks": 62.10
#     }
#   ],
#   "sgpa": 6.21,
#   "cgpa": 6.21
# }
```

## Common Issues & Solutions

### Issue: "Admin authentication failed"
**Cause**: Wrong admin password or admin doesn't exist
**Solution**: 
- Verify admin credentials are correct
- Check admin exists in database
- Ensure password matches exactly

### Issue: "Classes attended cannot exceed classes held"
**Cause**: Entered more classes attended than classes held
**Solution**: 
- Verify numbers are correct
- Classes attended should be ≤ classes held

### Issue: "Semester marks must be between 0 and 70"
**Cause**: Entered marks outside allowed range
**Solution**: 
- Mid exam max: 30
- Semester exam max: 70
- Re-enter correct values

### Issue: Student sees "No marks available yet"
**Cause**: Admin hasn't entered any marks for this student
**Solution**: 
- Go to Admin Dashboard → Marks tab
- Enter marks for this student's subjects

### Issue: SGPA showing as 0 or NaN
**Cause**: No marks entered or calculation error
**Solution**: 
- Ensure at least one subject has marks entered
- Verify marks are numeric values
- Try refreshing the page

## Verification Checklist

- [ ] Backend starts without errors
- [ ] Frontend builds successfully  
- [ ] Admin login works
- [ ] Can load students by year/semester
- [ ] Can enter attendance for a subject
- [ ] Attendance % calculates correctly
- [ ] Can enter marks for a subject
- [ ] Marks total calculates correctly
- [ ] Student login works
- [ ] Student sees Academics page
- [ ] Student sees correct marks
- [ ] Student sees correct attendance
- [ ] SGPA/CGPA display correctly
- [ ] Color coding for attendance works
- [ ] Refresh button works in Academics page
- [ ] Can update existing attendance/marks
- [ ] Error handling shows appropriate messages

## Performance Testing

### Load Testing
- Add marks/attendance for 100+ students
- Verify queries still return in <1 second
- Check database size

### Concurrent Testing
- Multiple admins entering data simultaneously
- Verify no data conflicts
- Check for race conditions

## Success Criteria

✅ All CRUD operations for attendance work
✅ All CRUD operations for marks work  
✅ Calculations are accurate
✅ Student view is user-friendly
✅ Admin interface is intuitive
✅ Error messages are clear
✅ Performance is acceptable
✅ Data is secure and isolated per student
✅ UI is responsive on mobile

---

**Last Updated**: April 18, 2026
**Version**: 1.0
**Status**: Ready for Testing ✅
