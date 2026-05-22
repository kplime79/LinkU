import { useState } from 'react';
import { motion } from 'framer-motion';

const ProjectCard = ({ project }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="w-full h-full cursor-pointer perspective-1000"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 앞면 */}
        <div className="absolute w-full h-full backface-hidden bg-white border border-linku-border rounded-lg shadow-sm flex flex-col p-6 items-center justify-between" style={{ backfaceVisibility: 'hidden' }}>
          
          <div className="w-48 h-48 rounded-full border border-linku-border mt-10 flex items-center justify-center overflow-hidden bg-gray-50">
            {/* 이미지 플레이스홀더 */}
          </div>
          
          <h2 className="text-4xl font-pixel font-bold mt-8 mb-4 text-center">
            {project.team_name}
          </h2>
          
          <div className="flex w-full justify-between items-end mb-2">
            <div className="flex gap-2">
              {project.keywords.split(' ').map((kw, i) => (
                <span key={i} className="font-pixel text-xl font-bold">{kw}</span>
              ))}
            </div>
            <div className="font-pixel text-xl font-bold">
              {project.current_members}/{project.max_members}
            </div>
          </div>
        </div>

        {/* 뒷면 */}
        <div 
          className="absolute w-full h-full backface-hidden bg-white border border-linku-border rounded-lg shadow-sm flex flex-col p-6" 
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <h2 className="text-2xl font-pixel font-bold mb-4">{project.team_name} 상세정보</h2>
          <p className="text-gray-700 text-lg leading-relaxed flex-1">
            {project.description}
          </p>
          <div className="text-center text-sm text-gray-400 font-pixel mt-4">
            터치하여 다시 뒤집기
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectCard;
