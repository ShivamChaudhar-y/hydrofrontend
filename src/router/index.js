import Dashboard from '../views/Dashboard.vue'
import Articles from '../views/Articles.vue'
import Email from '../views/Email.vue'
import Reports from '../views/Reports.vue'
import Settings from '../views/Settings.vue'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/articles',
    name: 'Articles',
    component: Articles
  },
  {
    path: '/email',
    name: 'Email',
    component: Email
  },
  {
    path: '/reports',
    name: 'Reports',
    component: Reports
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  }
]

export default routes

