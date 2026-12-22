import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import styled, { keyframes } from 'styled-components';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const ToastStack = styled.div`
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 20000;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  max-width: min(360px, calc(100vw - 2.5rem));
  pointer-events: none;
`;

const ToastCard = styled.button<{ $type: ToastType }>`
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  text-align: left;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.88rem;
  font-weight: 500;
  line-height: 1.4;
  color: #f8fafc;
  background: #0f141c;
  border: 1px solid
    ${p =>
      p.$type === 'error'
        ? 'rgba(244, 63, 94, 0.55)'
        : p.$type === 'success'
        ? 'rgba(45, 212, 191, 0.55)'
        : 'rgba(56, 189, 248, 0.45)'};
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  animation: ${slideUp} 0.18s ease-out;

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    background:
      ${p =>
        p.$type === 'error'
          ? '#f43f5e'
          : p.$type === 'success'
          ? '#2dd4bf'
          : '#38bdf8'};
  }
`;

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = nextIdRef.current++;
      setToasts(prev => [...prev.slice(-3), { id, message, type }]);
      window.setTimeout(() => dismiss(id), 3600);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastStack aria-live="polite" aria-atomic="true">
        {toasts.map(toast => (
          <ToastCard
            key={toast.id}
            type="button"
            $type={toast.type}
            onClick={() => dismiss(toast.id)}
            title="Click to dismiss"
          >
            <span className="dot" />
            <span>{toast.message}</span>
          </ToastCard>
        ))}
      </ToastStack>
    </ToastContext.Provider>
  );
};
