import React from 'react';
import {
  Compass,
  Cpu,
  Crown,
  Flame,
  HeartHandshake,
  Lightbulb,
  MessageSquareHeart,
  SearchCheck,
} from 'lucide-react';
import { DimensionId } from '../types/assessment';

interface DimensionIconProps {
  id: DimensionId;
  size?: number;
}

export const DimensionIcon: React.FC<DimensionIconProps> = ({ id, size = 18 }) => {
  switch (id) {
    case 'critical':
      return <SearchCheck size={size} />;
    case 'creativity':
      return <Lightbulb size={size} />;
    case 'communication':
      return <MessageSquareHeart size={size} />;
    case 'leadership':
      return <Crown size={size} />;
    case 'tech':
      return <Cpu size={size} />;
    case 'empathy':
      return <HeartHandshake size={size} />;
    case 'learning':
      return <Flame size={size} />;
    case 'vision':
      return <Compass size={size} />;
  }
};
