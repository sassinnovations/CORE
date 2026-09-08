<template lang="">
    <Bubble id="bubble-chart-id" :options="chartOptions" :data="chartData" />
</template>
<script setup>
import { ref} from 'vue';
import { Bubble } from 'vue-chartjs'
import { Chart as ChartJS, Title, Tooltip, Legend,  PointElement, LineElement, CategoryScale, LinearScale } from 'chart.js'
ChartJS.register(Title, Tooltip, Legend, PointElement, LineElement, CategoryScale, LinearScale)

const chartData = ref({
    labels: ['January', 'February', 'March', 'April', 'May'],
        datasets: [ 
          {            
            label: 'Data One',
            backgroundColor: '#f87979',
            borderColor: '#FF6384',
            fill: false,
            data: [
                {x: 20,y: 25,r: 5},
                {x: 40,y: 10,r: 10},
                {x: 30, y: 22,r: 30}
            ]
          },
          {
            label: 'Data Two',
            backgroundColor: '#7C8CF8',
            data: [
                    {x: 10,y: 30,r: 15},
                    {x: 20,y: 20,r: 10},
                    {x: 15,y: 8,r: 30}
            ]
          }
        ]
      })
const chartOptions = ref({
        // responsive: true,        
        maintainAspectRatio: true
      })
</script>
<style lang="">
    
</style>