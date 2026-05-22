import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, X, Camera, User } from 'lucide-react';

const MessageList = () => {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    type: 'project',
    team_name: '',
    keywords: '',
    description: '',
    max_members: 4,
    roles: [{ role_name: 'Frontend', required_count: 1 }],
    project_image: ''
  });
  
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, project_image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    fetchChats();
  }, []);

  const fetchChats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/chats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...form,
          roles: form.type === 'runner' ? [] : form.roles
        })
      });
      if (res.ok) {
        const data = await res.json();
        alert(form.type === 'runner' ? '스터디가 생성되었습니다!' : '프로젝트가 생성되었습니다!');
        setShowModal(false);
        // Reset form state
        setForm({
          type: 'project',
          team_name: '',
          keywords: '',
          description: '',
          max_members: 4,
          roles: [{ role_name: 'Frontend', required_count: 1 }],
          project_image: ''
        });
        
        if (data.roomId) {
          navigate(`/chat/${data.roomId}`);
        } else {
          fetchChats();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddRole = () => {
    setForm({
      ...form,
      roles: [...form.roles, { role_name: '', required_count: 1 }]
    });
  };

  const handleRoleChange = (index, field, value) => {
    const newRoles = [...form.roles];
    newRoles[index][field] = value;
    setForm({ ...form, roles: newRoles });
  };

  const getColorForId = (id) => {
    if (!id) return 'hsl(0, 0%, 90%)';
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 70%, 80%)`;
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* 상단 검색 영역 (점선) */}
      <div className="pt-12 px-6 pb-2">
        <div className="flex items-end justify-end border-b-2 border-dashed border-black pb-1 mb-4">
          <Search size={28} className="text-black mb-1" strokeWidth={2.5} />
        </div>
        <h2 className="font-pixel text-2xl font-bold mb-4">상세</h2>
      </div>

      {/* 채팅방 리스트 */}
      <div className="flex-1 overflow-y-auto px-6 pb-20">
        {chats.length === 0 && (
          <p className="text-gray-400 font-pixel text-center mt-10">참여 중인 대화가 없습니다.</p>
        )}
        {chats.map(chat => (
          <div 
            key={chat.id} 
            className="flex items-center gap-4 mb-6 cursor-pointer"
            onClick={() => navigate(`/chat/${chat.id}`)}
          >
            {/* 둥근 프로필 */}
            <div 
              className="w-16 h-16 rounded-full border border-gray-300 flex-shrink-0 flex items-center justify-center text-xl font-bold font-pixel text-gray-700 overflow-hidden bg-gray-50"
              style={{ backgroundColor: chat.project_image ? 'transparent' : getColorForId(chat.id) }}
            >
              {chat.project_image ? (
                <img src={chat.project_image} alt="Room Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={32} className="text-gray-300" strokeWidth={2.5} />
              )}
            </div>
            {/* 텍스트 영역 + 밑줄 */}
            <div className="flex-1 border-b border-gray-400 pb-2 pt-2">
              <h3 className="font-pixel text-xl">{chat.name}</h3>
              <p className="text-gray-500 text-sm truncate mt-1">
                {chat.last_message || '새로운 채팅방이 생성되었습니다.'}
              </p>
            </div>
          </div>
        ))}
        {/* 디자인 시안처럼 빈 칸도 렌더링하고 싶다면 아래 주석 해제 (단순 UI용) */}
        {/* {[1,2,3,4,5].map(i => (
          <div key={`empty-${i}`} className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full border border-gray-200 flex-shrink-0"></div>
            <div className="flex-1 border-b border-gray-200 h-10"></div>
          </div>
        ))} */}
      </div>

      {/* 플로팅 버튼 (+) */}
      <button 
        onClick={() => setShowModal(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-800 transition-colors z-40"
      >
        <Plus size={32} />
      </button>

      {/* 프로젝트 생성 모달 */}
      {showModal && (
        <div className="absolute inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black"
            >
              <X size={24} />
            </button>
            <h2 className="text-2xl font-pixel font-bold mb-3">
              {form.type === 'runner' ? '새 스터디 만들기' : '새 프로젝트 만들기'}
            </h2>
            
            {/* 모집 구분 */}
            <div className="flex gap-2 mb-3 bg-gray-100 p-0.5 rounded-full border border-gray-200">
              <button
                type="button"
                className={`flex-1 py-1.5 rounded-full font-pixel text-center text-xs font-bold transition-all ${
                  form.type === 'project' ? 'bg-black text-white' : 'text-gray-400 hover:text-gray-600'
                }`}
                onClick={() => setForm({ ...form, type: 'project' })}
              >
                프로젝트
              </button>
              <button
                type="button"
                className={`flex-1 py-1.5 rounded-full font-pixel text-center text-xs font-bold transition-all ${
                  form.type === 'runner' ? 'bg-black text-white' : 'text-gray-400 hover:text-gray-600'
                }`}
                onClick={() => setForm({ ...form, type: 'runner' })}
              >
                러너 (스터디)
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="flex flex-col gap-4">
              
              {/* 프로젝트 프로필 사진 */}
              <div className="flex justify-center mb-2">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {form.project_image ? (
                      <img src={form.project_image} alt="Project Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={48} className="text-gray-300" strokeWidth={2.5} />
                    )}
                  </div>
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-black text-white p-2 rounded-full shadow hover:bg-gray-800"
                  >
                    <Camera size={14} />
                  </button>
                  <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleImageChange} 
                  />
                </div>
              </div>

              <div>
                <label className="font-pixel block mb-1">팀 이름</label>
                <input 
                  type="text" 
                  required
                  className="w-full border border-gray-300 rounded p-2 font-pixel"
                  value={form.team_name}
                  onChange={e => setForm({...form, team_name: e.target.value})}
                />
              </div>
              <div>
                <label className="font-pixel block mb-1">키워드 (예: #React #Design)</label>
                <input 
                  type="text" 
                  required
                  className="w-full border border-gray-300 rounded p-2 font-pixel"
                  value={form.keywords}
                  onChange={e => setForm({...form, keywords: e.target.value})}
                />
              </div>
              <div>
                <label className="font-pixel block mb-1">상세 설명</label>
                <textarea 
                  required
                  rows="3"
                  className="w-full border border-gray-300 rounded p-2"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                ></textarea>
              </div>

              {/* 개발 분야 동적 입력 (프로젝트일 때만 렌더링) */}
              {form.type === 'project' && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="font-pixel font-bold text-gray-700">
                      개발 분야
                    </label>
                    <div className="flex gap-4 font-pixel text-sm text-gray-500 mr-2">
                      <span>필요</span>
                      <span>현재</span>
                    </div>
                  </div>
                  
                  <div className="max-h-48 overflow-y-auto pr-2 mb-2">
                    {form.roles.map((role, idx) => (
                      <div key={idx} className="flex gap-2 mb-3 items-center">
                        <input 
                          type="text" 
                          placeholder="예: Frontend"
                          className="flex-1 border border-gray-300 rounded-full px-4 py-2 font-pixel focus:outline-none"
                          value={role.role_name}
                          onChange={e => handleRoleChange(idx, 'role_name', e.target.value)}
                          required
                        />
                        <div className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center bg-gray-50">
                          <input 
                            type="number"
                            min="1" max="99"
                            className="w-full h-full bg-transparent text-center font-pixel outline-none"
                            value={role.required_count}
                            onChange={e => handleRoleChange(idx, 'required_count', parseInt(e.target.value))}
                            required
                          />
                        </div>
                        <div className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center bg-gray-100 font-pixel text-gray-500">
                          0
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={handleAddRole}
                    className="w-full border border-gray-300 rounded-full py-3 mt-2 font-pixel text-lg hover:bg-gray-50 transition-colors font-bold"
                  >
                    개발 분야 추가
                  </button>
                </div>
              )}

              <button 
                type="submit" 
                className="w-full bg-black text-white font-pixel text-xl py-3 rounded mt-2 hover:bg-gray-800"
              >
                만들기
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageList;
