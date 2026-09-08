import styled from '@emotion/styled'
import { AnimatePresence, motion } from 'framer-motion'
import { type ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'

interface ModalWidgetProps {
    open: boolean
    title: string
    description?: string
    confirmText?: string
    cancelText?: string
    danger?: boolean
    confirmDisabled?: boolean
    closeOnOverlayClick?: boolean
    wide?: boolean
    hideActions?: boolean
    onConfirm: () => void
    onCancel: () => void
    children?: ReactNode
}

const ModalWidget = ({
    open,
    title,
    description,
    confirmText = '确认',
    cancelText = '取消',
    danger = false,
    confirmDisabled = false,
    closeOnOverlayClick = true,
    wide = false,
    hideActions = false,
    onConfirm,
    onCancel,
    children
}: ModalWidgetProps) => {
    useEffect(() => {
        if (!open) return

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onCancel()
            }
        }

        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [open, onCancel])

    const modalContent = (
        <AnimatePresence>
            {open && (
                <Overlay
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    onClick={(event) => {
                        if (closeOnOverlayClick && event.target === event.currentTarget) {
                            onCancel()
                        }
                    }}
                >
                    <Panel
                        $wide={wide}
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Title>{title}</Title>
                        {description ? <Description>{description}</Description> : null}
                        {children ? <Body>{children}</Body> : null}
                        {!hideActions && (
                            <Actions>
                                <ActionButton className="cancel" type="button" onClick={onCancel}>
                                    {cancelText}
                                </ActionButton>
                                <ActionButton
                                    className={danger ? 'danger' : 'confirm'}
                                    type="button"
                                    onClick={onConfirm}
                                    disabled={confirmDisabled}
                                >
                                    {confirmText}
                                </ActionButton>
                            </Actions>
                        )}
                    </Panel>
                </Overlay>
            )}
        </AnimatePresence>
    )

    // Using early return prevents AnimatePresence from rendering exit animations
    return createPortal(modalContent, document.body)
}

export default ModalWidget

const Overlay = styled(motion.div)`
    position: fixed;
    inset: 0;
    z-index: 1200;
    background: rgba(7, 10, 18, 0.52);
    backdrop-filter: blur(4px);
    background: rgba(15, 23, 42, 0.48);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
`

const Panel = styled(motion.div)<{ $wide?: boolean }>`
    width: ${(p) => (p.$wide ? 'min(640px, 100%)' : 'min(420px, 100%)')};
    width: ${(p) => (p.$wide ? 'min(640px, 100%)' : 'min(440px, 100%)')};
    border-radius: 16px;
    border: 1px solid var(--color-label-border);
    background: var(--color-card-bg);
    box-shadow:
        0 12px 32px rgba(0, 0, 0, 0.12),
        0 2px 6px rgba(0, 0, 0, 0.04);
    padding: 24px;
        0 20px 48px -12px rgba(0, 0, 0, 0.18),
        0 4px 16px rgba(0, 0, 0, 0.06);
    padding: 28px;
    box-sizing: border-box;
`

const Title = styled.h3`
    margin: 0;
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-bold);
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
    color: var(--color-font-regular);
`

const Description = styled.p`
    margin: 8px 0 0;
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
    line-height: 1.5;
`

const Body = styled.div`
    margin-top: 20px;
    margin-top: 22px;
`

const Actions = styled.div`
    margin-top: 24px;
    margin-top: 28px;
    display: flex;
    justify-content: flex-end;
    gap: 12px;
`

const ActionButton = styled.button`
    border-radius: 8px;
    border: 1px solid var(--color-label-border);
    min-width: 96px;
    padding: 10px 16px;
    font-size: var(--font-size-small);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);

    &.cancel {
        background: var(--color-card-secondary-bg);
        color: var(--color-font-secondary);
        border-color: transparent;

        &:hover {
            background: var(--color-label-bg);
            color: var(--color-font-regular);
        }
    }

    &.confirm {
        background: var(--btn-primary-bg);
        color: var(--btn-primary-text);
        border-color: transparent;

        &:hover {
            transform: scale(1.02);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
    }

    &.danger {
        background: var(--btn-danger-bg);
        color: var(--btn-danger-text);
        border-color: transparent;

        &:hover {
            transform: scale(1.02);
            box-shadow: 0 4px 12px rgba(224, 82, 82, 0.2);
        }
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none !important;
        box-shadow: none !important;
    }
`
