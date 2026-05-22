import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ChevronLeft, User } from 'lucide-react';
import { io } from 'socket.io-client';

const ChatRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [roomInfo, setRoomInfo] = useState(null);
  const getMyId = () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        return JSON.parse(atob(token.split('.')[1])).id;
      } catch (e) {}
    }
    return '';
  };
  const [myId] = useState(getMyId());
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // 본인 ID 확인 (토큰 디코딩 대신 로컬스토리지에 저장된 유저 정보가 없으니, 
    // 임시로 chats API에서 자기 자신이 보낸 건지 식별하기 위해 myId 세팅)
    // 원래는 로그인 시 localStorage에 user.id를 저장했다고 가정
    const userStr = localStorage.getItem('user');
    // 실제 백엔드 연동에서는 jwt 디코딩이나 내 정보 API를 호출해야 하지만 임시 우회
    // 이 코드에서는 간단히 API 응답이나 토큰에서 가져오도록 처리합니다. (일단 아무 값이나 세팅 후 로직 조정)
  }, []);

  useEffect(() => {
    fetchMessages();
    fetchRoomInfo();
    
    // 소켓 연결 (운영 환경일 때는 같은 도메인/포트 사용)
    const socketUrl = import.meta.env.PROD ? '/' : 'http://localhost:3000';
    const socket = io(socketUrl);
    
    // 방 입장
    socket.emit('join_room', id);
    
    // 새 메시지 수신
    socket.on('new_message', (newMsg) => {
      // 내 메시지는 sendMessage에서 이미 추가했으므로, 
      // 서버에서 온 메시지가 내 것이 아닌 경우에만 추가하거나,
      // sendMessage에서는 상태 업데이트를 안 하고 오직 소켓으로만 받게 할 수도 있습니다.
      // 여기서는 소켓으로만 실시간 반영되도록 통일하는 것이 버그가 적습니다.
      setMessages(prev => {
        if (prev.find(m => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getColorForId = (id) => {
    if (!id) return 'hsl(0, 0%, 90%)';
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 70%, 80%)`;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/chats/${id}/messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRoomInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/chats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const currentRoom = data.find(r => r.id === id);
        setRoomInfo(currentRoom);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/chats/${id}/messages`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        // const newMessage = await res.json();
        // setMessages(prev => [...prev, newMessage]); // 소켓이 처리하므로 주석 처리
        setText('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Synchronous myId logic replaced useEffect

  return (
    <div className="flex flex-col h-screen bg-white max-w-md mx-auto relative">
      {/* 헤더 */}
      <div className="flex items-center gap-4 px-4 py-3 border-b border-gray-200 bg-white z-10 pt-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2">
          <ChevronLeft size={28} />
        </button>
        <div 
          className="w-12 h-12 rounded-full border border-gray-300 flex-shrink-0 bg-white overflow-hidden flex items-center justify-center font-pixel font-bold"
          style={{ backgroundColor: roomInfo?.project_image ? 'transparent' : 'hsl(0, 0%, 95%)' }}
        >
          {roomInfo?.project_image ? (
            <img src={roomInfo.project_image} alt="Room" className="w-full h-full object-cover" />
          ) : (
            <User size={28} className="text-gray-300" strokeWidth={2.5} />
          )}
        </div>
        <h1 className="font-pixel text-2xl font-bold">{roomInfo?.name || 'NAME'}</h1>
      </div>

      {/* 메시지 리스트 */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-6">
        {messages.map((msg, idx) => {
          if (msg.sender_id === 'SYSTEM') {
            return (
              <div key={msg.id} className="flex justify-center w-full my-2">
                <div className="bg-gray-100/80 px-4 py-2 rounded-full border border-gray-200">
                  <p className="text-sm font-pixel text-gray-500 font-bold">{msg.text}</p>
                </div>
              </div>
            );
          }

          const isMine = String(msg.sender_id) === String(myId);
          
          return (
            <div key={msg.id} className={`flex w-full ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-start gap-3 max-w-[80%] ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* 둥근 프로필 (상대방일 때만 보이거나, 내 프로필도 우측에 보이게 하거나 기획대로) */}
                <div 
                  className="w-10 h-10 rounded-full border border-gray-300 flex-shrink-0 shadow-sm flex items-center justify-center font-pixel text-xs text-gray-700 overflow-hidden"
                  style={{ backgroundColor: getColorForId(msg.sender_id) }}
                >
                  {isMine ? '나' : msg.sender_id.slice(0,2)}
                </div>
                <div className={`rounded-[20px] px-4 py-2 ${isMine ? 'bg-black text-white' : 'bg-gray-100 text-gray-800'}`}>
                  <p className="break-words font-pixel leading-relaxed">{msg.text}</p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 입력 바 */}
      <div className="p-4 bg-white">
        <form 
          onSubmit={sendMessage} 
          className="flex items-center bg-gray-100 rounded-full pr-2 pl-4 py-2 border border-gray-200"
        >
          <input
            type="text"
            className="flex-1 bg-transparent outline-none py-2"
            placeholder="메시지를 입력하세요..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button 
            type="submit" 
            className="w-10 h-10 rounded-full border border-gray-400 bg-white flex items-center justify-center flex-shrink-0 ml-2 shadow-sm"
          >
            <Send size={20} className="text-black ml-[-2px] mt-[2px]" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatRoom;
