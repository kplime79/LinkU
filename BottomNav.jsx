import { Link, useLocation } from 'react-router-dom';
import { Link2, Mail, User } from 'lucide-react';
import { clsx } from 'clsx';
import { useRef } from 'react';

const navItems = [
  { path: '/link', label: 'LINK', icon: Link2 },
  { path: '/main', label: '이음', icon: Mail },
  { path: '/starter', label: 'STARTER', icon: User },
];

const BottomNav = () => {
  const location = useLocation();
  const lastTouchTime = useRef(0);
  const lastClickTime = useRef(0);
  const lastEventDispatchTime = useRef(0);

  const triggerToggle = () => {
    const now = Date.now();
    // 400ms 이내 중복 트리거 차단
    if (now - lastEventDispatchTime.current > 400) {
      window.dispatchEvent(new CustomEvent('toggle-link-category'));
      lastEventDispatchTime.current = now;
    }
  };

  const handleTouchStart = (e, path) => {
    if (path === '/link') {
      const now = Date.now();
      const diff = now - lastTouchTime.current;
      
      // 50ms ~ 350ms 사이의 연속 터치를 더블 탭으로 인정
      if (diff > 50 && diff < 350) {
        e.preventDefault(); // 더블 탭 시 브라우저 기본 줌 방지
        triggerToggle();
      }
      lastTouchTime.current = now;
    }
  };

  const handleMouseDown = (e, path) => {
    // 모바일 터치 이벤트 발생 직후의 마우스 클릭 무시 (더블 이벤트 방지)
    if (Date.now() - lastTouchTime.current < 500) return;

    if (path === '/link') {
      const now = Date.now();
      const diff = now - lastClickTime.current;
      
      if (diff > 50 && diff < 350) {
        triggerToggle();
      }
      lastClickTime.current = now;
    }
  };

  return (
    <div className="fixed bottom-0 w-full max-w-md mx-auto bg-white border-t border-linku-border flex justify-between items-center px-4 py-2 z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <Link 
            key={item.path} 
            to={item.path} 
            onTouchStart={(e) => handleTouchStart(e, item.path)}
            onMouseDown={(e) => handleMouseDown(e, item.path)}
            className={clsx(
              "flex flex-col items-center justify-center flex-1 gap-1 select-none",
              isActive ? "text-black" : "text-linku-textGray"
            )}
            style={{ touchAction: 'manipulation' }}
          >
            <Icon 
              size={28} 
              strokeWidth={3} 
              className={isActive ? "text-black" : "text-linku-textGray"}
            />
            <span className="text-[10px] font-pixel uppercase font-bold tracking-widest">
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
};

export default BottomNav;
