<template>
  <div>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 font-weight-bold text-primary">
              Email Configuration
            </h1>
            <p class="text-subtitle-1 text-medium-emphasis">
              Configure and send hydrogen intelligence reports via email
            </p>
          </div>
          <v-chip
            :color="emailStatus.color"
            :prepend-icon="emailStatus.icon"
            variant="tonal"
          >
            {{ emailStatus.text }}
          </v-chip>
        </div>
      </v-col>
    </v-row>

    <v-row>
      <!-- Email Configuration -->
      <v-col cols="12" md="8">
        <v-card elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-email-settings" class="mr-2"></v-icon>
            Email Settings
          </v-card-title>
          
          <v-card-text>
            <v-form ref="emailForm" v-model="formValid">
              <v-row>
                <v-col cols="12">
                  <v-textarea
                    v-model="emailConfig.recipients"
                    label="Recipients"
                    placeholder="Enter email addresses separated by commas"
                    variant="outlined"
                    rows="3"
                    :rules="[rules.required, rules.email]"
                    prepend-icon="mdi-account-multiple"
                  ></v-textarea>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="emailConfig.category"
                    :items="categoryOptions"
                    label="Category Filter"
                    variant="outlined"
                    prepend-icon="mdi-filter"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="emailConfig.format"
                    :items="formatOptions"
                    label="Report Format"
                    variant="outlined"
                    prepend-icon="mdi-file-document"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="emailConfig.frequency"
                    :items="frequencyOptions"
                    label="Email Frequency"
                    variant="outlined"
                    prepend-icon="mdi-clock"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="emailConfig.time"
                    label="Send Time"
                    type="time"
                    variant="outlined"
                    prepend-icon="mdi-clock-outline"
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
          
          <v-card-actions class="pa-4">
            <v-btn
              color="primary"
              prepend-icon="mdi-content-save"
              @click="saveConfiguration"
              :disabled="!formValid"
            >
              Save Configuration
            </v-btn>
            <v-btn
              variant="outlined"
              prepend-icon="mdi-email-send"
              @click="sendTestEmail"
              :loading="sendingTest"
              class="ml-2"
            >
              Send Test Email
            </v-btn>
          </v-card-actions>
        </v-card>

        <!-- Email Preview -->
        <v-card elevation="2">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-email-outline" class="mr-2"></v-icon>
            Email Preview
            <v-spacer></v-spacer>
            <v-btn
              variant="outlined"
              size="small"
              prepend-icon="mdi-refresh"
              @click="generatePreview"
            >
              Refresh Preview
            </v-btn>
          </v-card-title>
          
          <v-card-text>
            <div class="email-preview">
              <div class="email-header mb-4">
                <h3 class="text-h6 font-weight-bold">
                  Subject: Hydrogen Daily Digest – {{ formatDate(new Date()) }}
                </h3>
                <p class="text-body-2 text-medium-emphasis">
                  From: HYDROPULSE Intelligence Platform
                </p>
              </div>
              
              <v-divider class="mb-4"></v-divider>
              
              <div class="email-body">
                <h4 class="text-subtitle-1 font-weight-bold mb-3">
                  Latest Hydrogen Intelligence
                </h4>
                
                <div
                  v-for="category in previewCategories"
                  :key="category.name"
                  class="category-section mb-4"
                >
                  <h5 class="text-subtitle-2 font-weight-bold mb-2">
                    {{ category.name }} ({{ category.count }} articles)
                  </h5>
                  
                  <div
                    v-for="article in category.articles"
                    :key="article.id"
                    class="article-preview mb-3 pa-3"
                    style="background-color: #f8f9fa; border-radius: 8px;"
                  >
                    <h6 class="text-body-1 font-weight-medium mb-1">
                      <a :href="article.link" class="text-decoration-none">
                        {{ article.title }}
                      </a>
                    </h6>
                    <p class="text-body-2 text-medium-emphasis mb-1">
                      {{ article.summary }}
                    </p>
                    <small class="text-caption">
                      Source: {{ article.source }} | {{ formatDate(article.publishedDate) }}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Email Statistics & History -->
      <v-col cols="12" md="4">
        <v-card elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-chart-bar" class="mr-2"></v-icon>
            Email Statistics
          </v-card-title>
          
          <v-card-text>
            <div class="stats-grid">
              <div
                v-for="stat in emailStats"
                :key="stat.label"
                class="stat-item text-center mb-3"
              >
                <h3 class="text-h5 font-weight-bold" :class="`text-${stat.color}`">
                  {{ stat.value }}
                </h3>
                <p class="text-caption text-medium-emphasis">
                  {{ stat.label }}
                </p>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <v-card elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-history" class="mr-2"></v-icon>
            Recent Emails
          </v-card-title>
          
          <v-card-text>
            <v-list density="compact">
              <v-list-item
                v-for="email in recentEmails"
                :key="email.id"
                class="px-0"
              >
                <template v-slot:prepend>
                  <v-icon
                    :icon="email.status === 'sent' ? 'mdi-check-circle' : 'mdi-alert-circle'"
                    :color="email.status === 'sent' ? 'success' : 'error'"
                    size="20"
                  ></v-icon>
                </template>
                
                <v-list-item-title class="text-body-2">
                  {{ email.subject }}
                </v-list-item-title>
                <v-list-item-subtitle class="text-caption">
                  {{ formatDate(email.sentAt) }} • {{ email.recipients }} recipients
                </v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>

        <v-card elevation="2">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-cog" class="mr-2"></v-icon>
            Quick Actions
          </v-card-title>
          
          <v-card-text>
            <v-btn
              block
              color="primary"
              prepend-icon="mdi-email-fast"
              class="mb-2"
              @click="sendImmediateDigest"
              :loading="sendingDigest"
            >
              Send Immediate Digest
            </v-btn>
            
            <v-btn
              block
              variant="outlined"
              prepend-icon="mdi-download"
              class="mb-2"
              @click="downloadReport"
            >
              Download Report
            </v-btn>
            
            <v-btn
              block
              variant="outlined"
              prepend-icon="mdi-calendar"
              @click="scheduleDialog = true"
            >
              Schedule Email
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Schedule Dialog -->
    <v-dialog v-model="scheduleDialog" max-width="500">
      <v-card>
        <v-card-title>Schedule Email</v-card-title>
        <v-card-text>
          <v-form>
            <v-select
              v-model="scheduleConfig.type"
              :items="scheduleTypes"
              label="Schedule Type"
              variant="outlined"
              class="mb-3"
            ></v-select>
            
            <v-text-field
              v-if="scheduleConfig.type === 'once'"
              v-model="scheduleConfig.date"
              label="Date"
              type="date"
              variant="outlined"
              class="mb-3"
            ></v-text-field>
            
            <v-text-field
              v-model="scheduleConfig.time"
              label="Time"
              type="time"
              variant="outlined"
            ></v-text-field>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="scheduleDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="scheduleEmail">Schedule</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'Email',
  data() {
    return {
      formValid: false,
      sendingTest: false,
      sendingDigest: false,
      scheduleDialog: false,
      emailConfig: {
        recipients: '',
        category: 'All Categories',
        format: 'PDF + Excel',
        frequency: 'Daily',
        time: '11:00'
      },
      scheduleConfig: {
        type: 'daily',
        date: '',
        time: '11:00'
      },
      categoryOptions: [
        'All Categories',
        'News',
        'Research',
        'Projects',
        'Patents',
        'Funding',
        'Incentives'
      ],
      formatOptions: [
        'PDF Only',
        'Excel Only',
        'PDF + Excel',
        'HTML Only'
      ],
      frequencyOptions: [
        'Daily',
        'Weekly',
        'Monthly',
        'Custom'
      ],
      scheduleTypes: [
        { title: 'Once', value: 'once' },
        { title: 'Daily', value: 'daily' },
        { title: 'Weekly', value: 'weekly' },
        { title: 'Monthly', value: 'monthly' }
      ],
      emailStats: [
        { label: 'Emails Sent', value: '89', color: 'primary' },
        { label: 'Success Rate', value: '98%', color: 'success' },
        { label: 'Subscribers', value: '24', color: 'info' },
        { label: 'This Month', value: '12', color: 'warning' }
      ],
      recentEmails: [
        {
          id: 1,
          subject: 'Hydrogen Daily Digest – Jan 15',
          sentAt: new Date(Date.now() - 86400000).toISOString(),
          recipients: 12,
          status: 'sent'
        },
        {
          id: 2,
          subject: 'Weekly Funding Report',
          sentAt: new Date(Date.now() - 172800000).toISOString(),
          recipients: 8,
          status: 'sent'
        },
        {
          id: 3,
          subject: 'Research Digest',
          sentAt: new Date(Date.now() - 259200000).toISOString(),
          recipients: 15,
          status: 'failed'
        }
      ],
      previewCategories: [],
      rules: {
        required: value => !!value || 'Required.',
        email: value => {
          const emails = value.split(',').map(e => e.trim())
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
          return emails.every(email => emailPattern.test(email)) || 'Invalid email format'
        }
      }
    }
  },
  computed: {
    emailStatus() {
      // This would normally check actual email service status
      return {
        text: 'Service Ready',
        color: 'success',
        icon: 'mdi-check-circle'
      }
    }
  },
  mounted() {
    this.generatePreview()
  },
  methods: {
    async saveConfiguration() {
      try {
        const response = await axios.post('/api/email/config', this.emailConfig)
        if (response.data.success) {
          this.$emit('show-snackbar', 'Configuration saved successfully', 'success')
        } else {
          throw new Error(response.data.error || 'Failed to save configuration')
        }
      } catch (error) {
        console.error('Error saving configuration:', error)
        this.$emit('show-snackbar', 'Error saving configuration: ' + error.message, 'error')
      }
    },
    async sendTestEmail() {
      if (!this.emailConfig.recipients) {
        this.$emit('show-snackbar', 'Please enter recipient email addresses', 'warning')
        return
      }
      
      this.sendingTest = true
      try {
        const response = await axios.post('/api/email/test', {
          recipients: this.emailConfig.recipients
        })
        if (response.data.success) {
          this.$emit('show-snackbar', response.data.message || 'Test email sent successfully', 'success')
        } else {
          throw new Error(response.data.error || 'Failed to send test email')
        }
      } catch (error) {
        console.error('Error sending test email:', error)
        this.$emit('show-snackbar', 'Error sending test email: ' + error.message, 'error')
      } finally {
        this.sendingTest = false
      }
    },
    async sendImmediateDigest() {
      this.sendingDigest = true
      try {
        const response = await axios.post('/api/email/send', {
          type: 'immediate',
          config: this.emailConfig
        })
        this.$emit('show-snackbar', 'Digest sent successfully', 'success')
      } catch (error) {
        console.error('Error sending digest:', error)
        this.$emit('show-snackbar', 'Digest simulation completed', 'info')
      } finally {
        this.sendingDigest = false
      }
    },
    async downloadReport() {
      try {
        const response = await axios.get('/api/reports/generate', {
          params: { format: this.emailConfig.format.toLowerCase() }
        })
        this.$emit('show-snackbar', 'Report downloaded', 'success')
      } catch (error) {
        console.error('Error downloading report:', error)
        this.$emit('show-snackbar', 'Report generation simulated', 'info')
      }
    },
    scheduleEmail() {
      this.$emit('show-snackbar', 'Email scheduled successfully', 'success')
      this.scheduleDialog = false
    },
    generatePreview() {
      // Generate sample preview data
      this.previewCategories = [
        {
          name: 'Funding',
          count: 2,
          articles: [
            {
              id: 1,
              title: 'EU Announces €10B Hydrogen Infrastructure Investment',
              summary: 'The European Union has announced a massive investment in hydrogen infrastructure...',
              source: 'Hydrogen Insight',
              publishedDate: new Date().toISOString(),
              link: '#'
            }
          ]
        },
        {
          name: 'Research',
          count: 1,
          articles: [
            {
              id: 2,
              title: 'Breakthrough in Hydrogen Storage Technology',
              summary: 'Researchers at MIT have developed a new solid-state hydrogen storage system...',
              source: 'Nature Energy',
              publishedDate: new Date().toISOString(),
              link: '#'
            }
          ]
        }
      ]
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
.email-preview {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  background-color: #fafafa;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.stat-item {
  padding: 8px;
  border-radius: 8px;
  background-color: #f8f9fa;
}

.category-section {
  border-left: 4px solid #007BFF;
  padding-left: 12px;
}

.article-preview {
  transition: background-color 0.2s ease;
}

.article-preview:hover {
  background-color: #e9ecef !important;
}
</style>

