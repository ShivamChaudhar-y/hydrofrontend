<template>
  <div>
    <!-- Header -->
    <v-row class="mb-4">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 font-weight-bold text-primary">
              Hydrogen Intelligence Articles
            </h1>
            <p class="text-subtitle-1 text-medium-emphasis">
              Latest insights from {{ totalArticles }} articles across {{ activeSources }} sources
            </p>
          </div>
          <v-btn
            color="primary"
            prepend-icon="mdi-refresh"
            @click="refreshArticles"
            :loading="loading"
          >
            Refresh
          </v-btn>
        </div>
      </v-col>
    </v-row>

    <!-- Filters -->
    <v-row class="mb-4">
      <v-col cols="12" md="4">
        <v-select
          v-model="selectedCategory"
          :items="categoryOptions"
          label="Category"
          prepend-icon="mdi-filter"
          variant="outlined"
          density="compact"
          @update:model-value="filterArticles"
        ></v-select>
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-model="selectedSource"
          :items="sourceOptions"
          label="Source"
          prepend-icon="mdi-source-branch"
          variant="outlined"
          density="compact"
          @update:model-value="filterArticles"
        ></v-select>
      </v-col>
      <v-col cols="12" md="4">
        <v-text-field
          v-model="searchQuery"
          label="Search articles..."
          prepend-icon="mdi-magnify"
          variant="outlined"
          density="compact"
          clearable
          @input="searchArticles"
        ></v-text-field>
      </v-col>
    </v-row>

    <!-- Articles Grid -->
    <v-row v-if="filteredArticles.length > 0">
      <v-col
        v-for="article in paginatedArticles"
        :key="article.id"
        cols="12"
        md="6"
        lg="4"
      >
        <v-card
          class="article-card"
          elevation="2"
          @click="openArticle(article)"
        >
          <v-card-title class="pb-2">
            <div class="d-flex align-start justify-space-between">
              <h3 class="text-h6 font-weight-medium line-clamp-2">
                {{ article.title }}
              </h3>
              <v-chip
                :color="getCategoryColor(article.category)"
                size="small"
                variant="tonal"
                class="ml-2"
              >
                {{ article.category }}
              </v-chip>
            </div>
          </v-card-title>
          
          <v-card-text class="pb-2">
            <p class="text-body-2 text-medium-emphasis line-clamp-3 mb-3">
              {{ article.summary }}
            </p>
            
            <div class="d-flex align-center justify-space-between">
              <div class="d-flex align-center">
                <v-avatar size="24" color="primary" class="mr-2">
                  <v-icon size="16">mdi-web</v-icon>
                </v-avatar>
                <span class="text-caption">{{ article.source }}</span>
              </div>
              <span class="text-caption text-medium-emphasis">
                {{ formatDate(article.publishedDate) }}
              </span>
            </div>
          </v-card-text>

          <v-card-actions class="pt-0">
            <v-btn
              variant="text"
              size="small"
              prepend-icon="mdi-open-in-new"
              @click.stop="openExternalLink(article.link)"
            >
              Read More
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn
              icon="mdi-bookmark-outline"
              variant="text"
              size="small"
              @click.stop="bookmarkArticle(article)"
            ></v-btn>
            <v-btn
              icon="mdi-share-variant"
              variant="text"
              size="small"
              @click.stop="shareArticle(article)"
            ></v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <!-- Empty State -->
    <v-row v-else>
      <v-col cols="12">
        <v-card class="pa-8 text-center" variant="outlined">
          <v-icon
            icon="mdi-newspaper-variant-outline"
            size="64"
            color="grey-lighten-1"
            class="mb-4"
          ></v-icon>
          <h3 class="text-h5 mb-2">No articles found</h3>
          <p class="text-body-1 text-medium-emphasis mb-4">
            Try adjusting your filters or search terms
          </p>
          <v-btn
            color="primary"
            prepend-icon="mdi-refresh"
            @click="refreshArticles"
          >
            Refresh Articles
          </v-btn>
        </v-card>
      </v-col>
    </v-row>

    <!-- Pagination -->
    <v-row v-if="filteredArticles.length > itemsPerPage" class="mt-4">
      <v-col cols="12" class="d-flex justify-center">
        <v-pagination
          v-model="currentPage"
          :length="totalPages"
          :total-visible="7"
          color="primary"
        ></v-pagination>
      </v-col>
    </v-row>

    <!-- Article Dialog -->
    <v-dialog
      v-model="articleDialog"
      max-width="800"
      scrollable
    >
      <v-card v-if="selectedArticle">
        <v-card-title class="d-flex align-center">
          <h2 class="text-h5 font-weight-bold">
            {{ selectedArticle.title }}
          </h2>
          <v-spacer></v-spacer>
          <v-btn
            icon="mdi-close"
            variant="text"
            @click="articleDialog = false"
          ></v-btn>
        </v-card-title>
        
        <v-divider></v-divider>
        
        <v-card-text class="pa-6">
          <div class="d-flex align-center mb-4">
            <v-chip
              :color="getCategoryColor(selectedArticle.category)"
              variant="tonal"
              class="mr-3"
            >
              {{ selectedArticle.category }}
            </v-chip>
            <span class="text-body-2">{{ selectedArticle.source }}</span>
            <v-spacer></v-spacer>
            <span class="text-caption text-medium-emphasis">
              {{ formatDate(selectedArticle.publishedDate) }}
            </span>
          </div>
          
          <p class="text-body-1 mb-4">
            {{ selectedArticle.summary }}
          </p>
          
          <v-divider class="my-4"></v-divider>
          
          <div v-if="selectedArticle.keywords" class="mb-4">
            <h4 class="text-subtitle-1 mb-2">Keywords</h4>
            <v-chip
              v-for="keyword in selectedArticle.keywords"
              :key="keyword"
              size="small"
              variant="outlined"
              class="mr-2 mb-2"
            >
              {{ keyword }}
            </v-chip>
          </div>
        </v-card-text>
        
        <v-card-actions class="pa-6 pt-0">
          <v-btn
            color="primary"
            prepend-icon="mdi-open-in-new"
            @click="openExternalLink(selectedArticle.link)"
          >
            Read Full Article
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn
            variant="outlined"
            prepend-icon="mdi-bookmark"
            @click="bookmarkArticle(selectedArticle)"
          >
            Bookmark
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'Articles',
  data() {
    return {
      loading: false,
      articles: [],
      filteredArticles: [],
      selectedCategory: 'All',
      selectedSource: 'All',
      searchQuery: '',
      currentPage: 1,
      itemsPerPage: 9,
      articleDialog: false,
      selectedArticle: null,
      totalArticles: 0,
      activeSources: 0
    }
  },
  computed: {
    categoryOptions() {
      const categories = ['All', ...new Set(this.articles.map(a => a.category))]
      return categories.map(cat => ({ title: cat, value: cat }))
    },
    sourceOptions() {
      const sources = ['All', ...new Set(this.articles.map(a => a.source))]
      return sources.map(source => ({ title: source, value: source }))
    },
    paginatedArticles() {
      const start = (this.currentPage - 1) * this.itemsPerPage
      const end = start + this.itemsPerPage
      return this.filteredArticles.slice(start, end)
    },
    totalPages() {
      return Math.ceil(this.filteredArticles.length / this.itemsPerPage)
    }
  },
  async mounted() {
    await this.loadArticles()
  },
  methods: {
    async loadArticles() {
      this.loading = true
      try {
        const response = await axios.get('/api/articles')
        if (response.data.success) {
          this.articles = response.data.data.articles || []
          this.filteredArticles = [...this.articles]
          this.totalArticles = response.data.data.total || this.articles.length
          this.activeSources = new Set(this.articles.map(a => a.source)).size
        }
      } catch (error) {
        console.error('Error loading articles:', error)
        // Use sample data for demo
        this.loadSampleData()
      } finally {
        this.loading = false
      }
    },
    loadSampleData() {
      this.articles = [
        {
          id: 1,
          title: 'EU Announces €10B Hydrogen Infrastructure Investment',
          summary: 'The European Union has announced a massive €10 billion investment in hydrogen infrastructure, focusing on green hydrogen production and distribution networks across member states.',
          category: 'Funding',
          source: 'Hydrogen Insight',
          publishedDate: new Date(Date.now() - 86400000).toISOString(),
          link: 'https://example.com/eu-hydrogen-investment',
          keywords: ['EU', 'investment', 'infrastructure', 'green hydrogen']
        },
        {
          id: 2,
          title: 'Breakthrough in Hydrogen Storage Technology',
          summary: 'Researchers at MIT have developed a new solid-state hydrogen storage system that could revolutionize hydrogen transportation and storage efficiency.',
          category: 'Research',
          source: 'Nature Energy',
          publishedDate: new Date(Date.now() - 172800000).toISOString(),
          link: 'https://example.com/hydrogen-storage-breakthrough',
          keywords: ['storage', 'technology', 'MIT', 'solid-state']
        },
        {
          id: 3,
          title: 'Japan Launches World\'s Largest Hydrogen Plant',
          summary: 'Japan has officially opened the world\'s largest green hydrogen production facility, capable of producing 1,200 tons of hydrogen annually using renewable energy.',
          category: 'Projects',
          source: 'H2 View',
          publishedDate: new Date(Date.now() - 259200000).toISOString(),
          link: 'https://example.com/japan-hydrogen-plant',
          keywords: ['Japan', 'production', 'green hydrogen', 'renewable energy']
        }
      ]
      this.filteredArticles = [...this.articles]
      this.totalArticles = this.articles.length
      this.activeSources = new Set(this.articles.map(a => a.source)).size
    },
    async refreshArticles() {
      await this.loadArticles()
      this.$emit('show-snackbar', 'Articles refreshed', 'success')
    },
    filterArticles() {
      this.filteredArticles = this.articles.filter(article => {
        const categoryMatch = this.selectedCategory === 'All' || article.category === this.selectedCategory
        const sourceMatch = this.selectedSource === 'All' || article.source === this.selectedSource
        return categoryMatch && sourceMatch
      })
      this.currentPage = 1
    },
    searchArticles() {
      if (!this.searchQuery) {
        this.filterArticles()
        return
      }
      
      const query = this.searchQuery.toLowerCase()
      this.filteredArticles = this.articles.filter(article => {
        const titleMatch = article.title.toLowerCase().includes(query)
        const summaryMatch = article.summary.toLowerCase().includes(query)
        const keywordMatch = article.keywords?.some(k => k.toLowerCase().includes(query))
        return titleMatch || summaryMatch || keywordMatch
      })
      this.currentPage = 1
    },
    openArticle(article) {
      this.selectedArticle = article
      this.articleDialog = true
    },
    openExternalLink(url) {
      window.open(url, '_blank')
    },
    bookmarkArticle(article) {
      this.$emit('show-snackbar', `Bookmarked: ${article.title}`, 'success')
    },
    shareArticle(article) {
      if (navigator.share) {
        navigator.share({
          title: article.title,
          text: article.summary,
          url: article.link
        })
      } else {
        // Fallback to clipboard
        navigator.clipboard.writeText(article.link)
        this.$emit('show-snackbar', 'Link copied to clipboard', 'info')
      }
    },
    getCategoryColor(category) {
      const colors = {
        'Funding': 'success',
        'Research': 'info',
        'Projects': 'warning',
        'Patents': 'error',
        'News': 'primary',
        'Incentives': 'purple'
      }
      return colors[category] || 'grey'
    },
    formatDate(dateString) {
      const date = new Date(dateString)
      const now = new Date()
      const diffTime = Math.abs(now - date)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) return 'Yesterday'
      if (diffDays < 7) return `${diffDays} days ago`
      return date.toLocaleDateString()
    }
  }
}
</script>

<style scoped>
.article-card {
  transition: all 0.3s ease;
  cursor: pointer;
  height: 100%;
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>

