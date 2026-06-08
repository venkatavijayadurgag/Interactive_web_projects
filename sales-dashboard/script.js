const yearOptions = [2022, 2023, 2024, 2025, 2026];

const yearSalesData = {
  2022: {
    totalRevenue: 802300,
    totalOrders: 6120,
    customers: 1580,
    growthRate: 11.2,
    monthlyValues: [62000, 68000, 72000, 75000, 77000, 81000, 84000, 86000, 90000, 93000, 95000, 98000]
  },
  2023: {
    totalRevenue: 926800,
    totalOrders: 7010,
    customers: 1790,
    growthRate: 15.5,
    monthlyValues: [72000, 76000, 82000, 85000, 88000, 91000, 93000, 96000, 99000, 102000, 105000, 109000]
  },
  2024: {
    totalRevenue: 1043500,
    totalOrders: 7800,
    customers: 2020,
    growthRate: 18.4,
    monthlyValues: [78000, 82000, 86000, 92000, 94000, 98000, 102000, 107000, 111000, 116000, 121000, 125000]
  },
  2025: {
    totalRevenue: 1164200,
    totalOrders: 8350,
    customers: 2200,
    growthRate: 17.8,
    monthlyValues: [85000, 88000, 93000, 98000, 101000, 105000, 109000, 113000, 118000, 123000, 129000, 136000]
  },
  2026: {
    totalRevenue: 1245600,
    totalOrders: 8420,
    customers: 2390,
    growthRate: 18.5,
    monthlyValues: [86000, 94000, 98000, 115000, 103000, 121000, 128000, 133000, 141000, 152000, 164000, 172000]
  }
};

const fiveYearSummary = yearOptions.map((year) => ({
  year,
  revenue: yearSalesData[year].totalRevenue
}));

const revenueTrend = {
  labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  values: [280000, 310000, 342000, 375600]
};

const categoryData = {
  labels: ['Electronics', 'Apparel', 'Home Goods', 'Beauty', 'Sports'],
  values: [32, 22, 18, 14, 14]
};

const marketShareData = {
  labels: ['North America', 'Europe', 'Asia', 'Latin America', 'Other'],
  values: [42, 25, 18, 9, 6]
};

const productPerformance = {
  labels: ['Quality', 'Price', 'Availability', 'Support', 'Brand', 'Innovation'],
  values: [82, 74, 88, 76, 84, 79]
};

let monthlySalesChartInstance = null;
let fiveYearChartInstance = null;
let selectedYear = 2026;

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Math.round(value));

const animateCount = (element, start, end, formatter, duration = 1400) => {
  const range = end - start;
  const startTime = performance.now();

  const step = (currentTime) => {
    const elapsed = Math.min((currentTime - startTime) / duration, 1);
    const eased = Math.sin((elapsed * Math.PI) / 2);
    const currentValue = start + range * eased;
    element.textContent = formatter(currentValue);

    if (elapsed < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
};

const updateYearDisplay = () => {
  document.getElementById('displayYear').textContent = `April ${selectedYear}`;
};

const setSummaryCards = () => {
  const current = yearSalesData[selectedYear];
  const previous = yearSalesData[selectedYear - 1] || null;
  const lastYearRevenue = previous ? previous.totalRevenue : current.totalRevenue * 0.92;

  animateCount(document.getElementById('totalRevenue'), 0, current.totalRevenue, formatCurrency);
  animateCount(document.getElementById('totalOrders'), 0, current.totalOrders, (value) => Math.round(value).toLocaleString());
  animateCount(document.getElementById('customers'), 0, current.customers, (value) => Math.round(value).toLocaleString());
  animateCount(document.getElementById('growthRate'), 0, current.growthRate, (value) => `${value.toFixed(1)}%`);
  animateCount(document.getElementById('lastYearRevenue'), 0, lastYearRevenue, formatCurrency);
};

const populateYearSelector = () => {
  const selector = document.getElementById('yearSelector');
  selector.innerHTML = yearOptions
    .map((year) => `<option value="${year}">${year}</option>`)
    .join('');
  selector.value = selectedYear;
  selector.addEventListener('change', (event) => {
    selectedYear = Number(event.target.value);
    updateYearDisplay();
    setSummaryCards();
    updateMonthlySalesChart();
  });
};

const updateMonthlySalesChart = () => {
  if (!monthlySalesChartInstance) return;
  monthlySalesChartInstance.data.datasets[0].data = yearSalesData[selectedYear].monthlyValues;
  monthlySalesChartInstance.data.datasets[0].label = `Sales ${selectedYear}`;
  monthlySalesChartInstance.update();
};

const createMonthlySalesChart = () => {
  const ctx = document.getElementById('monthlySalesChart');
  monthlySalesChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [{
        label: `Sales ${selectedYear}`,
        data: yearSalesData[selectedYear].monthlyValues,
        borderRadius: 10,
        backgroundColor: 'rgba(109, 140, 255, 0.8)',
        borderColor: 'rgba(109, 140, 255, 1)',
        hoverBackgroundColor: 'rgba(109, 140, 255, 1)'
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1400,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: { display: false },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#c8d2f7' }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.08)' },
          ticks: {
            color: '#c8d2f7',
            callback: (value) => `$${value / 1000}k`
          }
        }
      }
    }
  });
};

