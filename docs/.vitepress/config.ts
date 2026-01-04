import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Fullstack Template',
  description: 'FastAPI + SvelteKit 全栈项目模板文档',
  lang: 'zh-CN',

  themeConfig: {
    nav: [
      { text: '指南', link: '/guide/' },
      { text: 'API', link: '/api/' },
      { text: '开发', link: '/development/' },
      { text: '部署', link: '/deployment/' },
      { text: '开发方案', link: '/recipes/' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '快速开始', link: '/guide/' },
            { text: '架构设计', link: '/guide/architecture' },
            { text: '目录结构', link: '/guide/directory-structure' },
            { text: '数据流向', link: '/guide/data-flow' }
          ]
        }
      ],
      '/api/': [
        {
          text: 'API 文档',
          items: [
            { text: '概述', link: '/api/' },
            { text: '认证 API', link: '/api/auth' }
          ]
        }
      ],
      '/development/': [
        {
          text: '开发指南',
          items: [
            { text: '本地环境搭建', link: '/development/' },
            { text: '代码规范', link: '/development/code-style' },
            { text: '常用命令', link: '/development/commands' }
          ]
        }
      ],
      '/deployment/': [
        {
          text: '部署指南',
          items: [
            { text: 'Docker 部署', link: '/deployment/' },
            { text: '环境变量', link: '/deployment/env-variables' }
          ]
        }
      ],
      '/recipes/': [
        {
          text: '开发方案',
          items: [
            { text: '方案索引', link: '/recipes/' },
            { text: '响应式设计', link: '/recipes/responsive-design' },
            { text: '表单验证', link: '/recipes/form-validation' },
            { text: 'Dialog 嵌套表单', link: '/recipes/dialog-form' },
            { text: '数据表格', link: '/recipes/data-table' }
          ]
        }
      ]
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com' }
    ],

    search: {
      provider: 'local'
    },

    outline: {
      label: '页面导航',
      level: [2, 3]
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    lastUpdated: {
      text: '最后更新于'
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式'
  }
})
