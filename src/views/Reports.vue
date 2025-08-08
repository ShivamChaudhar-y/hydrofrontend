<template>
  <div>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 font-weight-bold text-primary">
              Reports & Analytics
            </h1>
            <p class="text-subtitle-1 text-medium-emphasis">
              Generate and download comprehensive hydrogen intelligence reports
            </p>
          </div>
          <v-btn
            color="primary"
            prepend-icon="mdi-plus"
            @click="newReportDialog = true"
          >
            New Report
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <!-- Report Generation -->
    <v-row class="mb-6">
      <v-col cols="12" md="8">
        <v-card elevation="2">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-file-document-plus" class="mr-2"></v-icon>
            Generate Report
          </v-card-title>
          
          <v-card-text>
            <v-form ref="reportForm" v-model="formValid">
              <v-row>
                <v-col cols="12" md="6">
                  <v-select
                    v-model="reportConfig.type"
                    :items="reportTypes"
                    label="Report Type"
                    variant="outlined"
                    prepend-icon="mdi-file-chart"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="reportConfig.format"
                    :items="formatOptions"
                    label="Format"
                    variant="outlined"
                    prepend-icon="mdi-file-download"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="reportConfig.dateFrom"
                    label="From Date"
                    type="date"
                    variant="outlined"
                    prepend-icon="mdi-calendar-start"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="reportConfig.dateTo"
                    label="To Date"
                    type="date"
                    variant="outlined"
                    prepend-icon="mdi-calendar-end"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12">
                  <v-select
                    v-model="reportConfig.categories"
                    :items="categoryOptions"
                    label="Categories"
                    variant="outlined"
                    multiple
                    chips
                    prepend-icon="mdi-tag-multiple"
                  ></v-select>
                </v-col>
                
                <v-col cols="12">
                  <v-select
                    v-model="reportConfig.sources"
                    :items="sourceOptions"
                    label="Sources"
                    variant="outlined"
                    multiple
                    chips
                    prepend-icon="mdi-source-branch"
                  ></v-select>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
          
          <v-card-actions class="pa-4">
            <v-btn
              color="primary"
              prepend-icon="mdi-file-download"
              @click="generateReport"
              :loading="generating"
              :disabled="!formValid"
            >
              Generate Report
            </v-btn>
            <v-btn
              variant="outlined"
              prepend-icon="mdi-eye"
              @click="previewReport"
              class="ml-2"
            >
              Preview
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <!-- Quick Stats -->
      <v-col cols="12" md="4">
        <v-card elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-speedometer" class="mr-2"></v-icon>
            Quick Stats
          </v-card-title>
          
          <v-card-text>
            <div class="stats-list">
              <div
                v-for="stat in quickStats"
                :key="stat.label"
                class="d-flex align-center justify-space-between mb-3"
              >
                <div class="d-flex align-center">
                  <v-icon :icon="stat.icon" :color="stat.color" class="mr-2"></v-icon>
                  <span class="text-body-2">{{ stat.label }}</span>
                </div>
                <span class="text-h6 font-weight-bold" :class="`text-${stat.color}`">
                  {{ stat.value }}
                </span>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <v-card elevation="2">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-trending-up" class="mr-2"></v-icon>
            Trending Topics
          </v-card-title>
          
          <v-card-text>
            <v-chip
              v-for="topic in trendingTopics"
              :key="topic.name"
              :color="topic.color"
              size="small"
              variant="tonal"
              class="mr-2 mb-2"
            >
              {{ topic.name }}
              <v-icon end size="16">mdi-trending-up</v-icon>
            </v-chip>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Recent Reports -->
    <v-row>
      <v-col cols="12">
        <v-card elevation="2">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-history" class="mr-2"></v-icon>
            Recent Reports
            <v-spacer></v-spacer>
            <v-text-field
              v-model="searchReports"
              placeholder="Search reports..."
              variant="outlined"
              density="compact"
              prepend-inner-icon="mdi-magnify"
              hide-details
              style="max-width: 300px;"
            ></v-text-field>
          </v-card-title>
          
          <v-data-table
            :headers="reportHeaders"
            :items="filteredReports"
            :items-per-page="10"
            class="elevation-0"
          >
            <template v-slot:item.type="{ item }">
              <v-chip
                :color="getReportTypeColor(item.type)"
                size="small"
                variant="tonal"
              >
                {{ item.type }}
              </v-chip>
            </template>
            
            <template v-slot:item.status="{ item }">
              <v-chip
                :color="item.status === 'completed' ? 'success' : item.status === 'failed' ? 'error' : 'warning'"
                size="small"
                variant="tonal"
              >
                {{ item.status }}
              </v-chip>
            </template>
            
            <template v-slot:item.createdAt="{ item }">
              {{ formatDate(item.createdAt) }}
            </template>
            
            <template v-slot:item.actions="{ item }">
              <v-btn
                icon="mdi-download"
                variant="text"
                size="small"
                @click="downloadReport(item)"
                :disabled="item.status !== 'completed'"
              ></v-btn>
              <v-btn
                icon="mdi-eye"
                variant="text"
                size="small"
                @click="viewReport(item)"
                :disabled="item.status !== 'completed'"
              ></v-btn>
              <v-btn
                icon="mdi-delete"
                variant="text"
                size="small"
                color="error"
                @click="deleteReport(item)"
              ></v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>

    <!-- New Report Dialog -->
    <v-dialog v-model="newReportDialog" max-width="600">
      <v-card>
        <v-card-title>Create New Report</v-card-title>
        <v-card-text>
          <v-form>
            <v-text-field
              v-model="newReport.name"
              label="Report Name"
              variant="outlined"
              class="mb-3"
            ></v-text-field>
            
            <v-textarea
              v-model="newReport.description"
              label="Description"
              variant="outlined"
              rows="3"
              class="mb-3"
            ></v-textarea>
            
            <v-select
              v-model="newReport.template"
              :items="reportTemplates"
              label="Template"
              variant="outlined"
            ></v-select>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="newReportDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="createReport">Create</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Report Preview Dialog -->
    <v-dialog v-model="previewDialog" max-width="900" scrollable>
      <v-card>
        <v-card-title class="d-flex align-center">
          Report Preview
          <v-spacer></v-spacer>
          <v-btn
            icon="mdi-close"
            variant="text"
            @click="previewDialog = false"
          ></v-btn>
        </v-card-title>
        
        <v-divider></v-divider>
        
        <v-card-text class="pa-6">
          <div class="report-preview">
            <h2 class="text-h5 font-weight-bold mb-4">
              {{ reportConfig.type }} Report
            </h2>
            
            <div class="report-meta mb-4">
              <p><strong>Period:</strong> {{ reportConfig.dateFrom }} to {{ reportConfig.dateTo }}</p>
              <p><strong>Categories:</strong> {{ reportConfig.categories.join(', ') }}</p>
              <p><strong>Sources:</strong> {{ reportConfig.sources.join(', ') }}</p>
            </div>
            
            <v-divider class="mb-4"></v-divider>
            
            <div class="report-content">
              <h3 class="text-h6 font-weight-bold mb-3">Executive Summary</h3>
              <p class="text-body-1 mb-4">
                This report provides a comprehensive analysis of hydrogen industry developments 
                during the specified period. Key findings include significant growth in funding 
                activities, breakthrough research developments, and expanding project pipelines.
              </p>
              
              <h3 class="text-h6 font-weight-bold mb-3">Key Metrics</h3>
              <v-row class="mb-4">
                <v-col
                  v-for="metric in previewMetrics"
                  :key="metric.label"
                  cols="6"
                  md="3"
                >
                  <v-card variant="outlined" class="text-center pa-3">
                    <h4 class="text-h5 font-weight-bold" :class="`text-${metric.color}`">
                      {{ metric.value }}
                    </h4>
                    <p class="text-caption">{{ metric.label }}</p>
                  </v-card>
                </v-col>
              </v-row>
              
              <h3 class="text-h6 font-weight-bold mb-3">Category Breakdown</h3>
              <p class="text-body-2 text-medium-emphasis">
                Detailed analysis by category would appear here in the full report...
              </p>
            </div>
          </div>
        </v-card-text>
        
        <v-card-actions class="pa-6">
          <v-btn
            color="primary"
            prepend-icon="mdi-file-download"
            @click="generateReport"
          >
            Generate Full Report
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn @click="previewDialog = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'Reports',
  data() {
    return {
      formValid: false,
      generating: false,
      newReportDialog: false,
      previewDialog: false,
      searchReports: '',
      reportConfig: {
        type: 'Comprehensive Analysis',
        format: 'PDF',
        dateFrom: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        dateTo: new Date().toISOString().split('T')[0],
        categories: ['All'],
        sources: ['All']
      },
      newReport: {
        name: '',
        description: '',
        template: 'Standard Report'
      },
      reportTypes: [
        'Comprehensive Analysis',
        'Funding Report',
        'Research Summary',
        'Project Overview',
        'Patent Analysis',
        'Market Trends'
      ],
      formatOptions: [
        'PDF',
        'Excel',
        'PowerPoint',
        'HTML'
      ],
      categoryOptions: [
        'All',
        'News',
        'Research',
        'Projects',
        'Patents',
        'Funding',
        'Incentives'
      ],
      sourceOptions: [
        'All',
        'Hydrogen Insight',
        'Fuel Cells Works',
        'H2 View',
        'Nature Energy',
        'DOE Reports'
      ],
      reportTemplates: [
        'Standard Report',
        'Executive Summary',
        'Technical Analysis',
        'Market Research',
        'Custom Template'
      ],
      quickStats: [
        { label: 'Total Articles', value: '1,247', icon: 'mdi-newspaper', color: 'primary' },
        { label: 'Reports Generated', value: '89', icon: 'mdi-file-chart', color: 'success' },
        { label: 'Data Sources', value: '24', icon: 'mdi-source-branch', color: 'info' },
        { label: 'Categories', value: '6', icon: 'mdi-tag', color: 'warning' }
      ],
      trendingTopics: [
        { name: 'Green Hydrogen', color: 'success' },
        { name: 'Electrolysis', color: 'info' },
        { name: 'Fuel Cells', color: 'primary' },
        { name: 'Storage', color: 'warning' },
        { name: 'Infrastructure', color: 'error' }
      ],
      reportHeaders: [
        { title: 'Name', key: 'name', sortable: true },
        { title: 'Type', key: 'type', sortable: true },
        { title: 'Format', key: 'format', sortable: true },
        { title: 'Status', key: 'status', sortable: true },
        { title: 'Created', key: 'createdAt', sortable: true },
        { title: 'Actions', key: 'actions', sortable: false }
      ],
      reports: [
        {
          id: 1,
          name: 'Monthly Hydrogen Analysis - January 2025',
          type: 'Comprehensive Analysis',
          format: 'PDF',
          status: 'completed',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          size: '2.4 MB'
        },
        {
          id: 2,
          name: 'Funding Report Q4 2024',
          type: 'Funding Report',
          format: 'Excel',
          status: 'completed',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          size: '1.8 MB'
        },
        {
          id: 3,
          name: 'Research Trends Analysis',
          type: 'Research Summary',
          format: 'PowerPoint',
          status: 'processing',
          createdAt: new Date(Date.now() - 259200000).toISOString(),
          size: '-'
        }
      ],
      previewMetrics: [
        { label: 'Articles Analyzed', value: '156', color: 'primary' },
        { label: 'Sources Covered', value: '12', color: 'success' },
        { label: 'Key Insights', value: '24', color: 'info' },
        { label: 'Trends Identified', value: '8', color: 'warning' }
      ]
    }
  },
  computed: {
    filteredReports() {
      if (!this.searchReports) return this.reports
      
      const query = this.searchReports.toLowerCase()
      return this.reports.filter(report =>
        report.name.toLowerCase().includes(query) ||
        report.type.toLowerCase().includes(query)
      )
    }
  },
  methods: {
    async generateReport() {
      this.generating = true
      try {
        const response = await axios.post('/api/reports/generate', this.reportConfig)
        if (response.data.success) {
          this.$emit('show-snackbar', response.data.message || 'Report generated successfully', 'success')
          // Add new report to list
          this.reports.unshift({
            id: response.data.data.report_id || Date.now(),
            name: `${this.reportConfig.type} - ${new Date().toLocaleDateString()}`,
            type: this.reportConfig.type,
            format: this.reportConfig.format,
            status: 'completed',
            createdAt: new Date().toISOString(),
            size: response.data.data.file_size || '2.1 MB'
          })
        } else {
          throw new Error(response.data.error || 'Failed to generate report')
        }
      } catch (error) {
        console.error('Error generating report:', error)
        this.$emit('show-snackbar', 'Error generating report: ' + error.message, 'error')
      } finally {
        this.generating = false
      }
    },
    previewReport() {
      this.previewDialog = true
    },
    createReport() {
      this.reports.unshift({
        id: Date.now(),
        name: this.newReport.name,
        type: 'Custom Report',
        format: 'PDF',
        status: 'processing',
        createdAt: new Date().toISOString(),
        size: '-'
      })
      this.newReportDialog = false
      this.newReport = { name: '', description: '', template: 'Standard Report' }
      this.$emit('show-snackbar', 'Report created successfully', 'success')
    },
    downloadReport(report) {
      this.$emit('show-snackbar', `Downloading ${report.name}`, 'info')
    },
    viewReport(report) {
      this.$emit('show-snackbar', `Opening ${report.name}`, 'info')
    },
    deleteReport(report) {
      const index = this.reports.findIndex(r => r.id === report.id)
      if (index > -1) {
        this.reports.splice(index, 1)
        this.$emit('show-snackbar', 'Report deleted', 'success')
      }
    },
    getReportTypeColor(type) {
      const colors = {
        'Comprehensive Analysis': 'primary',
        'Funding Report': 'success',
        'Research Summary': 'info',
        'Project Overview': 'warning',
        'Patent Analysis': 'error',
        'Market Trends': 'purple'
      }
      return colors[type] || 'grey'
    },
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }
  }
}
</script>

<style scoped>
.stats-list {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
}

.report-preview {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 24px;
}

.report-meta {
  background-color: #f0f0f0;
  border-radius: 8px;
  padding: 16px;
}

.report-content h3 {
  color: #007BFF;
  border-bottom: 2px solid #007BFF;
  padding-bottom: 4px;
}
</style>

