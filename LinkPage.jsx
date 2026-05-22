import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Bell, User } from 'lucide-react';

const SwipeableCard = ({ project, onSwipe, active }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const x = useMotionValue(0);
  
  // 회전 효과
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  
  // 드래그 거리에 따른 색상 오버레이 투명도
  // 왼쪽(승인) -> 초록색 오버레이 (x가 음수일 때)
  const approveOpacity = useTransform(x, [0, -100], [0, 0.8]);
  // 오른쪽(거절) -> 빨간색 오버레이 (x가 양수일 때)
  const rejectOpacity = useTransform(x, [0, 100], [0, 0.8]);

  const handleDragEnd = (e, info) => {
    const threshold = 100;
    if (info.offset.x < -threshold) {
      // 왼쪽 스와이프 (승인)
      onSwipe('left', project);
    } else if (info.offset.x > threshold) {
      // 오른쪽 스와이프 (거절)
      onSwipe('right', project);
    }
  };

  return (
    <motion.div
      className="absolute w-full h-[65vh] flex items-center justify-center cursor-grab active:cursor-grabbing perspective-1000"
      style={{ x, rotate, zIndex: active ? 10 : 1 }}
      drag={active ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={1}
      dragPropagation={true}
      onDragEnd={handleDragEnd}
      onClick={() => active && setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 앞면 */}
        <div className="absolute w-full h-full backface-hidden bg-white border border-linku-border rounded-lg shadow-sm flex flex-col p-6 items-center justify-between overflow-hidden" style={{ backfaceVisibility: 'hidden' }}>
          
          <div className="w-48 h-48 rounded-full border border-linku-border mt-10 flex items-center justify-center overflow-hidden bg-gray-50 z-10 text-6xl">
            {project.project_image ? (
              <img src={project.project_image} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User size={80} className="text-gray-300" strokeWidth={2.5} />
            )}
          </div>
          
          <h2 className="text-4xl font-pixel font-bold mt-8 mb-4 text-center z-10">
            {project.team_name}
          </h2>
          
          <div className="flex w-full justify-between items-end mb-2 z-10">
            <div className="flex gap-2">
              {project.keywords.split(' ').map((kw, i) => (
                <span key={i} className="font-pixel text-xl font-bold">{kw}</span>
              ))}
            </div>
            <div className="font-pixel text-xl font-bold">
              {project.current_members}/{project.max_members}
            </div>
          </div>

          {/* 오버레이 이펙트 */}
          <motion.div 
            className="absolute inset-0 bg-green-500 z-20 pointer-events-none flex items-center justify-center"
            style={{ opacity: approveOpacity }}
          >
            <span className="border-4 border-white text-white font-pixel text-6xl font-black p-4 rounded-xl rotate-[-20deg]">승인</span>
          </motion.div>
          
          <motion.div 
            className="absolute inset-0 bg-red-500 z-20 pointer-events-none flex items-center justify-center"
            style={{ opacity: rejectOpacity }}
          >
            <span className="border-4 border-white text-white font-pixel text-6xl font-black p-4 rounded-xl rotate-[20deg]">거절</span>
          </motion.div>
        </div>

        {/* 뒷면 */}
        <div 
          className="absolute w-full h-full backface-hidden bg-white border border-linku-border rounded-lg shadow-sm flex flex-col p-6 overflow-hidden" 
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <h2 className="text-xl font-pixel font-bold mb-3">{project.team_name} 모집 현황</h2>
          <div className="text-gray-700 text-sm leading-relaxed mb-4 line-clamp-3">
            {project.description}
          </div>
          
          {project.type !== 'runner' && (
            <div className="flex-1 overflow-y-auto w-full pr-1">
              <div className="flex justify-between items-center mb-2">
                <label className="font-pixel font-bold text-gray-700">
                  개발 분야
                </label>
                <div className="flex gap-4 font-pixel text-xs text-gray-500 mr-2">
                  <span>필요</span>
                  <span>현재</span>
                </div>
              </div>

              {project.roles && project.roles.map((role, idx) => (
                <div key={idx} className="flex gap-2 mb-3 items-center">
                  <div className="flex-1 border border-gray-300 rounded-full px-4 py-2 font-pixel text-sm bg-gray-50 text-gray-800">
                    {role.role_name}
                  </div>
                  <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center bg-gray-50 font-pixel text-sm">
                    {role.required_count}
                  </div>
                  <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center bg-white font-pixel text-sm">
                    {role.current_count}
                  </div>
                </div>
              ))}
              {(!project.roles || project.roles.length === 0) && (
                <p className="text-sm font-pixel text-gray-400 mt-4 text-center">등록된 분야가 없습니다.</p>
              )}
            </div>
          )}

          <div className="text-center text-xs text-gray-400 font-pixel mt-4">
            터치하여 다시 앞면으로
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const LinkPage = () => {
  const [category, setCategory] = useState(() => {
    return localStorage.getItem('link-category') || 'project';
  });
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotiModal, setShowNotiModal] = useState(false);
  const [currentNotiIndex, setCurrentNotiIndex] = useState(0);
  const [swipeEffect, setSwipeEffect] = useState(null); 

  const containerRef = useRef(null);
  const touchStartY = useRef(0);
  const touchStartX = useRef(0);
  const isPointerDown = useRef(false);

  useEffect(() => {
    const handleStart = (clientX, clientY) => {
      if (showNotiModal) return;
      touchStartY.current = clientY;
      touchStartX.current = clientX;
      isPointerDown.current = true;
    };

    const handleEnd = (clientX, clientY) => {
      if (!isPointerDown.current) return;
      isPointerDown.current = false;

      const diffY = clientY - touchStartY.current;
      const diffX = clientX - touchStartX.current;

      // Y축 드래그 거리가 X축보다 크고 60px 이상 움직인 경우 카테고리 스왑!
      if (Math.abs(diffY) > 60 && Math.abs(diffY) > Math.abs(diffX)) {
        if (diffY > 0) {
          if (category === 'project') {
            setCategory('runner');
            localStorage.setItem('link-category', 'runner');
          }
        } else {
          if (category === 'runner') {
            setCategory('project');
            localStorage.setItem('link-category', 'project');
          }
        }
      }
    };

    // 모바일 터치 핸들러
    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        handleStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchEnd = (e) => {
      if (e.changedTouches.length > 0) {
        handleEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
    };

    // PC 마우스 핸들러
    const handleMouseDown = (e) => {
      handleStart(e.clientX, e.clientY);
    };

    const handleMouseUp = (e) => {
      handleEnd(e.clientX, e.clientY);
    };

    // 캡처링 유실을 방지하기 위한 window 단 리스너 등록
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', () => { isPointerDown.current = false; });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // 모바일 브라우저의 전체 화면 고무줄 바운스(Overscroll) 강제 차단
    const container = containerRef.current;
    const handleTouchMove = (e) => {
      if (showNotiModal) return;
      if (e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const currentX = e.touches[0].clientX;
      const diffY = currentY - touchStartY.current;
      const diffX = currentX - touchStartX.current;

      if (Math.abs(diffY) > 10 && Math.abs(diffY) > Math.abs(diffX)) {
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    };

    if (container) {
      container.addEventListener('touchmove', handleTouchMove, { passive: false });
    }

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      if (container) {
        container.removeEventListener('touchmove', handleTouchMove);
      }
    };
  }, [category, showNotiModal]);

  useEffect(() => {
    const handleToggleCategory = () => {
      setCategory(prev => {
        const next = prev === 'project' ? 'runner' : 'project';
        localStorage.setItem('link-category', next);
        return next;
      });
    };

    window.addEventListener('toggle-link-category', handleToggleCategory);
    return () => {
      window.removeEventListener('toggle-link-category', handleToggleCategory);
    };
  }, []);

  useEffect(() => {
    setProjects([]);
    fetchProjects(category);
    fetchNotifications();
  }, [category]);

  const fetchProjects = async (type) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/projects?type=${type}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.error('Failed to fetch projects', err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  const handleSwipe = async (direction, project) => {
    // UI 업데이트 (맨 위 카드 제거)
    setProjects(prev => prev.filter(p => p.id !== project.id));

    try {
      const token = localStorage.getItem('token');
      await fetch('/api/swipe', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ projectId: project.id, direction })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleOwnerDecision = async (direction, noti) => {
    const decision = direction === 'left' ? 'approve' : 'reject';
    setSwipeEffect(decision === 'approve' ? 'green' : 'red');
    
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/approve', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ matchId: noti.related_id, notificationId: noti.id, decision })
      });
      
      setTimeout(() => {
        setSwipeEffect(null);
        const newNotis = [...notifications];
        newNotis.splice(currentNotiIndex, 1);
        setNotifications(newNotis);
        if (newNotis.length === 0) {
          setShowNotiModal(false);
        } else if (currentNotiIndex >= newNotis.length) {
          setCurrentNotiIndex(0);
        }
      }, 1000);
    } catch (err) {
      console.error(err);
      setSwipeEffect(null);
    }
  };

  return (
    <div 
      ref={containerRef}
      className="flex flex-col items-center h-full pt-12 pb-6 px-4 relative overflow-hidden select-none"
    >
      {/* Category Pill Bar & Bell Button Header */}
      <div className="absolute top-4 w-full px-6 z-50 flex justify-between items-center">
        {/* Category Toggle Pill Bar */}
        <div className="flex bg-gray-100 p-0.5 rounded-full border border-gray-200/50 shadow-sm w-36 h-9 relative items-center">
          <motion.div 
            className="absolute h-8 bg-white rounded-full shadow-sm"
            style={{ width: 'calc(50% - 2px)' }}
            animate={{ x: category === 'project' ? 2 : '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          />
          <button 
            onClick={() => {
              setCategory('project');
              localStorage.setItem('link-category', 'project');
            }}
            className={`flex-1 text-center font-pixel text-xs font-bold transition-colors z-10 ${
              category === 'project' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            프로젝트
          </button>
          <button 
            onClick={() => {
              setCategory('runner');
              localStorage.setItem('link-category', 'runner');
            }}
            className={`flex-1 text-center font-pixel text-xs font-bold transition-colors z-10 ${
              category === 'runner' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            러너
          </button>
        </div>

        {/* Notification Bell */}
        <button 
          onClick={() => setShowNotiModal(true)}
          className="relative p-2 bg-white rounded-full shadow-md border border-gray-100"
        >
          <Bell size={24} />
          {notifications.length > 0 && (
            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border border-white animate-pulse"></span>
          )}
        </button>
      </div>

      <div className="w-full flex-1 relative flex justify-center items-center mt-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={category}
            className="w-full h-full relative flex justify-center items-center"
            initial={{ opacity: 0, y: category === 'project' ? -100 : 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: category === 'project' ? 100 : -100 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {projects.length === 0 && (
              <div className="text-gray-400 font-bold font-pixel text-center leading-relaxed">
                {category === 'project' ? (
                  '더 이상 새로운 프로젝트가 없습니다. 💻'
                ) : (
                  <>
                    함께 달릴 새로운 러너가 없습니다! 🏃‍♂️💨<br />
                    <span className="text-xs font-normal text-gray-300">새로운 스터디가 개설되면 알려드릴게요!</span>
                  </>
                )}
              </div>
            )}
            
            {/* z-index 처리를 위해 역순으로 렌더링하지만 보여지는건 배열의 마지막 요소가 맨 앞이 되게끔 */}
            <AnimatePresence>
              {projects.map((project, index) => (
                <SwipeableCard 
                  key={project.id}
                  project={project}
                  active={index === projects.length - 1} // 맨 위 카드만 드래그 가능
                  onSwipe={handleSwipe}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 방장 알림 모달 */}
      <AnimatePresence>
        {showNotiModal && (
          <motion.div 
            className="absolute inset-0 z-50 bg-white flex flex-col pt-16 px-4"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-pixel text-2xl font-bold">지원자 심사</h2>
              <button onClick={() => setShowNotiModal(false)} className="font-bold text-gray-500">닫기</button>
            </div>
            
            {notifications.length === 0 ? (
              <p className="text-center mt-20 font-pixel text-gray-400">새로운 지원자가 없습니다.</p>
            ) : (
              <div className="flex-1 relative flex flex-col items-center justify-center pb-20">
                <SwipeableCard 
                  project={{
                    id: 'temp',
                    team_name: `[${notifications[currentNotiIndex].team_name}] ${notifications[currentNotiIndex].applicant_name || notifications[currentNotiIndex].applicant_id}`,
                    keywords: '#지원자 #승인대기',
                    current_members: 1,
                    max_members: 1,
                    description: `학교: ${notifications[currentNotiIndex].school}\n관심 분야: ${notifications[currentNotiIndex].interests}${notifications[currentNotiIndex].role ? `\n개발 분야: ${notifications[currentNotiIndex].role}` : ''}${notifications[currentNotiIndex].study ? `\n스터디: ${notifications[currentNotiIndex].study}` : ''}`
                  }}
                  active={true}
                  onSwipe={(dir) => handleOwnerDecision(dir, notifications[currentNotiIndex])}
                />
                <p className="absolute bottom-10 font-pixel text-gray-400 text-sm z-50">스와이프하여 결정 (왼쪽: 승인, 오른쪽: 거절)</p>
              </div>
            )}

            <AnimatePresence>
              {swipeEffect === 'green' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0, x: -100, y: 100 }}
                  animate={{ opacity: 0.8, scale: 5, x: 0, y: -200 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="absolute bottom-0 left-0 w-32 h-32 bg-green-400 rounded-full blur-xl pointer-events-none z-50"
                />
              )}
              {swipeEffect === 'red' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0, x: 100, y: 100 }}
                  animate={{ opacity: 0.8, scale: 5, x: 0, y: -200 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="absolute bottom-0 right-0 w-32 h-32 bg-red-400 rounded-full blur-xl pointer-events-none z-50"
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LinkPage;
