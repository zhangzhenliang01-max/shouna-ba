import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { UIProvider } from './components/ui'
import { StoreProvider } from './store'
import Home from './pages/Home'
import Me from './pages/Me'
import RoomPage from './pages/RoomPage'
import RoomForm from './pages/RoomForm'
import ItemForm from './pages/ItemForm'
import ItemDetail from './pages/ItemDetail'
import ListPage from './pages/ListPage'
import ProfileEdit from './pages/ProfileEdit'
import Login from './pages/Login'
import TipsPage from './pages/TipsPage'
import { TabBar } from './components/TabBar'

export default function App() {
  return (
    <UIProvider>
      <StoreProvider>
        <HashRouter>
          <div className="app">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/me" element={<Me />} />
              <Route path="/me/edit" element={<ProfileEdit />} />
              <Route path="/login" element={<Login />} />
              <Route path="/room/new" element={<RoomForm />} />
              <Route path="/room/:id" element={<RoomPage />} />
              <Route path="/room/:id/edit" element={<RoomForm />} />
              <Route path="/item/new" element={<ItemForm />} />
              <Route path="/item/:id" element={<ItemDetail />} />
              <Route path="/item/:id/edit" element={<ItemForm />} />
              <Route path="/tips" element={<TipsPage />} />
              <Route path="/list/:kind" element={<ListPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <TabBar />
          </div>
        </HashRouter>
      </StoreProvider>
    </UIProvider>
  )
}
