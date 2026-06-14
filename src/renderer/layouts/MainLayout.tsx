import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Titlebar from '../components/Titlebar'
import styles from './MainLayout.module.css'

export default function MainLayout() {
  return (
    <div className={styles.container}>
      <Titlebar />
      <div className={styles.body}>
        <Sidebar />
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
