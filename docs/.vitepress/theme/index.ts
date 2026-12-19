import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ComposeBuilder from './components/ComposeBuilder.vue'
import MoviDockHome from './components/MoviDockHome.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ComposeBuilder', ComposeBuilder)
    app.component('MoviDockHome', MoviDockHome)
  }
} satisfies Theme
