document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM 加載完成，開始繪製圖表...');
    
    // 平滑捲動
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 70,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 計算統計數據的函數
    function calculateStatistics(data) {
        // 計算加權平均值和標準差
        let totalWeightedValue = 0;
        let totalPercentage = 0;
        
        // 計算平均值
        data.forEach(item => {
            totalWeightedValue += item.value * item.percentage;
            totalPercentage += item.percentage;
        });
        
        const mean = totalWeightedValue / totalPercentage;
        
        // 計算標準差
        let sumSquaredDiffs = 0;
        
        data.forEach(item => {
            const diff = item.value - mean;
            sumSquaredDiffs += (diff * diff) * item.percentage;
        });
        
        const variance = sumSquaredDiffs / totalPercentage;
        const stdDev = Math.sqrt(variance);
        
        // 計算中位數（使用累計百分比）
        let cumulativePercentage = 0;
        let median = 0;
        
        // 按值排序
        const sortedData = [...data].sort((a, b) => a.value - b.value);
        
        // 找到累計百分比超過 50% 的值
        for (let i = 0; i < sortedData.length; i++) {
            cumulativePercentage += sortedData[i].percentage;
            if (cumulativePercentage >= 50) {
                // 線性插值計算更精確的中位數
                if (i > 0) {
                    const prevCumulative = cumulativePercentage - sortedData[i].percentage;
                    const proportion = (50 - prevCumulative) / (cumulativePercentage - prevCumulative);
                    median = sortedData[i-1].value + proportion * (sortedData[i].value - sortedData[i-1].value);
                } else {
                    median = sortedData[i].value;
                }
                break;
            }
        }
        
        return {
            mean: mean,
            median: median,
            stdDev: stdDev
        };
    }
    
    // 生成正態分布曲線數據
    function generateNormalCurve(mean, stdDev, count) {
        const data = [];
        const labels = [];
        const min = mean - 3 * stdDev;
        const max = mean + 3 * stdDev;
        const step = (max - min) / (count - 1);
        
        for (let i = 0; i < count; i++) {
            const x = min + step * i;
            labels.push(x.toFixed(1));
            
            // 正態分布公式
            const exponent = -Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2));
            const y = (1 / (stdDev * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
            data.push(y);
        }
        
        // 規範化數值
        const maxValue = Math.max(...data);
        const scaledData = data.map(y => (y / maxValue) * 70); // 縮放到最大值為70
        
        return { labels, data: scaledData };
    }

    // 作業時間數據
    const homeworkData = [
        { category: 'Less than 1 hour', value: 0.5, percentage: 17.4 },
        { category: '1-2 hours', value: 1.5, percentage: 65.2 },
        { category: '3-4 hours', value: 3.5, percentage: 13.0 },
        { category: '4+ hours', value: 4.5, percentage: 4.4 }
    ];
    
    // 計算作業時間統計數據
    const homeworkStats = calculateStatistics(homeworkData);
    console.log('作業時間統計數據:', homeworkStats);
    
    // 生成作業時間正態曲線
    const homeworkCurve = generateNormalCurve(homeworkStats.mean, homeworkStats.stdDev, 50);
    
    // 繪製作業時間圖
    try {
        console.log('繪製作業時間圖表');
        const homeworkCtx = document.getElementById('homeworkChart').getContext('2d');
        new Chart(homeworkCtx, {
            type: 'line',
            data: {
                labels: homeworkCurve.labels,
                datasets: [{
                    label: 'Normal Distribution',
                    data: homeworkCurve.data,
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: [
                            'Mean: ' + homeworkStats.mean.toFixed(2) + ' hours',
                            'Median: ' + homeworkStats.median.toFixed(2) + ' hours',
                            'Mode: 1-2 hours',
                            'Standard Deviation: ' + homeworkStats.stdDev.toFixed(2) + ' hours'
                        ]
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Probability Density'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Hours'
                        }
                    }
                }
            }
        });
    } catch (e) {
        console.error('繪製作業時間圖表時出錯：', e);
    }
    
    // 社交媒體使用時間數據
    const socialMediaData = [
        { category: 'Less than 1 hour', value: 0.5, percentage: 21.7 },
        { category: '1-2 hours', value: 1.5, percentage: 34.8 },
        { category: '3-4 hours', value: 3.5, percentage: 30.4 },
        { category: 'Other', value: 5, percentage: 13.0 }
    ];
    
    // 計算社交媒體使用時間統計數據
    const socialMediaStats = calculateStatistics(socialMediaData);
    console.log('社交媒體時間統計數據:', socialMediaStats);
    
    // 生成社交媒體使用時間正態曲線
    const socialMediaCurve = generateNormalCurve(socialMediaStats.mean, socialMediaStats.stdDev, 50);
    
    // 繪製社交媒體使用時間圖
    try {
        console.log('繪製社交媒體時間圖表');
        const socialMediaCtx = document.getElementById('socialMediaChart').getContext('2d');
        new Chart(socialMediaCtx, {
            type: 'line',
            data: {
                labels: socialMediaCurve.labels,
                datasets: [{
                    label: 'Normal Distribution',
                    data: socialMediaCurve.data,
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: [
                            'Mean: ' + socialMediaStats.mean.toFixed(2) + ' hours',
                            'Median: ' + socialMediaStats.median.toFixed(2) + ' hours',
                            'Mode: 1-2 hours',
                            'Standard Deviation: ' + socialMediaStats.stdDev.toFixed(2) + ' hours'
                        ]
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Probability Density'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Hours'
                        }
                    }
                }
            }
        });
    } catch (e) {
        console.error('繪製社交媒體時間圖表時出錯：', e);
    }
    
    // 多工習慣數據
    const multitaskingData = [
        { category: 'Never', value: 0, percentage: 13.0 },
        { category: 'Rarely', value: 1, percentage: 34.8 },
        { category: 'Sometimes', value: 2, percentage: 43.5 },
        { category: 'Always', value: 3, percentage: 8.7 }
    ];
    
    // 計算多工習慣統計數據
    const multitaskingStats = calculateStatistics(multitaskingData);
    console.log('多工習慣統計數據:', multitaskingStats);
    
    // 生成多工習慣正態曲線
    const multitaskingCurve = generateNormalCurve(multitaskingStats.mean, multitaskingStats.stdDev, 50);
    
    // 繪製多工習慣圖
    try {
        console.log('繪製多工習慣圖表');
        const multitaskingCtx = document.getElementById('multitaskingChart').getContext('2d');
        new Chart(multitaskingCtx, {
            type: 'line',
            data: {
                labels: multitaskingCurve.labels,
                datasets: [{
                    label: 'Normal Distribution',
                    data: multitaskingCurve.data,
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: [
                            'Mean: ' + multitaskingStats.mean.toFixed(2) + ' (0=Never, 3=Always)',
                            'Median: ' + multitaskingStats.median.toFixed(2),
                            'Mode: Sometimes',
                            'Standard Deviation: ' + multitaskingStats.stdDev.toFixed(2)
                        ]
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Probability Density'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Frequency (0=Never, 3=Always)'
                        }
                    }
                }
            }
        });
    } catch (e) {
        console.error('繪製多工習慣圖表時出錯：', e);
    }
    
    // 拖延行為數據
    const procrastinationData = [
        { category: '0-15 minutes', value: 7.5, percentage: 26.1 },
        { category: '16-30 minutes', value: 23, percentage: 39.1 },
        { category: '31-60 minutes', value: 45, percentage: 21.7 },
        { category: '60+ minutes', value: 75, percentage: 13.0 }
    ];
    
    // 計算拖延行為統計數據
    const procrastinationStats = calculateStatistics(procrastinationData);
    console.log('拖延行為統計數據:', procrastinationStats);
    
    // 生成拖延行為正態曲線
    const procrastinationCurve = generateNormalCurve(procrastinationStats.mean, procrastinationStats.stdDev, 50);
    
    // 繪製拖延行為圖
    try {
        console.log('繪製拖延行為圖表');
        const procrastinationCtx = document.getElementById('procrastinationChart').getContext('2d');
        new Chart(procrastinationCtx, {
            type: 'line',
            data: {
                labels: procrastinationCurve.labels,
                datasets: [{
                    label: 'Normal Distribution',
                    data: procrastinationCurve.data,
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: [
                            'Mean: ' + procrastinationStats.mean.toFixed(2) + ' minutes',
                            'Median: ' + procrastinationStats.median.toFixed(2) + ' minutes',
                            'Mode: 16-30 minutes',
                            'Standard Deviation: ' + procrastinationStats.stdDev.toFixed(2) + ' minutes'
                        ]
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Probability Density'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Minutes'
                        }
                    }
                }
            }
        });
    } catch (e) {
        console.error('繪製拖延行為圖表時出錯：', e);
    }
    
    console.log('所有圖表繪製完成！');
});
