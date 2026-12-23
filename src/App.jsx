
import { useState, useEffect } from "react";
import "./App.css";
import StudentForm from "./components/StudentForm";
import DepartmentChart from "./components/DepartmentChart";
import StudentGrowthChart from "./components/StudentGrowthChart";


const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/students`;

function App() {
  // STUDENT DATA
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [apiError, setApiError] = useState("");

  // PAGE AND MODAL STATES
  const [activePage, setActivePage] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // FILTER STATES
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [genderFilter, setGenderFilter] = useState("All");

  // NOTIFICATION STATES
  const [showNotifications, setShowNotifications] = useState(false);

  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("readNotifications")) || [];
    } catch {
      return [];
    }
  });

  const [clearedNotifications, setClearedNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("clearedNotifications")) || [];
    } catch {
      return [];
    }
  });

  // LOAD STUDENTS FROM BACKEND
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load students");
        }

        const data = await response.json();
        setStudents(data);
        setApiError("");
      } catch (error) {
        setApiError("Cannot connect to StudentSphere API. Please check whether the backend server is running.");
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchStudents();
  }, []);

  // SAVE NOTIFICATION SETTINGS
  useEffect(() => {
    localStorage.setItem(
      "readNotifications",
      JSON.stringify(readNotifications)
    );
  }, [readNotifications]);

  useEffect(() => {
    localStorage.setItem(
      "clearedNotifications",
      JSON.stringify(clearedNotifications)
    );
  }, [clearedNotifications]);

  // ADD STUDENT THROUGH API
  const addStudent = async (student) => {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(student),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setStudents((previous) => [...previous, data.student]);
      setShowForm(false);
      setActivePage("Students");
      setApiError("");
    } catch (error) {
      alert(error.message || "Unable to register student.");
    }
  };

  // EDIT STUDENT THROUGH API
  const editStudent = async (id) => {
    const student = students.find((item) => item.id === id);
    if (!student) return;

    const newName = window.prompt(
      "Enter updated student name:",
      student.name
    );

    if (!newName || !newName.trim()) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      setStudents((previous) =>
        previous.map((item) =>
          item.id === id ? data.student : item
        )
      );

      if (selectedStudent?.id === id) {
        setSelectedStudent(data.student);
      }

      setApiError("");
    } catch (error) {
      alert(error.message || "Unable to update student.");
    }
  };

  // DELETE STUDENT THROUGH API
  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setStudents((previous) =>
        previous.filter((student) => student.id !== id)
      );

      setSelectedStudent((previous) =>
        previous?.id === id ? null : previous
      );

      setApiError("");
    } catch (error) {
      alert(error.message || "Unable to delete student.");
    }
  };

  // EXPORT TO CSV
  const exportToCSV = () => {
    if (students.length === 0) {
      alert("No student records to export!");
      return;
    }

    const headers = [
      "Student ID",
      "Full Name",
      "Email",
      "Phone",
      "Department",
      "Academic Year",
      "Gender",
    ];

    const rows = students.map((student) => [
      student.id,
      student.name,
      student.email,
      student.phone,
      student.department,
      student.year,
      student.gender,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value || "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "StudentSphere_Records.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // DEPARTMENT ANALYTICS
  const departments = new Set(
    students.map((student) => student.department)
  );

  const departmentStats = [...departments].map((department) => {
    const count = students.filter(
      (student) => student.department === department
    ).length;

    return {
      name: department,
      count,
      percentage: students.length
        ? Math.round((count / students.length) * 100)
        : 0,
    };
  });

  // RECENT REGISTRATIONS
  const recentStudents = [...students].slice(-5).reverse();

  // NOTIFICATION DATA
  const notifications = [...students]
    .reverse()
    .filter(
      (student) => !clearedNotifications.includes(student.id)
    )
    .map((student) => ({
      id: student.id,
      title: "New student registered",
      message: `${student.name} joined ${student.department}.`,
    }));

  // UNREAD COUNT
  const unreadCount = notifications.filter(
    (notification) =>
      !readNotifications.includes(notification.id)
  ).length;

  // MARK ONE AS READ
  const markAsRead = (id) => {
    setReadNotifications((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  };

  // MARK ALL AS READ
  const markAllAsRead = () => {
    const allIds = notifications.map(
      (notification) => notification.id
    );

    setReadNotifications((previous) =>
      [...new Set([...previous, ...allIds])]
    );
  };

  // CLEAR NOTIFICATIONS
  const clearNotifications = () => {
    const allIds = notifications.map(
      (notification) => notification.id
    );

    setClearedNotifications((previous) =>
      [...new Set([...previous, ...allIds])]
    );

    setShowNotifications(false);
  };

  // SEARCH AND FILTER STUDENTS
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      `${student.name} ${student.email} ${student.id} ${student.department}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesDepartment =
      departmentFilter === "All" ||
      student.department === departmentFilter;

    const matchesYear =
      yearFilter === "All" ||
      student.year === yearFilter;

    const matchesGender =
      genderFilter === "All" ||
      student.gender === genderFilter;

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesYear &&
      matchesGender
    );
  });

  // CHECK ACTIVE FILTERS
  const hasActiveFilters =
    search !== "" ||
    departmentFilter !== "All" ||
    yearFilter !== "All" ||
    genderFilter !== "All";

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setDepartmentFilter("All");
    setYearFilter("All");
    setGenderFilter("All");
  };

  // OPEN REGISTRATION
  const openRegistration = () => {
    setActivePage("Registration");
    setShowForm(true);
  };

  // CLOSE REGISTRATION
  const closeRegistration = () => {
    setShowForm(false);
    setActivePage("Dashboard");
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>✦ StudentSphere</h2>
        <p className="menu-title">MENU</p>

        <div
          className={`menu ${activePage === "Dashboard" ? "active" : ""}`}
          onClick={() => setActivePage("Dashboard")}
        >
          ▦ Dashboard
        </div>

        <div
          className={`menu ${activePage === "Students" ? "active" : ""}`}
          onClick={() => setActivePage("Students")}
        >
          ♙ Students
        </div>

        <div
          className={`menu ${activePage === "Registration" ? "active" : ""}`}
          onClick={openRegistration}
        >
          ＋ Registration
        </div>

        <div
          className={`menu ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => setActivePage("Settings")}
        >
          ⚙ Settings
        </div>

        <div className="sidebar-bottom">
          <p>StudentSphere</p>
          <small>Smart Student Management</small>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">

        {/* TOPBAR */}
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>
              {activePage === "Dashboard" &&
                "Welcome back! Here's your overview."}
              {activePage === "Students" &&
                "View and manage your student records."}
              {activePage === "Registration" &&
                "Register a new student."}
              {activePage === "Settings" &&
                "Manage your application preferences."}
            </p>
          </div>

          {/* ADMIN AREA */}
          <div className="admin-area">
            <button
              className="notification-btn"
              title="Notifications"
              onClick={() =>
                setShowNotifications(!showNotifications)
              }
            >
              🔔

              {unreadCount > 0 && (
                <>
                  <span className="notification-dot"></span>
                  <span className="notification-count">
                    {unreadCount}
                  </span>
                </>
              )}
            </button>

            <div className="admin-profile">
              <div className="admin-avatar">A</div>
              <div>
                <h4>Admin</h4>
                <p>Administrator</p>
              </div>
              <span>⌄</span>
            </div>

            {/* NOTIFICATION PANEL */}
            {showNotifications && (
              <div className="notification-panel">
                <div className="notification-header">
                  <div>
                    <h3>Notifications</h3>
                    <span>{unreadCount} unread</span>
                  </div>
                </div>

                <div className="notification-actions">
                  <button
                    onClick={markAllAsRead}
                    disabled={unreadCount === 0}
                  >
                    Mark all as read
                  </button>

                  <button
                    onClick={clearNotifications}
                    disabled={notifications.length === 0}
                  >
                    Clear all
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <div className="notification-empty">
                    <span>🔔</span>
                    <p>No notifications yet.</p>
                  </div>
                ) : (
                  <div className="notification-list">
                    {notifications.map((notification) => {
                      const isRead = readNotifications.includes(
                        notification.id
                      );

                      return (
                        <div
                          className={`notification-item ${
                            isRead ? "read" : "unread"
                          }`}
                          key={notification.id}
                        >
                          <span>🎓</span>

                          <div>
                            <h4>{notification.title}</h4>
                            <p>{notification.message}</p>

                            {!isRead && (
                              <button
                                onClick={() =>
                                  markAsRead(notification.id)
                                }
                              >
                                Mark as read
                              </button>
                            )}

                            {isRead && <small>Read</small>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* API STATUS */}
        {apiError && (
          <div className="api-error">
            {apiError}
          </div>
        )}

        {/* LOADING STATUS */}
        {loadingStudents ? (
          <section className="stat-card">
            <h2>Loading StudentSphere...</h2>
            <p>Fetching student records from the server.</p>
          </section>
        ) : (
          <>

            {/* DASHBOARD */}
            {activePage === "Dashboard" && (
              <>
                <section className="welcome">
                  <div>
                    <h2>Manage your students smarter.</h2>
                    <p>Everything you need, all in one place.</p>
                  </div>
                  <span>🎓</span>
                </section>

                {/* STATISTICS */}
                <section className="stats">
                  <div className="stat-card">
                    <div className="stat-top">
                      <div className="stat-icon purple">🎓</div>
                      <span className="stat-label">TOTAL STUDENTS</span>
                    </div>
                    <h2>{students.length}</h2>
                    <p>Registered students</p>
                    <div className="stat-footer">Student records</div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <div className="stat-icon blue">✨</div>
                      <span className="stat-label">NEW REGISTRATIONS</span>
                    </div>
                    <h2>{students.length}</h2>
                    <p>Students added</p>
                    <div className="stat-footer">Registration overview</div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-top">
                      <div className="stat-icon orange">🏢</div>
                      <span className="stat-label">DEPARTMENTS</span>
                    </div>
                    <h2>{departments.size}</h2>
                    <p>Available departments</p>
                    <div className="stat-footer">Academic departments</div>
                  </div>
                </section>

                {/* DEPARTMENT ANALYTICS */}
                <section className="analytics-section">
                  <div className="analytics-heading">
                    <div>
                      <h2>Department Analytics</h2>
                      <p>Student distribution across departments.</p>
                    </div>
                    <span className="analytics-badge">
                      LIVE OVERVIEW
                    </span>
                  </div>

                  {departmentStats.length === 0 ? (
                    <div className="analytics-empty">
                      <span>📊</span>
                      <h3>No analytics available yet</h3>
                      <p>
                        Register students to see department statistics.
                      </p>
                    </div>
                  ) : (
                    <div className="department-list">
                      {departmentStats.map((department) => (
                        <div className="department-item" key={department.name}>
                          <div className="department-info">
                            <div>
                              <h3>{department.name}</h3>
                              <p>{department.count} students</p>
                            </div>
                            <strong>{department.percentage}%</strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${department.percentage}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* DEPARTMENT CHART */}
                <section className="chart-section">
                  <DepartmentChart students={students} />
                </section>

                {/* GROWTH CHART */}
                <section className="growth-chart-section">
                  <StudentGrowthChart students={students} />
                </section>

                {/* RECENT REGISTRATIONS */}
                <section className="recent-section">
                  <div className="recent-heading">
                    <div>
                      <h2>Recent Registrations</h2>
                      <p>Latest students added to StudentSphere</p>
                    </div>
                    <span>LAST 5</span>
                  </div>

                  {recentStudents.length === 0 ? (
                    <p className="recent-empty">No registrations yet.</p>
                  ) : (
                    <div className="recent-list">
                      {recentStudents.map((student) => (
                        <div className="recent-item" key={student.id}>
                          <div className="recent-avatar">
                            {student.name.charAt(0).toUpperCase()}
                          </div>

                          <div className="recent-details">
                            <h3>{student.name}</h3>
                            <p>{student.department} · {student.id}</p>
                          </div>

                          <span className="recent-status">Registered</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* QUICK ACTIONS */}
                <section className="quick-actions">
                  <div className="quick-heading">
                    <h2>Quick Actions</h2>
                    <p>Manage your student records faster.</p>
                  </div>

                  <div className="quick-grid">
                    <button onClick={openRegistration} className="quick-card">
                      <span>＋</span>
                      <h3>New Admission</h3>
                      <p>Register a new student</p>
                    </button>

                    <button
                      onClick={() => setActivePage("Students")}
                      className="quick-card"
                    >
                      <span>♙</span>
                      <h3>View Students</h3>
                      <p>Manage student records</p>
                    </button>

                    <button onClick={exportToCSV} className="quick-card">
                      <span>↓</span>
                      <h3>Export Records</h3>
                      <p>Download student data</p>
                    </button>
                  </div>
                </section>

                {/* WELCOME PANEL */}
                <section className="students-section">
                  <div>
                    <h2>Welcome to StudentSphere!</h2>
                    <p>Your student management dashboard is ready.</p>
                  </div>

                  <button onClick={openRegistration}>
                    + Register Student
                  </button>
                </section>
              </>
            )}

            {/* STUDENTS PAGE */}
            {activePage === "Students" && (
              <>
                <section className="students-section">
                  <div>
                    <h2>Student Management</h2>
                    <p>Manage and organize student records.</p>
                  </div>

                  <div className="student-toolbar">
                    <button onClick={exportToCSV} className="export-btn">
                      ↓ Export to Excel
                    </button>

                    <button onClick={openRegistration}>
                      + Add New Student
                    </button>
                  </div>
                </section>

                {/* SEARCH AND FILTERS */}
                <div className="student-filters">
                  <input
                    className="search-box"
                    type="search"
                    placeholder="Search by name, ID, email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                  </select>

                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                  >
                    <option value="All">All Academic Years</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>

                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                  >
                    <option value="All">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>

                  <button
                    className="clear-filters-btn"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                </div>

                <p className="filter-result-count">
                  Showing {filteredStudents.length} of {students.length} students
                </p>

                {/* STUDENT LIST */}
                <section className="student-list">
                  {filteredStudents.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">🎓</div>

                      <h3>
                        {hasActiveFilters
                          ? "No matching students"
                          : "No students yet"}
                      </h3>

                      <p>
                        {hasActiveFilters
                          ? "Try changing your search or filters."
                          : "Your registered students will appear here."}
                      </p>

                      {hasActiveFilters ? (
                        <button onClick={clearFilters}>
                          Clear Filters
                        </button>
                      ) : (
                        <button onClick={openRegistration}>
                          Register First Student
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredStudents.map((student) => (
                      <div className="student-card" key={student.id}>
                        <div>
                          <h3>{student.name}</h3>
                          <p>{student.id} · {student.department}</p>
                          <p>{student.email} · {student.phone}</p>
                          <small>
                            {student.year} · {student.gender}
                          </small>
                        </div>

                        <div className="student-actions">
                          <button
                            className="view-btn"
                            onClick={() => setSelectedStudent(student)}
                          >
                            View Details
                          </button>

                          <button
                            className="edit-btn"
                            onClick={() => editStudent(student.id)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteStudent(student.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </section>
              </>
            )}

            {/* SETTINGS */}
            {activePage === "Settings" && (
              <section className="stat-card">
                <h2>Settings</h2>
                <p>StudentSphere application settings.</p>
                <p>More settings will be added soon.</p>
              </section>
            )}
          </>
        )}
      </main>

      {/* REGISTRATION FORM */}
      {showForm && (
        <StudentForm
          onAddStudent={addStudent}
          onClose={closeRegistration}
        />
      )}

      {/* STUDENT DETAILS */}
      {selectedStudent && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Student Details</h2>

            <p><strong>Name:</strong> {selectedStudent.name}</p>
            <p><strong>Student ID:</strong> {selectedStudent.id}</p>
            <p><strong>Email:</strong> {selectedStudent.email}</p>
            <p><strong>Phone:</strong> {selectedStudent.phone}</p>
            <p><strong>Department:</strong> {selectedStudent.department}</p>
            <p><strong>Academic Year:</strong> {selectedStudent.year}</p>
            <p><strong>Gender:</strong> {selectedStudent.gender}</p>

            <button onClick={() => setSelectedStudent(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
