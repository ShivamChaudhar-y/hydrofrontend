<template>
  <div>
    <!-- Hero Section -->
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card
          class="pa-6 text-center"
          color="primary"
          variant="flat"
          style="background: linear-gradient(135deg, #007BFF 0%, #0056b3 100%)"
        >
          <v-card-text class="text-white">
            <h1 class="text-h3 font-weight-bold mb-2">
              Welcome to HYDROPULSE
            </h1>
            <p class="text-h6 mb-4 opacity-90">
              AI-Powered Hydrogen Intelligence Platform
            </p>
            <v-chip
              color="white"
              text-color="primary"
              size="large"
              prepend-icon="mdi-lightning-bolt"
            >
              Real-time Intelligence
            </v-chip>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Key Metrics -->
    <v-row class="mb-6">
      <v-col
        v-for="metric in metrics"
        :key="metric.title"
        cols="12"
        sm="6"
        md="3"
      >
        <v-card
          class="pa-4 text-center metric-card"
          :color="metric.color"
          variant="tonal"
          elevation="2"
        >
          <v-icon
            :icon="metric.icon"
            size="48"
            :color="metric.color"
            class="mb-3"
          ></v-icon>
          <h2 class="text-h4 font-weight-bold mb-1">
            {{ metric.value }}
          </h2>
          <p class="text-subtitle-1 text-medium-emphasis">
            {{ metric.title }}
          </p>
          <v-chip
            v-if="metric.change"
            :color="metric.changeColor"
            size="small"
            variant="outlined"
          >
            {{ metric.change }}
          </v-chip>
        </v-card>
      </v-col>
    </v-row>

    <!-- Charts and Analytics -->
    <v-row class="mb-6">
      <v-col cols="12" md="8">
        <v-card elevation="2" class="pa-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-chart-line" class="mr-2"></v-icon>
            Article Trends
            <v-spacer></v-spacer>
            <v-btn-toggle
              v-model="chartPeriod"
              variant="outlined"
              size="small"
              mandatory
            >
              <v-btn value="7d">7D</v-btn>
              <v-btn value="30d">30D</v-btn>
              <v-btn value="90d">90D</v-btn>
            </v-btn-toggle>
          </v-card-title>
          <v-card-text>
            <div class="chart-placeholder">
              <v-row>
                <v-col
                  v-for="day in 7"
                  :key="day"
                  class="text-center"
                >
                  <div
                    class="chart-bar"
                    :style="{ height: Math.random() * 100 + 20 + 'px' }"
                  ></div>
                  <small class="text-caption">Day {{ day }}</small>
                </v-col>
              </v-row>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" md="4">
        <v-card elevation="2" class="pa-4 mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-pie-chart" class="mr-2"></v-icon>
            Category Distribution
          </v-card-title>
          <v-card-text>
            <div class="category-chart">
              <v-progress-circular
                v-for="category in categories"
                :key="category.name"
                :model-value="category.percentage"
                :color="category.color"
                :size="80"
                :width="8"
                class="ma-2"
              >
                <small>{{ category.name }}</small>
              </v-progress-circular>
            </div>
          </v-card-text>
        </v-card>

        <v-card elevation="2" class="pa-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-source-branch" class="mr-2"></v-icon>
            Top Sources
          </v-card-title>
          <v-card-text>
            <v-list density="compact">
              <v-list-item
                v-for="source in topSources"
                :key="source.name"
                class="px-0"
              >
                <template v-slot:prepend>
                  <v-avatar size="24" :color="source.color">
                    <v-icon size="16">mdi-web</v-icon>
                  </v-avatar>
                </template>
                <v-list-item-title class="text-body-2">
                  {{ source.name }}
                </v-list-item-title>
                <template v-slot:append>
                  <v-chip size="x-small" variant="outlined">
                    {{ source.count }}
                  </v-chip>
                </template>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Recent Activity -->
    <v-row>
      <v-col cols="12">
        <v-card elevation="2" class="pa-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-clock-outline" class="mr-2"></v-icon>
            Recent Activity
            <v-spacer></v-spacer>
            <v-btn
              variant="outlined"
              size="small"
              prepend-icon="mdi-refresh"
              @click="refreshActivity"
            >
              Refresh
            </v-btn>
          </v-card-title>
          <v-card-text>
            <v-timeline density="compact" side="end">
              <v-timeline-item
                v-for="activity in recentActivity"
                :key="activity.id"
                :dot-color="activity.color"
                size="small"
              >
                <template v-slot:opposite>
                  <span class="text-caption text-medium-emphasis">
                    {{ activity.time }}
                  </span>
                </template>
                <div>
                  <strong>{{ activity.title }}</strong>
                  <div class="text-caption text-medium-emphasis">
                    {{ activity.description }}
                  </div>
                </div>
              </v-timeline-item>
            </v-timeline>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'Dashboard',
  data() {
    return {
      chartPeriod: '7d',
      metrics: [
        {
          title: 'Total Articles',
          value: '1,247',
          icon: 'mdi-newspaper',
          color: 'primary',
          change: '+12%',
          changeColor: 'success'
        },
        {
          title: 'Active Sources',
          value: '24',
          icon: 'mdi-source-branch',
          color: 'success',
          change: '+2',
          changeColor: 'success'
        },
        {
          title: 'Categories',
          value: '6',
          icon: 'mdi-tag-multiple',
          color: 'info',
          change: 'Stable',
          changeColor: 'info'
        },
        {
          title: 'Reports Sent',
          value: '89',
          icon: 'mdi-email-send',
          color: 'warning',
          change: '+5%',
          changeColor: 'success'
        }
      ],
      categories: [
        { name: 'News', percentage: 35, color: 'primary' },
        { name: 'Research', percentage: 25, color: 'success' },
        { name: 'Funding', percentage: 20, color: 'warning' },
        { name: 'Patents', percentage: 15, color: 'info' },
        { name: 'Projects', percentage: 5, color: 'error' }
      ],
      topSources: [
        { name: 'Hydrogen Insight', count: 45, color: 'primary' },
        { name: 'Fuel Cells Works', count: 32, color: 'success' },
        { name: 'H2 View', count: 28, color: 'info' },
        { name: 'Nature Energy', count: 21, color: 'warning' },
        { name: 'DOE Reports', count: 18, color: 'error' }
      ],
      recentActivity: [
        {
          id: 1,
          title: 'New articles processed',
          description: '15 new hydrogen articles added from 5 sources',
          time: '2 min ago',
          color: 'success'
        },
        {
          id: 2,
          title: 'Email digest sent',
          description: 'Weekly digest sent to 12 subscribers',
          time: '1 hour ago',
          color: 'info'
        },
        {
          id: 3,
          title: 'Source updated',
          description: 'Hydrogen Insight RSS feed refreshed',
          time: '3 hours ago',
          color: 'primary'
        },
        {
          id: 4,
          title: 'Report generated',
          description: 'Monthly funding report created',
          time: '1 day ago',
          color: 'warning'
        }
      ]
    }
  },
  methods: {
    refreshActivity() {
      // Simulate refresh
      this.$emit('show-snackbar', 'Activity refreshed', 'success')
    }
  }
}
</script>

<style scoped>
.metric-card {
  transition: transform 0.2s ease-in-out;
}

.metric-card:hover {
  transform: translateY(-4px);
}

.chart-placeholder {
  height: 200px;
  display: flex;
  align-items: end;
}

.chart-bar {
  background: linear-gradient(to top, #007BFF, #66b3ff);
  width: 100%;
  border-radius: 4px 4px 0 0;
  margin: 0 2px;
  transition: all 0.3s ease;
}

.chart-bar:hover {
  opacity: 0.8;
}

.category-chart {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
</style>

