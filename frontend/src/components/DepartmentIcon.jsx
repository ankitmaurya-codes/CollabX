import {
  Dumbbell,
  BookOpen,
  Trophy,
  Monitor,
  Cpu,
  Building2,
  Utensils,
  NotebookPen,
} from 'lucide-react';

const ICON_MAP = {
  Dumbbell,
  BookOpen,
  Trophy,
  Monitor,
  Cpu,
  Building2,
  Utensils,
  NotebookPen,
};

const DepartmentIcon = ({ name, className = 'w-5 h-5', style }) => {
  const IconComponent = ICON_MAP[name] || Building2;
  return <IconComponent className={className} style={style} />;
};

export default DepartmentIcon;
