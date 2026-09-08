<template lang="">
    <div class="chart-tabs">
      <button  :class="{ active: currentChartType === 'day' }" @click="changeChartData('day')">Day</button>
      <button :class="{ active: currentChartType === 'month' }" @click="changeChartData('month')">Month</button>
      <button :class="{ active: currentChartType === 'year' }" @click="changeChartData('year')">Year</button>
    </div>
    <!-- <Bar id="bar-chart-id" :options="chartOptions" :data="chartData" /> -->
    <Bar id="bar-chart-id" :options="chartOptions" :data="currentChartData" />
</template>
<script setup>
import { ref} from 'vue';
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, BarController,BarElement, CategoryScale, LinearScale } from 'chart.js'
ChartJS.register(Title, Tooltip, Legend, BarController,BarElement, CategoryScale, LinearScale)

// const chartData = ref({
//         labels: [ 'January', 'February', 'March','April','May','June','July','August','September','October','November','December' ],
//         datasets: [ 
//           {            
//             label: 'Data One',
//             backgroundColor: '#f87979',
//             data: [40, 20, 12,5,20,15,85,100,45,73,35,55] 
//           },
//           {            
//             label: 'Data One',
//             backgroundColor: '#36A2EB',
//             data: [40, 20, 14,5,20,15,85,100,45,73,35,55] 
//           },
//          ]
//       })
const currentChartType = ref('day');
const dayData = {
  labels: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  datasets: [
    {
      label: 'Data One',
      backgroundColor: '#f87979',
      data: [40, 20, 12, 5, 20, 15, 85],
    },
    {
      label: 'Data Two',
      backgroundColor: '#36A2EB',
      data: [20, 15, 85,40, 20, 14, 5],
    },
  ],
};

const monthData = {
  labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July','August','September','October','November','December'],
  datasets: [
    {
      label: 'Data One',
      backgroundColor: '#f87979',
      data: [40, 20, 12, 5, 20, 15, 85,95,100,75,82,45],
    },
    {
      label: 'Data Two',
      backgroundColor: '#36A2EB',
      data: [95,100,75,82,45,40, 20, 14, 5, 20, 15, 85],
    },
  ],
};

const yearData = {
  labels: ['2010', '2011', '2012', '2013', '2014', '2015', '2016','2017','2018','2019','2020','2021','2022','2023'],
  datasets: [
    {
      label: 'Data One',
      backgroundColor: '#f87979',
      data: [40, 20, 12, 5, 20, 15, 85,88,23,44,21,66,89,9],
    },
    {
      label: 'Data Two',
      backgroundColor: '#36A2EB',
      data: [85,88,23,44,21,66,89,9,40, 20, 12, 5, 20, 15],
    },
  ],
};

const chartData = ref(dayData);
const currentChartData = ref(chartData.value);
const changeChartData = (type) => {
    currentChartType.value = type;
  if (type === 'day') {
    currentChartData.value = dayData;
  } else if (type === 'month') {
    currentChartData.value = monthData;
  } else if (type === 'year') {
    currentChartData.value = yearData;
  }
};

const chartOptions = ref({
        responsive: true,
        scales: {
            x: {beginAtZero: true},
            y: {beginAtZero: true},
            },
        plugins: {
            legend: {
                display: true, // Hide the legend for better visualization
                position: 'bottom',
                labels: {
                        boxWidth: 12, // Adjust the width of the legend color boxes
                        boxHeight: 12, // Adjust the width of the legend color boxes
                        title: {
                        display: true,
                        position: 'left', // Set the position to 'bottom', 'top', 'left', or 'right'
                        },
                    },
                },
            },
        layout: {
            padding: 0, // Adjust padding around the chart area
            },
        indexAxis: 'x', // Change to 'x' if you want horizontal bars
        barPercentage: 0.4, // Adjust this value to control the width of the bars
    })
</script>
<style scoped>
.chart-tabs {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  position: absolute;
  top: 0%;
  right: 0%;
}

.chart-tabs button {
    padding: 3px 10px;
    margin: 5px 2px;
    cursor: pointer;
    border: none;
    background-color: #eee;
    border-radius: 5px;
}

.chart-tabs button.active {
  background-color: #ddd;
  font-weight: bold;
}

.chart-tabs button:hover {
  background-color: #ddd;
}  
</style>