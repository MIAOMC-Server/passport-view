import type { AuthLoginResponse } from '@schema/api/auth/route.schema'
import { useToast } from '@ui/Toast.ui'
import { login as loginAPI } from '@utils/api/authAPI'
import { useState } from 'react'

type AuthLoginStage = 'idle' | 'loading' | 'success' | 'error'

export const useUserLoginAPI = () => {
    const [stage, setStage] = useState<AuthLoginStage>('idle')
    const [data, setData] = useState<AuthLoginResponse | null>(null)
    const { showError } = useToast()

    const login = async (identifier: string, password: string) => {
        if (!identifier || !password) return false

        setStage('loading')
        setData(null)

        try {
            const res = await loginAPI({ identifier, password })
            if (res.success && res.data) {
                setStage('success')
                setData(res.data)
                return true
            } else {
                setStage('error')
                setData(null)
                showError(res.message || 'Login failed. Please try again.', {
                    position: 'top-right'
                })
                return false
            }
        } catch (err) {
            setStage('error')
            setData(null)
            showError('Login failed. Please try again.', {
                position: 'top-center'
            })
            console.error('Login error:', err)
            return false
        }
    }

    return { login, stage, data }
}
