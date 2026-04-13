import { readStorage } from '@hooks/useStorage'
import type { BindResponseData } from '@schema/api/bind/route.schema'
import { useToast } from '@ui/Toast.ui'
import { loginToBind, registerToBind } from '@utils/api/bindAPI'
import { useCallback, useState } from 'react'
import z from 'zod'

interface BindAPIProps {
    type: 'new' | 'login'
    identifier: string
    password: string
    OTP?: string | null
}

type RegisterStage = 'idle' | 'loading' | 'success' | 'error'

export const useBindAPI = () => {
    const [stage, setStage] = useState<RegisterStage>('idle')
    const [error, setError] = useState<string | null>(null)
    const [resData, setResData] = useState<BindResponseData | null>(null)
    const { showError } = useToast()
    const bindContext = readStorage('playerBindInfo') as { playerUUID?: string; playerName?: string } | null

    const submitBind = useCallback(
        async ({ type, identifier, password, OTP }: BindAPIProps) => {
            const playerUUID = bindContext?.playerUUID
            const playerName = bindContext?.playerName

            if (!playerUUID || !playerName) {
                setStage('error')
                const message = '缺少绑定上下文，请重新开始绑定流程'
                setError(message)
                showError(message, { position: 'top-right' })
                return false
            }

            if (type === 'new') {
                const isIdentifierEmail = z.email().safeParse(identifier).success
                if (!isIdentifierEmail) {
                    setStage('error')
                    const message = '请输入有效的邮箱地址'
                    setError(message)
                    showError(message, { position: 'top-center' })
                    return false
                }
            }

            setStage('loading')
            setError(null)
            setResData(null)

            try {
                const res =
                    type === 'new'
                        ? await registerToBind({ identifier, password, OTP }, { uuid: playerUUID, name: playerName })
                        : await loginToBind({ identifier, password }, { uuid: playerUUID, name: playerName })

                if (res?.success) {
                    setStage('success')
                    setResData(res.data ?? null)
                    return true
                }

                setStage('error')
                const message = res?.message || (type === 'new' ? '注册绑定失败，请重试' : '登录绑定失败，请重试')
                setError(message)
                showError(message, { position: 'top-center' })

                setTimeout(() => {
                    setStage('idle')
                    setError(null)
                }, 3000)

                return false
            } catch (err) {
                setStage('error')
                const message = type === 'new' ? '注册绑定失败，请重试' : '登录绑定失败，请重试'
                setError(message)
                showError(message, { position: 'top-center' })

                setTimeout(() => {
                    setStage('idle')
                    setError(null)
                }, 3000)

                console.error('Bind request error:', err)
                return false
            }
        },
        [bindContext, showError]
    )

    const reset = useCallback(() => {
        setStage('idle')
        setError(null)
        setResData(null)
    }, [])

    return { stage, error, resData, submitBind, reset }
}
