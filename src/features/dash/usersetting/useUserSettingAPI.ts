import { authLogoutRequest } from '@apis/auth.api'
import { userSettingPatchRequest } from '@apis/user.api'
import { useUserSession } from '@context/UserSession.context'
import { useToast } from '@ui/Toast.ui'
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

/**
 * 判断后端是否返回「值未变化」（updated: false），此时不应视为成功提交。
 */
const isNoChangeResponse = (res: { success: boolean; data?: unknown }): boolean =>
    res.success &&
    !!res.data &&
    typeof res.data === 'object' &&
    'updated' in res.data &&
    (res.data as { updated?: unknown }).updated === false

export const useUserSettingAPI = () => {
    const { user, loading: sessionLoading, refresh: refreshSession } = useUserSession()
    const [submitting, setSubmitting] = useState<SubmittingField>(null)
    const [error, setError] = useState<string | null>(null)
    const [copyUIDCoolingDown, setCopyUIDCoolingDown] = useState(false)
    const copyUIDTimerRef = useRef<number | null>(null)
    const { showError } = useToast()

    const uid = user?.username ?? '-'
    const email = user?.email ?? '-'
    const displayName = user?.display_name ?? '-'
    const lastLoginAt = user?.last_login_at ? new Date(user.last_login_at).toLocaleString() : null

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

                const res = await userSettingPatchRequest({
                    updates: { email: trimmedValue },
                    credentials: Object.keys(credentialsObj).length > 0 ? credentialsObj : undefined
                })
                if (!res.success) {
                    const message = res.message || '更新邮箱失败'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                // 值未变化（如邮箱与当前邮箱相同）→ 提示并停留在当前阶段，避免误进验证码阶段
                if (isNoChangeResponse(res)) {
                    const message = '没有检测到任何修改'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                // 第一阶段：后端返回 sent_otp 表示验证码已发送，切到验证阶段
                if (!otp && res.data && 'sent_otp' in res.data && res.data.sent_otp) {
                    return true
                }

                // 第二阶段（带 OTP）：更新成功，刷新用户信息
                if (otp) {
                    await refreshSession()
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
        [refreshSession, showError]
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
                const res = await userSettingPatchRequest({
                    updates: { display_name: trimmedValue }
                })
                if (!res.success) {
                    const message = res.message || '更新昵称失败'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                // 值未变化（如昵称与当前相同）→ 提示并停留，不视为成功
                if (isNoChangeResponse(res)) {
                    const message = '没有检测到任何修改'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                await refreshSession()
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
        [refreshSession, showError]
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
                const res = await userSettingPatchRequest({
                    updates: { password: trimmedValue },
                    credentials: credential ? { password: credential } : undefined
                })
                if (!res.success) {
                    const message = res.message || '更新密码失败'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }

                // 值未变化 → 提示并停留，不视为成功
                if (isNoChangeResponse(res)) {
                    const message = '没有检测到任何修改'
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
            const res = await authLogoutRequest({ all: true })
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
        loading: sessionLoading,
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
