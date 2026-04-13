import { useToast } from '@ui/Toast.ui'
import { getUserSettings, logout, updateUserSettings } from '@utils/api/authAPI'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ZodError } from 'zod'

type SubmittingField = 'email' | 'display_name' | 'password' | 'logout' | null

const getFriendlyErrorMessage = (err: unknown, fallback: string) => {
    if (err instanceof ZodError) {
        const emailIssue = err.issues.find((issue) => issue.path.includes('email'))
        if (emailIssue) {
            return '邮箱格式不正确'
        }

        const displayNameIssue = err.issues.find((issue) => issue.path.includes('display_name'))
        if (displayNameIssue) {
            return '昵称不能为空'
        }

        const passwordIssue = err.issues.find((issue) => issue.path.includes('password'))
        if (passwordIssue) {
            return '密码格式不正确'
        }

        if (err.issues.length > 0) {
            return err.issues[0].message || fallback
        }
    }

    if (err instanceof Error && err.message) {
        return err.message
    }

    return fallback
}

export const useUserSettingAPI = () => {
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState<SubmittingField>(null)
    const [uid, setUid] = useState('-')
    const [email, setEmail] = useState('-')
    const [displayName, setDisplayName] = useState('-')
    const [lastLoginAt, setLastLoginAt] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [copyUIDCoolingDown, setCopyUIDCoolingDown] = useState(false)
    const copyUIDTimerRef = useRef<number | null>(null)
    const { showError } = useToast()

    const loadSettings = useCallback(
        async (force = false) => {
            setLoading(true)
            setError(null)

            try {
                const res = await getUserSettings({ force })
                if (!res.success || !res.data) {
                    const message = res.message || '获取用户设置失败，请稍后重试'
                    setError(message)
                    showError(message, { position: 'top-right' })
                    return
                }

                setUid(res.data.uid)
                setEmail(res.data.email)
                setDisplayName(res.data.display_name)
                setLastLoginAt(res.data.last_login_at)
            } catch (err) {
                console.error('Load user settings error:', err)
                const message = '获取用户设置失败，请稍后重试'
                setError(message)
                showError(message, { position: 'top-center' })
            } finally {
                setLoading(false)
            }
        },
        [showError]
    )

    useEffect(() => {
        loadSettings()
    }, [loadSettings])

    useEffect(() => {
        return () => {
            if (copyUIDTimerRef.current !== null) {
                window.clearTimeout(copyUIDTimerRef.current)
            }
        }
    }, [])

    const copyUID = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(uid)
            setError(null)
            setCopyUIDCoolingDown(true)

            if (copyUIDTimerRef.current !== null) {
                window.clearTimeout(copyUIDTimerRef.current)
            }

            copyUIDTimerRef.current = window.setTimeout(() => {
                setCopyUIDCoolingDown(false)
                copyUIDTimerRef.current = null
            }, 1600)
        } catch (err) {
            console.error('Copy UID error:', err)
            const message = '复制失败，请手动复制'
            setError(message)
            showError(message, { position: 'top-center' })
        }
    }, [showError, uid])

    const updateEmail = useCallback(
        async (value: string, credential?: string, otp?: string) => {
            const trimmedValue = value.trim()
            if (!trimmedValue) {
                const message = '邮箱不能为空'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            setSubmitting('email')
            setError(null)
            try {
                const credentialsObj: Record<string, string> = {}
                if (credential) credentialsObj.password = credential
                if (otp) credentialsObj.OTP = otp

                const res = await updateUserSettings({
                    updates: { email: trimmedValue },
                    credentials: Object.keys(credentialsObj).length > 0 ? credentialsObj : undefined
                })
                if (!res.success) {
                    const message = res.message || '更新邮箱失败'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                // 第一阶段需要校验是否返回了 OTP 的发信状态
                if (!otp && res.data?.OTP !== 'sent') {
                    const message = '无法发送验证码，请稍后重试'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                if (otp) {
                    await loadSettings(true)
                }
                return true
            } catch (err) {
                console.error('Update email error:', err)
                const message = getFriendlyErrorMessage(err, '更新邮箱失败，请稍后重试')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            } finally {
                setSubmitting(null)
            }
        },
        [loadSettings, showError]
    )

    const updateDisplayName = useCallback(
        async (value: string) => {
            const trimmedValue = value.trim()
            if (!trimmedValue) {
                const message = '昵称不能为空'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            setSubmitting('display_name')
            setError(null)
            try {
                const res = await updateUserSettings({
                    updates: { display_name: trimmedValue }
                })
                if (!res.success) {
                    const message = res.message || '更新昵称失败'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                await loadSettings(true)
                return true
            } catch (err) {
                console.error('Update display name error:', err)
                const message = getFriendlyErrorMessage(err, '更新昵称失败，请稍后重试')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            } finally {
                setSubmitting(null)
            }
        },
        [loadSettings, showError]
    )

    const updatePassword = useCallback(
        async (value: string, credential?: string) => {
            const trimmedValue = value.trim()
            if (!trimmedValue) {
                const message = '密码不能为空'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            setSubmitting('password')
            setError(null)
            try {
                const res = await updateUserSettings({
                    updates: { password: trimmedValue },
                    credentials: credential ? { password: credential } : undefined
                })
                if (!res.success) {
                    const message = res.message || '更新密码失败'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                return true
            } catch (err) {
                console.error('Update password error:', err)
                const message = getFriendlyErrorMessage(err, '更新密码失败，请稍后重试')
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            } finally {
                setSubmitting(null)
            }
        },
        [showError]
    )

    const logoutAll = useCallback(async () => {
        setSubmitting('logout')
        setError(null)

        try {
            const res = await logout({ includeCurrent: true, logoutAll: true })
            if (!res.success) {
                const message = res.message || '登出全部会话失败'
                setError(message)
                showError(message, { position: 'top-center' })
                return false
            }

            return true
        } catch (err) {
            console.error('Logout all sessions error:', err)
            const message = '登出全部会话失败，请稍后重试'
            setError(message)
            showError(message, { position: 'top-center' })
            return false
        } finally {
            setSubmitting(null)
        }
    }, [showError])

    return {
        loading,
        submitting,
        uid,
        email,
        displayName,
        lastLoginAt,
        error,
        copyUIDCoolingDown,
        copyUID,
        updateEmail,
        updateDisplayName,
        updatePassword,
        logoutAll
    }
}
