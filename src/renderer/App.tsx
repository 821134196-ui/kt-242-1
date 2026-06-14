import { HashRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import SearchPage from './pages/SearchPage'
import FavoritesPage from './pages/FavoritesPage'
import TagsPage from './pages/TagsPage'
import RecentPage from './pages/RecentPage'
import SettingsPage from './pages/SettingsPage'
import PreviewPage from './pages/PreviewPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<SearchPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="tags" element={<TagsPage />} />
          <Route path="recent" element={<RecentPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="/preview" element={<PreviewPage />} />
      </Routes>
    </HashRouter>
  )
}
