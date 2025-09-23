import { ThemeProvider } from "@/components/theme-provider"
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter } from "react-router-dom"
import Page from './Page.tsx'
document.documentElement.dir = "rtl"; // Add this line


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <BrowserRouter>
        <Page />      
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
