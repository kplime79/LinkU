import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Signup = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [interests, setInterests] = useState('');
  const [study, setStudy] = useState('');
  
  // 학교 검색 관련 상태
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');

  // 로그인 화면에서 넘어온 ID/PW가 있다면 초기화
  useEffect(() => {
    if (location.state) {
      if (location.state.id) setId(location.state.id);
      if (location.state.password) setPassword(location.state.password);
    }
  }, [location.state]);

  // 학교 검색 API 호출
  useEffect(() => {
    const fetchUniversities = async () => {
      if (!searchTerm) {
        setSearchResults([]);
        return;
      }
      try {
        const response = await fetch(`/api/universities?q=${encodeURIComponent(searchTerm)}`);
        const data = await response.json();
        setSearchResults(data);
      } catch (error) {
        console.error('학교 검색 실패:', error);
      }
    };

    // 간단한 디바운싱 효과
    const timeoutId = setTimeout(() => {
      fetchUniversities();
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleSchoolSelect = (schoolName, region) => {
    setSearchTerm(schoolName);
    setSelectedSchool(schoolName);
    setSelectedRegion(region);
    setIsDropdownOpen(false);
  };

  const handleSignup = async () => {
    if (!id || !password) {
      alert('ID와 비밀번호는 필수입니다.');
      return;
    }
    if (!selectedSchool || !selectedRegion) {
      alert('리스트에서 학교를 올바르게 선택해주세요.');
      return;
    }

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id, 
          password, 
          school: selectedSchool, 
          region: selectedRegion, 
          role,
          interests,
          study
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || '회원가입에 실패했습니다.');
        return;
      }

      alert('회원가입이 완료되었습니다. 다시 로그인해주세요!');
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('서버와 통신 중 에러가 발생했습니다.');
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen px-8 pt-24 pb-10 max-w-md mx-auto relative">
      {/* 로고 영역 */}
      <div className="flex flex-col items-center mb-12">
        <h1 className="text-7xl font-pixel mb-3 tracking-widest">이음</h1>
        <p className="text-lg font-black tracking-wide">회원가입</p>
      </div>

      {/* 폼 영역 */}
      <div className="w-full flex flex-col gap-10 mt-2">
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

        <div className="relative">
          <input 
            type="text" 
            placeholder="학교 찾기" 
            className="linku-input text-xl placeholder:text-xl pr-10" 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsDropdownOpen(true);
              // 직접 타이핑해서 수정하면 선택된 상태를 초기화
              if (selectedSchool && e.target.value !== selectedSchool) {
                setSelectedSchool('');
                setSelectedRegion('');
              }
            }}
            onFocus={() => setIsDropdownOpen(true)}
            onBlur={() => {
              // 약간의 지연 후 닫아야 클릭 이벤트가 작동함
              setTimeout(() => setIsDropdownOpen(false), 200);
            }}
          />
          <Search 
            className="absolute right-0 bottom-2 text-linku-textGray pointer-events-none" 
            size={28} 
            strokeWidth={2.5}
          />
          
          {/* 검색 결과 드롭다운 */}
          {isDropdownOpen && searchResults.length > 0 && (
            <div className="absolute z-10 w-full mt-2 bg-white border border-linku-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
              {searchResults.map((uni) => (
                <div 
                  key={uni.id} 
                  className="px-4 py-3 hover:bg-linku-gray cursor-pointer text-gray-800 font-bold border-b border-gray-100 last:border-b-0"
                  onClick={() => handleSchoolSelect(uni.name, uni.region)}
                >
                  <span className="text-linku-darkGray text-sm mr-2">[{uni.region}]</span>
                  {uni.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <input 
            type="text" 
            placeholder="관심 분야 입력하기" 
            className="linku-input text-xl placeholder:text-xl" 
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
          />
        </div>

        <div>
          <input 
            type="text" 
            placeholder="개발 분야 (예: 프론트엔드, 디자이너, 기획자 등)" 
            className="linku-input text-xl placeholder:text-xl" 
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>

        <div>
          <input 
            type="text" 
            placeholder="스터디 (배우고 싶은 것 등)" 
            className="linku-input text-xl placeholder:text-xl" 
            value={study}
            onChange={(e) => setStudy(e.target.value)}
          />
        </div>
      </div>

      {/* 버튼 영역 */}
      <div className="w-full mt-16">
        <button 
          onClick={handleSignup}
          className="w-full bg-linku-gray py-4 rounded-[2rem] text-lg font-black"
        >
          회원가입
        </button>
      </div>
    </div>
  );
};

export default Signup;
