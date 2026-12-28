// Result and grading calculations.
function calculateResult(subjects) {
  const validSubjects = subjects.filter(subject =>
    subject.name.trim() !== "" &&
    subject.marks !== "" &&
    Number.isFinite(Number(subject.marks))
  );
  const total = validSubjects.reduce((sum, subject) => sum + Number(subject.marks), 0);
  const failed = validSubjects.some(subject => Number(subject.marks) < 33);
  const average = validSubjects.length ? total / validSubjects.length : 0;

  let gpa = 0;
  let grade = "F";
  if (validSubjects.length && !failed) {
    if (average >= 80) [gpa, grade] = [5.00, "A+"];
    else if (average >= 70) [gpa, grade] = [4.00, "A"];
    else if (average >= 60) [gpa, grade] = [3.50, "A-"];
    else if (average >= 50) [gpa, grade] = [3.00, "B"];
    else if (average >= 40) [gpa, grade] = [2.00, "C"];
    else [gpa, grade] = [1.00, "D"];
  }
  return { total, count: validSubjects.length, average, gpa, grade, passed: validSubjects.length > 0 && !failed };
}

function gradeForMark(mark) {
  const value = Number(mark);
  if (value >= 80) return "A+";
  if (value >= 70) return "A";
  if (value >= 60) return "A-";
  if (value >= 50) return "B";
  if (value >= 40) return "C";
  if (value >= 33) return "D";
  return "F";
}
