
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

function DepartmentChart({ students }) {
  const departments = {};

  students.forEach((student) => {
    const department = student.department;
    departments[department] = (departments[department] || 0) + 1;
  });

  const labels = Object.keys(departments);
  const values = Object.values(departments);

  const chartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: [
          "#8062E8",
          "#48B9D5",
          "#FFB45E",
          "#F078A8",
          "#55C99A",
          "#9A8CDB",
        ],
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "72%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 18,
          font: {
            size: 12,
          },
        },
      },
    },
  };

  return (
    <div className="department-chart">
      <div className="chart-heading">
        <h2>Department Distribution</h2>
        <p>Student distribution by department</p>
      </div>

      {students.length === 0 ? (
        <div className="chart-empty">
          <span>📊</span>
          <p>Register students to view the chart.</p>
        </div>
      ) : (
        <div className="chart-container">
          <Doughnut data={chartData} options={options} />
        </div>
      )}
    </div>
  );
}

export default DepartmentChart;
