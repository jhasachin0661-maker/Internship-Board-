import { ThemeProvider } from '../components/layout/ThemeContext'
import { ToastProvider } from '../components/ui/ToastProvider'
import { AppRouter } from './router'

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </ThemeProvider>
  )
}

export default App
