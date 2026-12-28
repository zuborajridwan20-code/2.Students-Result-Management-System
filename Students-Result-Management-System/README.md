# Student Result Management System

A modern, responsive, browser-based Student Result Management System built with HTML5, CSS3 and Vanilla JavaScript.

## Main Features
- Add, edit, view and delete student records
- Store student name, ID, class/department and academic session
- Add multiple subjects and enter marks from 0 to 100
- Automatically calculate total marks, average, GPA, grade and pass/fail status
- Search by student name, student ID or class
- Filter records by class
- Dashboard statistics: total students, results entered, average GPA and pass rate
- Export result records to CSV
- View and print an individual student result
- Save records in browser Local Storage
- Responsive interface for desktop, tablet and mobile

## Technologies
- HTML5 — page structure
- CSS3 — layout, responsive styling and visual design
- JavaScript — application logic and result calculation
- Local Storage — browser-based data persistence

## Project Structure
```text
Students-Result-Management-System/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── results.js
│   └── storage.js
└── README.md
```

## Run the Project
1. Download or clone this repository.
2. Keep the folder structure unchanged.
3. Open `index.html` in a modern browser.
4. Click **Add Student** and enter student information and subject marks.

No installation or build tool is required.

## Demonstration Grading Scale
- 80–100: A+ (GPA 5.00)
- 70–79: A (GPA 4.00)
- 60–69: A- (GPA 3.50)
- 50–59: B (GPA 3.00)
- 40–49: C (GPA 2.00)
- 33–39: D (GPA 1.00)
- Below 33: F (Fail)

**Note:** This is a simple demonstration grading scale. Adjust it to match the official grading policy of your institution.

## Data and Privacy
Student records are saved only in the current browser's Local Storage. They are not automatically synchronized across devices or users. Export CSV backups to keep a separate copy. Avoid entering sensitive real student information into a public demonstration deployment.