const createFiveYearChart = () => {
  const ctx = document.getElementById('fiveYearChart');
  fiveYearChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: fiveYearSummary.map((entry) => entry.year.toString()),
      datasets: [{
        label: 'Total Revenue',
        data: fiveYearSummary.map((entry) => entry.revenue),
        fill: true,
        backgroundColor: 'rgba(100, 216, 178, 0.16)',
        borderColor: 'rgba(100, 216, 178, 1)',
        tension: 0.3,
        pointRadius: 6,
        pointBackgroundColor: '#fff',
        pointBorderColor: 'rgba(100, 216, 178, 1)'
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1400,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: { display: false },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#c8d2f7' }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.08)' },
          ticks: {
            color: '#c8d2f7',
            callback: (value) => `$${value / 1000}k`
          }
        }
      }
    }
  });
};

const createRevenueTrendChart = () => {
  const ctx = document.getElementById('revenueTrendChart');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: revenueTrend.labels,
      datasets: [{
        label: 'Revenue',
        data: revenueTrend.values,
        fill: true,
        backgroundColor: 'rgba(109, 140, 255, 0.18)',
        borderColor: 'rgba(109, 140, 255, 1)',
        tension: 0.35,
        pointRadius: 5,
        pointBackgroundColor: '#fff',
        pointBorderColor: 'rgba(109, 140, 255, 1)'
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1400,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#c8d2f7' }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.08)' },
          ticks: {
            color: '#c8d2f7',
            callback: (value) => `$${value / 1000}k`
          }
        }
      }
    }
  });
};

const createCategoryPieChart = () => {
  const ctx = document.getElementById('categoryPieChart');
  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: categoryData.labels,
      datasets: [{
        data: categoryData.values,
        backgroundColor: [
          'rgba(109, 140, 255, 0.85)',
          'rgba(100, 216, 178, 0.85)',
          'rgba(255, 182, 86, 0.85)',
          'rgba(255, 128, 132, 0.85)',
          'rgba(163, 118, 245, 0.85)'
        ],
        borderColor: 'rgba(255,255,255,0.12)'
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1400,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#c8d2f7' }
        }
      }
    }
  });
};

const createMarketShareChart = () => {
  const ctx = document.getElementById('marketShareChart');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: marketShareData.labels,
      datasets: [{
        data: marketShareData.values,
        backgroundColor: [
          'rgba(109, 140, 255, 0.78)',
          'rgba(255, 182, 86, 0.78)',
          'rgba(100, 216, 178, 0.78)',
          'rgba(255, 128, 132, 0.78)',
          'rgba(163, 118, 245, 0.78)'
        ],
        borderColor: 'rgba(255,255,255,0.12)'
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1400,
        easing: 'easeOutQuart'
      },
      cutout: '60%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#c8d2f7' }
        }
      }
    }
  });
};

const createProductRadarChart = () => {
  const ctx = document.getElementById('productRadarChart');
  new Chart(ctx, {
    type: 'radar',
    data: {
      labels: productPerformance.labels,
      datasets: [{
        label: 'Performance Score',
        data: productPerformance.values,
        backgroundColor: 'rgba(109, 140, 255, 0.24)',
        borderColor: 'rgba(109, 140, 255, 1)',
        pointBackgroundColor: '#6d8cff',
        pointBorderColor: '#fff',
        pointHoverRadius: 6,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      animation: {
        duration: 1400,
        easing: 'easeOutQuart'
      },
      scales: {
        r: {
          grid: { color: 'rgba(255,255,255,0.08)' },
          angleLines: { color: 'rgba(255,255,255,0.12)' },
          pointLabels: { color: '#c8d2f7' },
          ticks: { color: '#9ab2d5', backdropColor: 'rgba(11, 18, 33, 0.7)' }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
};

const initDashboard = () => {
  populateYearSelector();
  updateYearDisplay();
  setSummaryCards();
  createMonthlySalesChart();
  createRevenueTrendChart();
  createCategoryPieChart();
  createMarketShareChart();
  createProductRadarChart();
  createFiveYearChart();
};

window.addEventListener('DOMContentLoaded', initDashboard);