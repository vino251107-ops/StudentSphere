
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

function StudentGrowthChart({ students }) {
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    months.push({
      label: date.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      }),
      month: date.getMonth(),
      year: date.getFullYear(),
    });
  }

  const growthData = months.map((month) =>
    students.filter((student) => {
      if (!student.createdAt) return false;

      const date = new Date(student.createdAt);

      return (
        date.getMonth() === month.month &&
        date.getFullYear() === month.year
      );
    }).length
  );

  const data = {
    labels: months.map((month) => month.label),
    datasets: [
      {
        label: "New Registrations",
        data: growthData,
        borderColor: "#8062E8",
        backgroundColor: "rgba(128, 98, 232, 0.12)",
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointBackgroundColor: "#8062E8",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        align: "end",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  return (
    <div className="growth-chart-card">
      <div className="growth-heading">
        <div>
          <h2>Student Growth</h2>
          <p>Monthly new student registrations</p>
        </div>
        <span>LAST 6 MONTHS</span>
      </div>

      <div className="growth-chart-container">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

export default StudentGrowthChart;
