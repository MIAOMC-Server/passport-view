import { keyframes } from '@emotion/react'
import styled from '@emotion/styled'
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

export type ToastType = 'info' | 'warning' | 'error'
export type ToastPosition =
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'
    | 'top-center'
    | 'bottom-center'
    | 'center'

export interface ToastOptions {
    type?: ToastType
    position?: ToastPosition
    duration?: number
    id?: string
}

interface ToastItem extends Required<Omit<ToastOptions, 'id'>> {
    id: string
    message: string
}

interface ToastContextType {
    showToast: (message: string, options?: ToastOptions) => void
    showInfo: (message: string, options?: Omit<ToastOptions, 'type'>) => void
    showWarning: (message: string, options?: Omit<ToastOptions, 'type'>) => void
    showError: (message: string, options?: Omit<ToastOptions, 'type'>) => void
    hideToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

const toastSlideIn = keyframes`
    from {
        opacity: 0;
        transform: translate(var(--tx, 0), var(--ty, 0)) scale(0.96);
    }
    to {
        opacity: 1;
        transform: translate(0, 0) scale(1);
    }
`

const ToastContainer = styled.div<{ $position: ToastPosition }>`
    position: fixed;
    z-index: var(--z-index-global-toast, 2147483647);
    pointer-events: none;
    display: flex;
    flex-direction: column;
    gap: 12px;

    ${({ $position }) => {
        switch ($position) {
            case 'top-left':
                return 'top: 20px; left: 20px; align-items: flex-start;'
            case 'top-right':
                return 'top: 20px; right: 20px; align-items: flex-end;'
            case 'top-center':
                return 'top: 20px; left: 0; right: 0; align-items: center;'
            case 'bottom-left':
                return 'bottom: 20px; left: 20px; align-items: flex-start; flex-direction: column-reverse;'
            case 'bottom-right':
                return 'bottom: 20px; right: 20px; align-items: flex-end; flex-direction: column-reverse;'
            case 'bottom-center':
                return 'bottom: 20px; left: 0; right: 0; align-items: center; flex-direction: column-reverse;'
            case 'center':
                return 'top: 50%; left: 0; right: 0; transform: translateY(-50%); align-items: center;'
            default:
                return 'top: 20px; right: 20px; align-items: flex-end;'
        }
    }}
`

const ToastItemCard = styled.div<{ $type: ToastType; $position: ToastPosition }>`
    width: fit-content;
    max-width: min(92vw, 440px);
    padding: 12px 16px;
    border-radius: var(--toast-radius, 10px);
    border: 1px solid transparent;
    font-size: var(--font-size-small);
    line-height: 1.5;
    font-weight: var(--font-weight-regular);
    box-shadow: var(--toast-shadow, 0 8px 24px rgba(0, 0, 0, 0.2));
    pointer-events: auto;
    cursor: pointer;
    word-break: break-word;

    ${({ $type }) => {
        switch ($type) {
            case 'warning':
                return 'background: var(--toast-warning-bg); color: var(--toast-warning-text); border-color: var(--toast-warning-border);'
            case 'error':
                return 'background: var(--toast-error-bg); color: var(--toast-error-text); border-color: var(--toast-error-border);'
            case 'info':
            default:
                return 'background: var(--toast-info-bg); color: var(--toast-info-text); border-color: var(--toast-info-border);'
        }
    }}

    ${({ $position }) => {
        let xOffset = '0'
        let yOffset = '0'

        if ($position.includes('left')) xOffset = '-18px'
        if ($position.includes('right')) xOffset = '18px'
        if ($position.includes('top')) yOffset = '-18px'
        if ($position.includes('bottom')) yOffset = '18px'
        if ($position === 'center') yOffset = '-12px'

        return `--tx: ${xOffset}; --ty: ${yOffset};`
    }}

    animation: ${toastSlideIn} 0.24s ease-out forwards;
`

const DEFAULT_DURATION = 3200
const DEFAULT_POSITION: ToastPosition = 'top-center'

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<ToastItem[]>([])
    const toastTimersRef = useRef<Map<string, number>>(new Map())

    const clearToastTimer = useCallback((id: string) => {
        const timerId = toastTimersRef.current.get(id)
        if (timerId !== undefined) {
            window.clearTimeout(timerId)
            toastTimersRef.current.delete(id)
        }
    }, [])

    const hideToast = useCallback(
        (id: string) => {
            clearToastTimer(id)
            setToasts((prev) => prev.filter((toast) => toast.id !== id))
        },
        [clearToastTimer]
    )

    useEffect(() => {
        return () => {
            toastTimersRef.current.forEach((timerId) => window.clearTimeout(timerId))
            toastTimersRef.current.clear()
        }
    }, [])

    const showToast = useCallback(
        (message: string, options: ToastOptions = {}) => {
            const toast: ToastItem = {
                id: options.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
                message,
                type: options.type || 'info',
                position: options.position || DEFAULT_POSITION,
                duration: options.duration ?? DEFAULT_DURATION
            }

            setToasts((prev) => [...prev, toast])

            if (toast.duration > 0) {
                clearToastTimer(toast.id)
                const timerId = window.setTimeout(() => {
                    toastTimersRef.current.delete(toast.id)
                    hideToast(toast.id)
                }, toast.duration)
                toastTimersRef.current.set(toast.id, timerId)
            }
        },
        [clearToastTimer, hideToast]
    )

    const showInfo = useCallback(
        (message: string, options: Omit<ToastOptions, 'type'> = {}) => {
            showToast(message, { ...options, type: 'info' })
        },
        [showToast]
    )

    const showWarning = useCallback(
        (message: string, options: Omit<ToastOptions, 'type'> = {}) => {
            showToast(message, { ...options, type: 'warning' })
        },
        [showToast]
    )

    const showError = useCallback(
        (message: string, options: Omit<ToastOptions, 'type'> = {}) => {
            showToast(message, { ...options, type: 'error' })
        },
        [showToast]
    )

    const grouped = toasts.reduce(
        (acc, toast) => {
            if (!acc[toast.position]) acc[toast.position] = []
            acc[toast.position].push(toast)
            return acc
        },
        {} as Record<ToastPosition, ToastItem[]>
    )

    return (
        <ToastContext.Provider value={{ showToast, showInfo, showWarning, showError, hideToast }}>
            {children}
            {Object.entries(grouped).map(([position, items]) => (
                <ToastContainer key={position} $position={position as ToastPosition}>
                    {items.map((toast) => (
                        <ToastItemCard
                            key={toast.id}
                            $type={toast.type}
                            $position={toast.position}
                            onClick={() => hideToast(toast.id)}
                        >
                            {toast.message}
                        </ToastItemCard>
                    ))}
                </ToastContainer>
            ))}
        </ToastContext.Provider>
    )
}

export const useToast = () => {
    const context = useContext(ToastContext)
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider')
    }

    return context
}
