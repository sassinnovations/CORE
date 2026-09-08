<template lang="">
    <Pie id="pie-chart-id" :options="chartOptions" :data="chartData" />
</template>
<script setup>
import { ref} from 'vue';
import { Pie } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale } from 'chart.js'
ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale)

const chartData = ref({
        labels: ['Red', 'Blue', 'Yellow'],
        datasets: [ 
          {            
            label: 'Data One',
            data: [40, 20, 12],
            backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56'],
            hoverBackgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
          },
         ]
      })
const chartOptions = ref({
        responsive: true,
        aspectRatio:2,
        plugins: {
            legend: {
            position: 'top', // Adjust legend position
            },
        },
      })
</script>
<style scoped>
</style>