import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

const MainLayout = () => {
  return (
    <div className="relative min-h-screen bg-white max-w-md mx-auto overflow-hidden">
      {/* 화면 내용 렌더링 영역 */}
      <div className="pb-20 h-screen w-full">
        <Outlet />
      </div>

      {/* 하단 네비게이션 */}
      <BottomNav />
    </div>
  );
};

export default MainLayout;
