import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!id || !password) {
      alert('ID와 비밀번호를 입력해주세요.');
      return;
    }

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password })
      });

      const data = await response.json();

      if (response.status === 404 && data.error === 'USER_NOT_FOUND') {
        alert(data.message);
        navigate('/signup', { state: { id, password } }); // Pass typed ID/PW to signup
        return;
      }

      if (!response.ok) {
        alert(data.error || '로그인에 실패했습니다.');
        return;
      }

      alert('로그인 성공!');
      localStorage.setItem('token', data.token);
      navigate('/link');

    } catch (error) {
      console.error(error);
      alert('서버와 통신 중 에러가 발생했습니다.');
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen px-8 pt-32 pb-10 max-w-md mx-auto">
      {/* 로고 영역 */}
      <div className="flex flex-col items-center mb-16">
        <h1 className="text-7xl font-pixel mb-3 tracking-widest">이음</h1>
        <p className="text-lg font-bold font-pixel tracking-widest uppercase">LINKU</p>
      </div>

      {/* 폼 영역 */}
      <div className="w-full flex flex-col gap-10 mt-4">
        <div>
          <input 
            type="text" 
            placeholder="ID" 
            className="linku-input text-2xl placeholder:text-2xl font-pixel" 
            value={id}
            onChange={(e) => setId(e.target.value)}
          />
        </div>
        
        <div>
          <input 
            type="password" 
            placeholder="PW" 
            className="linku-input text-2xl placeholder:text-2xl font-pixel" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="w-full mt-24">
        <button 
          onClick={handleLogin}
          className="w-full bg-linku-gray py-4 rounded-[2rem] text-lg font-black"
        >
          로그인
        </button>
      </div>
    </div>
  );
};

export default Login;
