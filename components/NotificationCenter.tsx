
import React, { useEffect } from 'react';
import { Notification } from '../types';
import { X, Info, CheckCircle, AlertTriangle } from 'lucide-react';

interface NotificationCenterProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ notifications, onRemove }) => {
  return (
    <div className="fixed top-20 right-4 z-[60] w-full max-w-sm space-y-3">
      {notifications.map(notification => (
        <Toast key={notification.id} notification={notification} onRemove={onRemove} />
      ))}
    </div>
  );
};

interface ToastProps {
  notification: Notification;
  onRemove: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ notification, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(notification.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => clearTimeout(timer);
  }, [notification.id, onRemove]);

  const icons = {
    info: <Info className="text-blue-400" />,
    success: <CheckCircle className="text-green-400" />,
    error: <AlertTriangle className="text-red-400" />,
  };

  return (
    <div className="card-glass border border-color rounded-lg shadow-lg p-4 flex items-start space-x-3 fade-in">
      <div className="flex-shrink-0">
        {icons[notification.type]}
      </div>
      <div className="flex-grow">
        <p className="text-sm font-medium text-primary">{notification.message}</p>
      </div>
      <div className="flex-shrink-0">
        <button onClick={() => onRemove(notification.id)} className="text-secondary hover:text-primary">
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default NotificationCenter;