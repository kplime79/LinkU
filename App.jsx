import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import LinkPage from './pages/LinkPage';
import MessageList from './pages/MessageList';
import ChatRoom from './pages/ChatRoom';
import Starter from './pages/Starter';
import MainLayout from './components/MainLayout';

const Placeholder = ({ title }) => (
  <div className="flex items-center justify-center h-full">
    <h1 className="text-4xl font-pixel">{title}</h1>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route element={<MainLayout />}>
          <Route path="/link" element={<LinkPage />} />
          <Route path="/main" element={<MessageList />} />
          <Route path="/starter" element={<Starter />} />
        </Route>
        
        
        <Route path="/chat/:id" element={<ChatRoom />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
