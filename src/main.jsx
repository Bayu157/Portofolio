import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './styles/app.css'
import './index.css'
import AdminShell from './component/admin/AdminShell.jsx'
import PagesList from './component/admin/pages/PagesList.jsx'
import CreatePage from './component/admin/pages/CreatePage.jsx'
import NavigasiPage from './component/admin/navigasi/NavigasiPage.jsx'
import HeaderEditorPage from './component/admin/navigasi/HeaderEditorPage.jsx'
import MediaPage from './component/admin/media/MediaPage.jsx'
import PostsList from './component/admin/posts/PostsList.jsx'
import PostEditor from './component/admin/posts/PostEditor.jsx'
import PostPuckEditor from './component/admin/posts/PostPuckEditor.jsx'
import EditorPage from './component/admin/editor/EditorPage.jsx'
import BlogDetailPage from './pages/BlogDetailPage.jsx'
import PublicPuckPage, { HalamanRoute } from './pages/PublicPuckPage.jsx'
import ProjectsList from './component/admin/projects/ProjectsList.jsx'
import ProjectEditor from './component/admin/projects/ProjectEditor.jsx'
import LoginPage from './component/admin/login/LoginPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicPuckPage slug="home" />} />
        <Route path="/about" element={<PublicPuckPage slug="about" />} />
        <Route path="/contact" element={<PublicPuckPage slug="contact" />} />
        <Route path="/blog" element={<PublicPuckPage slug="blog" />} />
        <Route path="/portofolio" element={<PublicPuckPage slug="portofolio" />} />
        <Route path="/blog/:slug" element={<BlogDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<Navigate to="halaman" replace />} />
          <Route path="halaman" element={<PagesList />} />
          <Route path="portofolio" element={<ProjectsList />} />
          <Route path="portofolio/baru" element={<ProjectEditor />} />
          <Route path="portofolio/:slug" element={<ProjectEditor />} />
          <Route path="halaman/baru" element={<CreatePage />} />
          <Route path="tulisan" element={<PostsList />} />
          <Route path="tulisan/baru" element={<PostEditor />} />
          <Route path="navigasi" element={<NavigasiPage />} />
          <Route path="media" element={<MediaPage />} />
        </Route>
        <Route path="/admin/tulisan/editor/:slug" element={<PostPuckEditor />} />
        <Route path="/admin/editor/:slug" element={<EditorPage />} />
        <Route path="/admin/navigasi/header-editor" element={<HeaderEditorPage />} />
        <Route path="/halaman/:slug" element={<HalamanRoute />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
