// Letter grades and their corresponding grade points.
const gradePoints = {
    "A+": 4.0, "A": 4.0, "A-": 3.7,
    "B+": 3.3, "B": 3.0, "B-": 2.7,
    "C+": 2.3, "C": 2.0, "C-": 1.7,
    "D+": 1.3, "D": 1.0, "D-": 0.7, "F": 0.0
};
const courses = document.getElementById("courses");
const semesterResult = document.getElementById("semester-result");
const goalResult = document.getElementById("goal-result");
const semesterMessage = "Your semester GPA will appear here.";
const goalMessage = "Your required semester GPA will appear here.";

// Switch between the two calculators (no return value).
function showTab(tab) {
    const isSemester = tab === "semester";
    document.getElementById("semester").hidden = !isSemester;
    document.getElementById("goal").hidden = isSemester;
    document.getElementById("semester-tab").classList.toggle("active", isSemester);
    document.getElementById("goal-tab").classList.toggle("active", !isSemester);
    document.getElementById("semester-tab").setAttribute("aria-pressed", isSemester);
    document.getElementById("goal-tab").setAttribute("aria-pressed", !isSemester);
}

// Create a new row of course inputs using DOM manipulation.
function addCourse() {
    const row = document.createElement("div");
    row.className = "course-row";
    row.innerHTML = `
        <label>Class (optional)<input type="text" placeholder="Course name"></label>
        <label>Grade<select class="grade"><option value="">Select</option></select></label>
        <label>Credits<input class="credits" type="number" min="0.01" step="any" placeholder="4"></label>
        <button type="button" class="remove">Remove</button>`;
    const select = row.querySelector(".grade");
    Object.keys(gradePoints).forEach(function(grade) {
        const option = document.createElement("option");
        option.value = grade;
        option.textContent = grade;
        select.appendChild(option);
    });
    row.querySelector(".remove").addEventListener("click", function() {
        row.remove();
        if (courses.children.length === 0) addCourse();
        semesterResult.textContent = semesterMessage;
    });
    courses.appendChild(row);
    semesterResult.textContent = semesterMessage;
}

// Calculate a credit-weighted GPA and return the result.
function calculateSemesterGPA(courseData) {
    let totalPoints = 0;
    let totalCredits = 0;
    courseData.forEach(function(course) {
        totalPoints += gradePoints[course.grade] * course.credits;
        totalCredits += course.credits;
    });
    return totalPoints / totalCredits;
}

// Collect course data into an array and display the calculated GPA.
function displaySemesterGPA(event) {
    event.preventDefault();
    const courseData = [];
    const rows = courses.querySelectorAll(".course-row");
    for (const row of rows) {
        const grade = row.querySelector(".grade").value;
        const credits = Number(row.querySelector(".credits").value);
        const name = row.querySelector('input[type="text"]').value.trim();
        if (!grade && !credits && !name) continue;
        if (!grade || !Number.isFinite(credits) || credits <= 0) {
            semesterResult.textContent = "Please select a grade and enter positive credits for each class.";
            return;
        }
        courseData.push({ grade: grade, credits: credits });
    }
    if (courseData.length === 0) {
        semesterResult.textContent = "Please enter at least one class with a grade and credits.";
        return;
    }
    const gpa = calculateSemesterGPA(courseData);
    semesterResult.textContent = "Your semester GPA: " + gpa.toFixed(2);
}

// Return the GPA needed in upcoming credits to reach the target.
function calculateGoalGPA(current, completed, upcoming, target) {
    return (target * (completed + upcoming) - current * completed) / upcoming;
}

// Display the goal result and check whether it is achievable.
function displayGoalGPA(event) {
    event.preventDefault();
    const current = Number(document.getElementById("current-gpa").value);
    const completed = Number(document.getElementById("completed-credits").value);
    const upcoming = Number(document.getElementById("upcoming-credits").value);
    const target = Number(document.getElementById("target-gpa").value);
    const needed = calculateGoalGPA(current, completed, upcoming, target);
    const maximum = (current * completed + 4 * upcoming) / (completed + upcoming);
    if (needed > 4 + 0.0000001) {
        goalResult.textContent = "Required GPA: " + needed.toFixed(2) +
            "\nThis goal is not possible in one term. Highest possible cumulative GPA: " + maximum.toFixed(3);
    } else if (needed <= 0) {
        goalResult.textContent = "Required GPA: 0.00\nEven a 0.00 term GPA would meet your target.";
    } else {
        goalResult.textContent = "Required semester GPA: " + Math.min(4, needed).toFixed(3) +
            "\nYour goal is mathematically achievable on a 4.0 scale.";
    }
}

// Reset the semester calculator to four empty course rows.
function resetSemester(event) {
    event.preventDefault();
    courses.innerHTML = "";
    for (let i = 0; i < 4; i++) addCourse();
    semesterResult.textContent = semesterMessage;
}

// Connect buttons and forms to their functions.
document.getElementById("semester-tab").addEventListener("click", function() { showTab("semester"); });
document.getElementById("goal-tab").addEventListener("click", function() { showTab("goal"); });
document.getElementById("add-course").addEventListener("click", addCourse);
document.getElementById("semester-form").addEventListener("submit", displaySemesterGPA);
document.getElementById("semester-form").addEventListener("reset", resetSemester);
document.getElementById("semester-form").addEventListener("input", function() { semesterResult.textContent = semesterMessage; });
document.getElementById("goal-form").addEventListener("submit", displayGoalGPA);
document.getElementById("goal-form").addEventListener("reset", function() { goalResult.textContent = goalMessage; });
document.getElementById("goal-form").addEventListener("input", function() { goalResult.textContent = goalMessage; });

// Start with four course rows.
for (let i = 0; i < 4; i++) addCourse();
