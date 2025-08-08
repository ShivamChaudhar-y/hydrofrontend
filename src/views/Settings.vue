<template>
  <div>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 font-weight-bold text-primary">
              Settings
            </h1>
            <p class="text-subtitle-1 text-medium-emphasis">
              Configure your HYDROPULSE platform preferences
            </p>
          </div>
          <v-btn
            color="primary"
            prepend-icon="mdi-content-save"
            @click="saveAllSettings"
            :loading="saving"
          >
            Save All
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <v-row>
      <!-- Settings Navigation -->
      <v-col cols="12" md="3">
        <v-card elevation="2">
          <v-list nav density="compact">
            <v-list-item
              v-for="section in settingSections"
              :key="section.id"
              :value="section.id"
              :active="activeSection === section.id"
              @click="activeSection = section.id"
              color="primary"
            >
              <template v-slot:prepend>
                <v-icon :icon="section.icon"></v-icon>
              </template>
              <v-list-item-title>{{ section.title }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>

      <!-- Settings Content -->
      <v-col cols="12" md="9">
        <!-- General Settings -->
        <v-card v-show="activeSection === 'general'" elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-cog" class="mr-2"></v-icon>
            General Settings
          </v-card-title>
          
          <v-card-text>
            <v-form>
              <v-row>
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="settings.general.organizationName"
                    label="Organization Name"
                    variant="outlined"
                    prepend-icon="mdi-office-building"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="settings.general.timezone"
                    :items="timezoneOptions"
                    label="Timezone"
                    variant="outlined"
                    prepend-icon="mdi-clock"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="settings.general.language"
                    :items="languageOptions"
                    label="Language"
                    variant="outlined"
                    prepend-icon="mdi-translate"
                  ></v-select>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-select
                    v-model="settings.general.dateFormat"
                    :items="dateFormatOptions"
                    label="Date Format"
                    variant="outlined"
                    prepend-icon="mdi-calendar"
                  ></v-select>
                </v-col>
                
                <v-col cols="12">
                  <v-switch
                    v-model="settings.general.darkMode"
                    label="Dark Mode"
                    color="primary"
                    inset
                  ></v-switch>
                </v-col>
                
                <v-col cols="12">
                  <v-switch
                    v-model="settings.general.autoRefresh"
                    label="Auto-refresh data"
                    color="primary"
                    inset
                  ></v-switch>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
        </v-card>

        <!-- Data Sources -->
        <v-card v-show="activeSection === 'sources'" elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-source-branch" class="mr-2"></v-icon>
            Data Sources
            <v-spacer></v-spacer>
            <v-btn
              variant="outlined"
              size="small"
              prepend-icon="mdi-plus"
              @click="addSourceDialog = true"
            >
              Add Source
            </v-btn>
          </v-card-title>
          
          <v-card-text>
            <v-data-table
              :headers="sourceHeaders"
              :items="settings.sources"
              class="elevation-0"
            >
              <template v-slot:item.active="{ item }">
                <v-switch
                  v-model="item.active"
                  color="success"
                  density="compact"
                  hide-details
                ></v-switch>
              </template>
              
              <template v-slot:item.lastSync="{ item }">
                {{ formatDate(item.lastSync) }}
              </template>
              
              <template v-slot:item.actions="{ item }">
                <v-btn
                  icon="mdi-pencil"
                  variant="text"
                  size="small"
                  @click="editSource(item)"
                ></v-btn>
                <v-btn
                  icon="mdi-refresh"
                  variant="text"
                  size="small"
                  @click="syncSource(item)"
                ></v-btn>
                <v-btn
                  icon="mdi-delete"
                  variant="text"
                  size="small"
                  color="error"
                  @click="deleteSource(item)"
                ></v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>

        <!-- Notifications -->
        <v-card v-show="activeSection === 'notifications'" elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-bell" class="mr-2"></v-icon>
            Notification Preferences
          </v-card-title>
          
          <v-card-text>
            <v-form>
              <div class="notification-section mb-4">
                <h3 class="text-h6 mb-3">Email Notifications</h3>
                <v-switch
                  v-model="settings.notifications.email.enabled"
                  label="Enable email notifications"
                  color="primary"
                  inset
                  class="mb-2"
                ></v-switch>
                
                <div v-if="settings.notifications.email.enabled" class="ml-8">
                  <v-checkbox
                    v-model="settings.notifications.email.newArticles"
                    label="New articles"
                    density="compact"
                  ></v-checkbox>
                  <v-checkbox
                    v-model="settings.notifications.email.weeklyDigest"
                    label="Weekly digest"
                    density="compact"
                  ></v-checkbox>
                  <v-checkbox
                    v-model="settings.notifications.email.systemAlerts"
                    label="System alerts"
                    density="compact"
                  ></v-checkbox>
                </div>
              </div>
              
              <div class="notification-section mb-4">
                <h3 class="text-h6 mb-3">Browser Notifications</h3>
                <v-switch
                  v-model="settings.notifications.browser.enabled"
                  label="Enable browser notifications"
                  color="primary"
                  inset
                  class="mb-2"
                ></v-switch>
                
                <div v-if="settings.notifications.browser.enabled" class="ml-8">
                  <v-checkbox
                    v-model="settings.notifications.browser.breakingNews"
                    label="Breaking news"
                    density="compact"
                  ></v-checkbox>
                  <v-checkbox
                    v-model="settings.notifications.browser.reportReady"
                    label="Report ready"
                    density="compact"
                  ></v-checkbox>
                </div>
              </div>
            </v-form>
          </v-card-text>
        </v-card>

        <!-- API Configuration -->
        <v-card v-show="activeSection === 'api'" elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-api" class="mr-2"></v-icon>
            API Configuration
          </v-card-title>
          
          <v-card-text>
            <v-form>
              <v-row>
                <v-col cols="12">
                  <v-text-field
                    v-model="settings.api.geminiKey"
                    label="Gemini API Key"
                    variant="outlined"
                    type="password"
                    prepend-icon="mdi-key"
                    append-icon="mdi-eye"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="settings.api.requestLimit"
                    label="Request Limit (per hour)"
                    variant="outlined"
                    type="number"
                    prepend-icon="mdi-speedometer"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12" md="6">
                  <v-text-field
                    v-model="settings.api.timeout"
                    label="Timeout (seconds)"
                    variant="outlined"
                    type="number"
                    prepend-icon="mdi-timer"
                  ></v-text-field>
                </v-col>
                
                <v-col cols="12">
                  <v-switch
                    v-model="settings.api.enableCaching"
                    label="Enable API response caching"
                    color="primary"
                    inset
                  ></v-switch>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
        </v-card>

        <!-- Security -->
        <v-card v-show="activeSection === 'security'" elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-shield-check" class="mr-2"></v-icon>
            Security Settings
          </v-card-title>
          
          <v-card-text>
            <v-form>
              <v-row>
                <v-col cols="12">
                  <h3 class="text-h6 mb-3">Password Settings</h3>
                  <v-text-field
                    v-model="passwordForm.current"
                    label="Current Password"
                    variant="outlined"
                    type="password"
                    prepend-icon="mdi-lock"
                    class="mb-3"
                  ></v-text-field>
                  
                  <v-text-field
                    v-model="passwordForm.new"
                    label="New Password"
                    variant="outlined"
                    type="password"
                    prepend-icon="mdi-lock-plus"
                    class="mb-3"
                  ></v-text-field>
                  
                  <v-text-field
                    v-model="passwordForm.confirm"
                    label="Confirm New Password"
                    variant="outlined"
                    type="password"
                    prepend-icon="mdi-lock-check"
                    class="mb-3"
                  ></v-text-field>
                  
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-key-change"
                    @click="changePassword"
                  >
                    Change Password
                  </v-btn>
                </v-col>
                
                <v-col cols="12">
                  <v-divider class="my-4"></v-divider>
                  <h3 class="text-h6 mb-3">Two-Factor Authentication</h3>
                  <v-switch
                    v-model="settings.security.twoFactor"
                    label="Enable two-factor authentication"
                    color="primary"
                    inset
                  ></v-switch>
                </v-col>
                
                <v-col cols="12">
                  <v-divider class="my-4"></v-divider>
                  <h3 class="text-h6 mb-3">Session Management</h3>
                  <v-select
                    v-model="settings.security.sessionTimeout"
                    :items="sessionTimeoutOptions"
                    label="Session Timeout"
                    variant="outlined"
                    prepend-icon="mdi-timer-off"
                  ></v-select>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
        </v-card>

        <!-- Backup & Export -->
        <v-card v-show="activeSection === 'backup'" elevation="2" class="mb-4">
          <v-card-title class="d-flex align-center">
            <v-icon icon="mdi-backup-restore" class="mr-2"></v-icon>
            Backup & Export
          </v-card-title>
          
          <v-card-text>
            <v-row>
              <v-col cols="12" md="6">
                <v-card variant="outlined" class="pa-4 text-center">
                  <v-icon icon="mdi-download" size="48" color="primary" class="mb-3"></v-icon>
                  <h3 class="text-h6 mb-2">Export Data</h3>
                  <p class="text-body-2 text-medium-emphasis mb-3">
                    Download all your data and settings
                  </p>
                  <v-btn color="primary" @click="exportData">
                    Export Data
                  </v-btn>
                </v-card>
              </v-col>
              
              <v-col cols="12" md="6">
                <v-card variant="outlined" class="pa-4 text-center">
                  <v-icon icon="mdi-upload" size="48" color="success" class="mb-3"></v-icon>
                  <h3 class="text-h6 mb-2">Import Data</h3>
                  <p class="text-body-2 text-medium-emphasis mb-3">
                    Restore data from a backup file
                  </p>
                  <v-btn color="success" @click="importData">
                    Import Data
                  </v-btn>
                </v-card>
              </v-col>
            </v-row>
            
            <v-divider class="my-4"></v-divider>
            
            <div>
              <h3 class="text-h6 mb-3">Automatic Backup</h3>
              <v-switch
                v-model="settings.backup.enabled"
                label="Enable automatic backup"
                color="primary"
                inset
                class="mb-3"
              ></v-switch>
              
              <v-select
                v-if="settings.backup.enabled"
                v-model="settings.backup.frequency"
                :items="backupFrequencyOptions"
                label="Backup Frequency"
                variant="outlined"
                prepend-icon="mdi-calendar-clock"
              ></v-select>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Add Source Dialog -->
    <v-dialog v-model="addSourceDialog" max-width="600">
      <v-card>
        <v-card-title>Add Data Source</v-card-title>
        <v-card-text>
          <v-form>
            <v-text-field
              v-model="newSource.name"
              label="Source Name"
              variant="outlined"
              class="mb-3"
            ></v-text-field>
            
            <v-text-field
              v-model="newSource.url"
              label="RSS/API URL"
              variant="outlined"
              class="mb-3"
            ></v-text-field>
            
            <v-select
              v-model="newSource.type"
              :items="sourceTypes"
              label="Source Type"
              variant="outlined"
              class="mb-3"
            ></v-select>
            
            <v-textarea
              v-model="newSource.description"
              label="Description"
              variant="outlined"
              rows="3"
            ></v-textarea>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="addSourceDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="addSource">Add Source</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
export default {
  name: 'Settings',
  data() {
    return {
      saving: false,
      activeSection: 'general',
      addSourceDialog: false,
      settingSections: [
        { id: 'general', title: 'General', icon: 'mdi-cog' },
        { id: 'sources', title: 'Data Sources', icon: 'mdi-source-branch' },
        { id: 'notifications', title: 'Notifications', icon: 'mdi-bell' },
        { id: 'api', title: 'API', icon: 'mdi-api' },
        { id: 'security', title: 'Security', icon: 'mdi-shield-check' },
        { id: 'backup', title: 'Backup', icon: 'mdi-backup-restore' }
      ],
      settings: {
        general: {
          organizationName: 'HYDROPULSE Intelligence',
          timezone: 'UTC',
          language: 'English',
          dateFormat: 'MM/DD/YYYY',
          darkMode: false,
          autoRefresh: true
        },
        sources: [
          {
            id: 1,
            name: 'Hydrogen Insight',
            url: 'https://hydrogeninsight.com/rss',
            type: 'RSS',
            active: true,
            lastSync: new Date().toISOString()
          },
          {
            id: 2,
            name: 'Fuel Cells Works',
            url: 'https://fuelcellsworks.com/rss',
            type: 'RSS',
            active: true,
            lastSync: new Date(Date.now() - 3600000).toISOString()
          }
        ],
        notifications: {
          email: {
            enabled: true,
            newArticles: true,
            weeklyDigest: true,
            systemAlerts: false
          },
          browser: {
            enabled: false,
            breakingNews: false,
            reportReady: true
          }
        },
        api: {
          geminiKey: 'AIzaSyA61wmNIpPixI4jxNmY3s7v3R-KIZ5r07w',
          requestLimit: 1000,
          timeout: 30,
          enableCaching: true
        },
        security: {
          twoFactor: false,
          sessionTimeout: '24 hours'
        },
        backup: {
          enabled: true,
          frequency: 'Weekly'
        }
      },
      passwordForm: {
        current: '',
        new: '',
        confirm: ''
      },
      newSource: {
        name: '',
        url: '',
        type: 'RSS',
        description: ''
      },
      timezoneOptions: [
        'UTC',
        'America/New_York',
        'America/Los_Angeles',
        'Europe/London',
        'Europe/Berlin',
        'Asia/Tokyo'
      ],
      languageOptions: [
        'English',
        'Spanish',
        'French',
        'German',
        'Japanese'
      ],
      dateFormatOptions: [
        'MM/DD/YYYY',
        'DD/MM/YYYY',
        'YYYY-MM-DD'
      ],
      sourceTypes: [
        'RSS',
        'API',
        'Web Scraping'
      ],
      sessionTimeoutOptions: [
        '1 hour',
        '8 hours',
        '24 hours',
        '7 days',
        'Never'
      ],
      backupFrequencyOptions: [
        'Daily',
        'Weekly',
        'Monthly'
      ],
      sourceHeaders: [
        { title: 'Name', key: 'name', sortable: true },
        { title: 'Type', key: 'type', sortable: true },
        { title: 'Active', key: 'active', sortable: false },
        { title: 'Last Sync', key: 'lastSync', sortable: true },
        { title: 'Actions', key: 'actions', sortable: false }
      ]
    }
  },
  methods: {
    async saveAllSettings() {
      this.saving = true
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        this.$emit('show-snackbar', 'Settings saved successfully', 'success')
      } catch (error) {
        this.$emit('show-snackbar', 'Error saving settings', 'error')
      } finally {
        this.saving = false
      }
    },
    addSource() {
      this.settings.sources.push({
        id: Date.now(),
        ...this.newSource,
        active: true,
        lastSync: new Date().toISOString()
      })
      this.newSource = { name: '', url: '', type: 'RSS', description: '' }
      this.addSourceDialog = false
      this.$emit('show-snackbar', 'Source added successfully', 'success')
    },
    editSource(source) {
      this.$emit('show-snackbar', `Editing ${source.name}`, 'info')
    },
    syncSource(source) {
      source.lastSync = new Date().toISOString()
      this.$emit('show-snackbar', `Synced ${source.name}`, 'success')
    },
    deleteSource(source) {
      const index = this.settings.sources.findIndex(s => s.id === source.id)
      if (index > -1) {
        this.settings.sources.splice(index, 1)
        this.$emit('show-snackbar', 'Source deleted', 'success')
      }
    },
    changePassword() {
      if (this.passwordForm.new !== this.passwordForm.confirm) {
        this.$emit('show-snackbar', 'Passwords do not match', 'error')
        return
      }
      this.passwordForm = { current: '', new: '', confirm: '' }
      this.$emit('show-snackbar', 'Password changed successfully', 'success')
    },
    exportData() {
      this.$emit('show-snackbar', 'Data export started', 'info')
    },
    importData() {
      this.$emit('show-snackbar', 'Data import started', 'info')
    },
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.notification-section {
  border-left: 4px solid #007BFF;
  padding-left: 16px;
  background-color: #f8f9fa;
  border-radius: 0 8px 8px 0;
  padding: 16px;
}
</style>

