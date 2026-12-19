import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ComposeBuilder from './components/ComposeBuilder.vue'
import AiSetupPrompt from './components/AiSetupPrompt.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ComposeBuilder', ComposeBuilder)
    app.component('AiSetupPrompt', AiSetupPrompt)
  }
} satisfies Theme
