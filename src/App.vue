<template>
  <v-app>
    <!-- Navigation Drawer -->
    <v-navigation-drawer
      v-model="drawer"
      :rail="rail"
      permanent
      @click="rail = false"
      class="elevation-2"
      color="surface"
    >
      <v-list-item
        prepend-avatar="/logo-icon.png"
        :title="rail ? '' : 'HYDROPULSE'"
        :subtitle="rail ? '' : 'AI Hydrogen Intelligence'"
        class="mb-4"
      >
        <template v-slot:append>
          <v-btn
            variant="text"
            icon="mdi-chevron-left"
            @click.stop="rail = !rail"
            size="small"
          ></v-btn>
        </template>
      </v-list-item>

      <v-divider></v-divider>

      <v-list density="compact" nav>
        <v-list-item
          v-for="item in menuItems"
          :key="item.title"
          :prepend-icon="item.icon"
          :title="item.title"
          :value="item.value"
          :to="item.to"
          color="primary"
          class="mb-1"
        ></v-list-item>
      </v-list>

      <template v-slot:append>
        <div class="pa-2">
          <v-chip
            v-if="!rail"
            color="success"
            variant="outlined"
            size="small"
            prepend-icon="mdi-circle"
          >
            Online
          </v-chip>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- App Bar -->
    <v-app-bar
      :order="-1"
      color="surface"
      elevation="1"
      height="64"
    >
      <v-app-bar-nav-icon
        variant="text"
        @click.stop="drawer = !drawer"
      ></v-app-bar-nav-icon>

      <v-toolbar-title class="font-weight-bold text-primary">
        {{ currentPageTitle }}
      </v-toolbar-title>

      <v-spacer></v-spacer>

      <!-- Search Bar -->
      <v-text-field
        v-model="searchQuery"
        prepend-inner-icon="mdi-magnify"
        placeholder="Search hydrogen intelligence..."
        variant="outlined"
        density="compact"
        hide-details
        class="mr-4"
        style="max-width: 300px;"
      ></v-text-field>

      <!-- Notifications -->
      <v-btn icon variant="text" class="mr-2">
        <v-badge color="error" content="3" offset-x="2" offset-y="2">
          <v-icon>mdi-bell</v-icon>
        </v-badge>
      </v-btn>

      <!-- User Menu -->
      <v-menu>
        <template v-slot:activator="{ props }">
          <v-btn
            icon
            v-bind="props"
            variant="text"
          >
            <v-avatar size="32" color="primary">
              <v-icon>mdi-account</v-icon>
            </v-avatar>
          </v-btn>
        </template>
        <v-list>
          <v-list-item>
            <v-list-item-title>Profile</v-list-item-title>
          </v-list-item>
          <v-list-item>
            <v-list-item-title>Settings</v-list-item-title>
          </v-list-item>
          <v-divider></v-divider>
          <v-list-item>
            <v-list-item-title>Logout</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- Main Content -->
    <v-main class="bg-background">
      <v-container fluid class="pa-6">
        <router-view></router-view>
      </v-container>
    </v-main>

    <!-- Speed Dial for Quick Actions -->
    <v-speed-dial
      v-model="fab"
      location="bottom end"
      transition="slide-y-reverse-transition"
    >
      <template v-slot:activator="{ props: activatorProps }">
        <v-fab
          v-bind="activatorProps"
          color="primary"
          icon="mdi-plus"
          size="large"
        ></v-fab>
      </template>

      <v-fab
        color="accent"
        icon="mdi-email-fast"
        size="small"
        @click="quickEmail"
      ></v-fab>

      <v-fab
        color="info"
        icon="mdi-refresh"
        size="small"
        @click="refreshData"
      ></v-fab>

      <v-fab
        color="warning"
        icon="mdi-file-download"
        size="small"
        @click="downloadReport"
      ></v-fab>
    </v-speed-dial>

    <!-- Snackbar for notifications -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="snackbar.timeout"
      location="top right"
    >
      {{ snackbar.text }}
      <template v-slot:actions>
        <v-btn
          variant="text"
          @click="snackbar.show = false"
        >
          Close
        </v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      drawer: true,
      rail: false,
      fab: false,
      searchQuery: '',
      snackbar: {
        show: false,
        text: '',
        color: 'success',
        timeout: 3000
      },
      menuItems: [
        {
          title: 'Dashboard',
          icon: 'mdi-view-dashboard',
          value: 'dashboard',
          to: '/'
        },
        {
          title: 'Articles',
          icon: 'mdi-newspaper',
          value: 'articles',
          to: '/articles'
        },
        {
          title: 'Email',
          icon: 'mdi-email',
          value: 'email',
          to: '/email'
        },
        {
          title: 'Reports',
          icon: 'mdi-chart-line',
          value: 'reports',
          to: '/reports'
        },
        {
          title: 'Settings',
          icon: 'mdi-cog',
          value: 'settings',
          to: '/settings'
        }
      ]
    }
  },
  computed: {
    currentPageTitle() {
      const route = this.$route
      const item = this.menuItems.find(item => item.to === route.path)
      return item ? item.title : 'HYDROPULSE'
    }
  },
  methods: {
    quickEmail() {
      this.$router.push('/email')
      this.showSnackbar('Quick email access', 'info')
    },
    refreshData() {
      this.showSnackbar('Refreshing data...', 'info')
      // Emit event to refresh data
      this.$root.$emit('refresh-data')
    },
    downloadReport() {
      this.showSnackbar('Generating report...', 'warning')
      // Implement report download
    },
    showSnackbar(text, color = 'success') {
      this.snackbar.text = text
      this.snackbar.color = color
      this.snackbar.show = true
    }
  }
}
</script>

<style scoped>
.v-navigation-drawer {
  border-right: 1px solid rgba(0, 0, 0, 0.12) !important;
}

.v-app-bar {
  border-bottom: 1px solid rgba(0, 0, 0, 0.12) !important;
}

.v-main {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}
</style>

