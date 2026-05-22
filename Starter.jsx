import { useState, useEffect, useRef } from 'react';
import { Edit2, Check, X, Camera, User } from 'lucide-react';

const Starter = () => {
  const [profile, setProfile] = useState({
    id: '',
    name: '',
    school: '',
    role: '',
    interests: '',
    study: '',
    profile_image: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...profile });
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile({
          id: data.id || '',
          name: data.name || '',
          school: data.school || '소속 정보 없음',
          role: data.role || '',
          interests: data.interests || '회원가입 마지막에 작성한 내용이 여기에 표시됩니다.',
          study: data.study || '',
          profile_image: data.profile_image || ''
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = () => {
    setEditForm({ ...profile });
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setIsEditing(false);
  };

  const handleSaveClick = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/me', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: editForm.name,
          role: editForm.role,
          interests: editForm.interests,
          study: editForm.study,
          profile_image: editForm.profile_image
        })
      });
      if (res.ok) {
        setProfile({ ...editForm });
        setIsEditing(false);
      } else {
        alert('프로필 수정에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm({ ...editForm, profile_image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative px-6 pt-12 pb-20 overflow-y-auto">
      {/* 상단 타이틀 */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-pixel font-bold text-gray-400 tracking-wide">STARTER</h1>
        {!isEditing ? (
          <button onClick={handleEditClick} className="text-gray-500 hover:text-black">
            <Edit2 size={24} />
          </button>
        ) : (
          <div className="flex gap-4">
            <button onClick={handleCancelClick} className="text-red-500 hover:text-red-700">
              <X size={28} />
            </button>
            <button onClick={handleSaveClick} className="text-green-500 hover:text-green-700">
              <Check size={28} />
            </button>
          </div>
        )}
      </div>

      <hr className="border-t border-gray-200 mb-8" />

      {/* 프로필 요약 (사진 + 이름 + 닉네임) */}
      <div className="flex items-center gap-6 mb-8">
        <div className="relative">
          <div className="w-28 h-28 rounded-full border border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
            {isEditing ? (
              editForm.profile_image ? (
                <img src={editForm.profile_image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-gray-300" strokeWidth={2.5} />
              )
            ) : (
              profile.profile_image ? (
                <img src={profile.profile_image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-gray-300" strokeWidth={2.5} />
              )
            )}
          </div>
          {isEditing && (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-black text-white p-2 rounded-full shadow hover:bg-gray-800"
            >
              <Camera size={16} />
            </button>
          )}
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleImageChange} 
          />
        </div>

        <div className="flex flex-col pt-4 w-full">
          {/* 이름 대신 ID를 이름처럼 사용 */}
          <h2 className="text-3xl font-pixel font-bold mb-1">{profile.id}</h2>
          
          {/* 기존 @ID 자리에 대학 정보 표시 */}
          <p className="text-gray-500 text-lg font-pixel">{profile.school}</p>
        </div>
      </div>

      <hr className="border-t border-gray-200 mb-8" />

      {/* 관심 분야 영역 */}
      <div>
        <h3 className="text-xl font-pixel font-bold mb-6">관심 분야</h3>
        {isEditing ? (
          <textarea 
            className="w-full h-32 border border-gray-300 rounded p-4 font-pixel text-lg leading-relaxed focus:outline-none focus:border-black resize-none"
            value={editForm.interests}
            onChange={(e) => setEditForm({...editForm, interests: e.target.value})}
            placeholder="관심 분야를 입력하세요."
          />
        ) : (
          <p className="text-xl font-pixel leading-relaxed text-gray-800 whitespace-pre-wrap">
            {profile.interests}
          </p>
        )}
      </div>

      <hr className="border-t border-gray-200 my-8" />

      {/* 개발 분야 영역 */}
      <div className="flex-1 pb-4">
        <h3 className="text-xl font-pixel font-bold mb-6">개발 분야</h3>
        {isEditing ? (
          <input 
            type="text" 
            className="w-full border border-gray-300 rounded p-4 font-pixel text-lg focus:outline-none focus:border-black"
            value={editForm.role}
            onChange={(e) => setEditForm({...editForm, role: e.target.value})}
            placeholder="예: 프론트엔드, 디자이너, 마케터 등"
          />
        ) : (
          <p className="text-xl font-pixel text-gray-800">
            {profile.role || '등록된 개발 분야가 없습니다.'}
          </p>
        )}
      </div>

      <hr className="border-t border-gray-200 my-8" />

      {/* 스터디 영역 */}
      <div className="flex-1 pb-10">
        <h3 className="text-xl font-pixel font-bold mb-6">스터디</h3>
        {isEditing ? (
          <textarea 
            className="w-full h-32 border border-gray-300 rounded p-4 font-pixel text-lg leading-relaxed focus:outline-none focus:border-black resize-none"
            value={editForm.study}
            onChange={(e) => setEditForm({...editForm, study: e.target.value})}
            placeholder="배우고 싶은 스터디나 공부하고 싶은 분야를 입력하세요."
          />
        ) : (
          <p className="text-xl font-pixel leading-relaxed text-gray-800 whitespace-pre-wrap">
            {profile.study || '등록된 스터디 정보가 없습니다.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Starter;
