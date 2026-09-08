<template lang="">
    <Line id="line-chart-id" :options="chartOptions" :data="chartData" />
</template>
<script setup>
import { ref} from 'vue';
import { Line } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend,  PointElement, LineElement, CategoryScale, LinearScale } from 'chart.js'
ChartJS.register(Title, Tooltip, Legend, PointElement, LineElement, CategoryScale, LinearScale)

const chartData = ref({
    labels: ['January', 'February', 'March', 'April', 'May'],
        datasets: [ 
          {            
            label: 'Data One',
            data: [12, 15, 18, 20, 22],
            backgroundColor: '#f87979',
            borderColor: '#FF6384',
            fill: false
          },
          {            
            label: 'Data Two',
            data: [12, 16, 26, 20, 40],
            backgroundColor: '#36A2EB',
            borderColor: '#36A2EB',
            fill: false
          } 
        ]
      })
const chartOptions = ref({
        responsive: true
      })
</script>
<style lang="">
    
</style>