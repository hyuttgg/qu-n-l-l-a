import React, { useEffect, useRef } from 'react';
import { Flame, Bell, VolumeX, ShieldAlert, Send, CheckCircle2 } from 'lucide-react';
import { Incident } from '../../types';

interface AlarmOverlayProps {
  activeIncident: Incident | null;
  soundEnabled: boolean;
  onDismiss: () => void;
}

export const AlarmOverlay: React.FC<AlarmOverlayProps> = ({
  activeIncident,
  soundEnabled,
  onDismiss,
}) => {
  // Return null to disable popup alert modal overlay on screen
  return null;
};
