import { getUserSettings, logout, updateUserSettings } from '@utils/api/authAPI'
import { useCallback, useEffect, useRef, useState } from 'react'

type SubmittingField = 'email' | 'display_name' | 'password' | 'logout' | null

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

    const loadSettings = useCallback(async (force = false) => {
        setLoading(true)
        setError(null)

        try {
            const res = await getUserSettings({ force })
            if (!res.success || !res.data) {
                setError(res.message || '获取用户设置失败，请稍后重试')
                return
            }

            setUid(res.data.uid)
            setEmail(res.data.email)
            setDisplayName(res.data.display_name)
            setLastLoginAt(res.data.last_login_at)
        } catch (err) {
            console.error('Load user settings error:', err)
            setError('获取用户设置失败，请稍后重试')
        } finally {
            setLoading(false)
        }
    }, [])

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
            setError('复制失败，请手动复制')
        }
    }, [uid])

    const updateEmail = useCallback(
        async (value: string) => {
            const trimmedValue = value.trim()
            if (!trimmedValue) {
                setError('邮箱不能为空')
                return false
            }

            setSubmitting('email')
            setError(null)
            try {
                const res = await updateUserSettings({ email: trimmedValue })
                if (!res.success) {
                    setError(res.message || '更新邮箱失败')
                    return false
                }

                await loadSettings(true)
                return true
            } catch (err) {
                console.error('Update email error:', err)
                setError('更新邮箱失败，请稍后重试')
                return false
            } finally {
                setSubmitting(null)
            }
        },
        [loadSettings]
    )

    const updateDisplayName = useCallback(
        async (value: string) => {
            const trimmedValue = value.trim()
            if (!trimmedValue) {
                setError('昵称不能为空')
                return false
            }

            setSubmitting('display_name')
            setError(null)
            try {
                const res = await updateUserSettings({ display_name: trimmedValue })
                if (!res.success) {
                    setError(res.message || '更新昵称失败')
                    return false
                }

                await loadSettings(true)
                return true
            } catch (err) {
                console.error('Update display name error:', err)
                setError('更新昵称失败，请稍后重试')
                return false
            } finally {
                setSubmitting(null)
            }
        },
        [loadSettings]
    )

    const updatePassword = useCallback(async (value: string) => {
        const trimmedValue = value.trim()
        if (!trimmedValue) {
            setError('密码不能为空')
            return false
        }

        setSubmitting('password')
        setError(null)
        try {
            const res = await updateUserSettings({ password: trimmedValue })
            if (!res.success) {
                setError(res.message || '更新密码失败')
                return false
            }

            return true
        } catch (err) {
            console.error('Update password error:', err)
            setError('更新密码失败，请稍后重试')
            return false
        } finally {
            setSubmitting(null)
        }
    }, [])

    const logoutAll = useCallback(async () => {
        setSubmitting('logout')
        setError(null)

        try {
            const res = await logout({ includeCurrent: true, logoutAll: true })
            if (!res.success) {
                setError(res.message || '登出全部会话失败')
                return false
            }

            return true
        } catch (err) {
            console.error('Logout all sessions error:', err)
            setError('登出全部会话失败，请稍后重试')
            return false
        } finally {
            setSubmitting(null)
        }
    }, [])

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
