import {defineConfig} from '@playwright/test'
const baseURL='http://127.0.0.1:3489'
export default defineConfig({use:{baseURL},webServer:{command:'pnpm --filter @tokencat/web start -p 3489',url:baseURL},workers:1})
