import { authElevateSessionRequest } from '@apis/auth.api'
import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { Input } from '@ui/Input.ui'
import { useToast } from '@ui/Toast.ui'
import ModalWidget from '@widgets/common/Modal.widget'
import { useEffect, useRef, useState } from 'react'
import { FaEye, FaEyeSlash, FaKey } from 'react-icons/fa6'

export interface ElevateModalProps {
    open: boolean
    onClose: () => void
    onSuccess?: () => void
}

const ElevateModal = ({ open, onClose, onSuccess }: ElevateModalProps) => {
    const { refresh } = useUserSession()
    const { showToast } = useToast()
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (open) {
            setPassword('')
            setErrorMsg(null)
            setSubmitting(false)
            setShowPassword(false)
            const timer = setTimeout(() => {
                inputRef.current?.focus()
            }, 100)
            return () => clearTimeout(timer)
        }
    }, [open])

    const handleConfirm = async () => {
        if (submitting) return

        const trimmed = password.trim()
        if (!trimmed) {
            setErrorMsg('请输入账户密码')
            return
        }
        if (trimmed.length < 8) {
            setErrorMsg('密码长度至少为 8 位')
            return
        }

        setSubmitting(true)
        setErrorMsg(null)

        try {
            const res = await authElevateSessionRequest({ password: trimmed })
            if (res.success) {
                showToast('提权成功，已进入完全模式', { type: 'info' })
                await refresh()
                onSuccess?.()
                onClose()
            } else {
                const message = res.message || '密码错误，提权失败'
                setErrorMsg(message)
                showToast(message, { type: 'error' })
            }
        } catch (err) {
            console.error('Elevate session failed:', err)
            const message = '网络异常，提权失败，请重试'
            setErrorMsg(message)
            showToast(message, { type: 'error' })
        } finally {
            setSubmitting(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            handleConfirm()
        }
    }

    return (
        <ModalWidget
            open={open}
            title="提权登录"
            description="当前处于受限模式（次要身份登录）。请输入您的账户密码进行提权，以解锁完全管理权限。"
            confirmText={submitting ? '正在提权...' : '提权登录'}
            cancelText="取消"
            confirmDisabled={submitting || !password.trim()}
            closeOnOverlayClick={!submitting}
            onConfirm={handleConfirm}
            onCancel={() => {
                if (!submitting) onClose()
            }}
        >
            <FormContainer>
                <InputWrapper>
                    <Input
                        ref={inputRef}
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value)
                            if (errorMsg) setErrorMsg(null)
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="请输入账户密码"
                        disabled={submitting}
                        icon={<FaKey />}
                    />
                    <ToggleEyeButton
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        tabIndex={-1}
                        title={showPassword ? '隐藏密码' : '显示密码'}
                    >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </ToggleEyeButton>
                </InputWrapper>
                {errorMsg && <ErrorMessage>{errorMsg}</ErrorMessage>}
            </FormContainer>
        </ModalWidget>
    )
}

export default ElevateModal

const FormContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 4px;
`

const InputWrapper = styled.div`
    position: relative;
    width: 100%;
    display: flex;
    align-items: center;
`

const ToggleEyeButton = styled.button`
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-font-secondary);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    font-size: 14px;
    transition: color 0.15s ease;

    &:hover {
        color: var(--color-font-regular);
    }
`

const ErrorMessage = styled.div`
    font-size: var(--font-size-xsmall);
    color: var(--color-danger);
    padding-left: 2px;
`
