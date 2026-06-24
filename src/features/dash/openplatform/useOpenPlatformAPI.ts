import {
    appCreateRequest,
    appDeleteRequest,
    appEditRequest,
    appListRequest,
    appReadAppDetailRequest,
    appRotateSecretRequest,
    appTransferRequest
} from '@apis/app.api'
import { userGetMeRequest } from '@apis/user.api'
import type { AppItem } from '@schema/api/app/response.schema'
import type { AppCreateRequest, AppEditRequest, AppTransferRequest } from '@schema/app.schema'
import { useCallback, useEffect, useState } from 'react'

export const useOpenPlatformAPI = () => {
    const [apps, setApps] = useState<AppItem[]>([])
    const [loading, setLoading] = useState(false)
    const [isMember, setIsMember] = useState<boolean | null>(null)
    const [isPrimary, setIsPrimary] = useState<boolean | null>(null)

    useEffect(() => {
        let mounted = true

        const fetchUser = async () => {
            try {
                const res = await userGetMeRequest()
                if (!mounted) return
                if (res.success && res.data) {
                    setIsMember(res.data.user.global_role.toLowerCase() === 'member')
                    setIsPrimary(res.data.is_primary)
                }
            } catch (err) {
                console.error('Fetch user role error:', err)
            }
        }

        fetchUser()
        return () => {
            mounted = false
        }
    }, [])

    const fetchAppList = useCallback(async () => {
        setLoading(true)
        try {
            const res = await appListRequest()
            if (res.success && res.data) {
                setApps(res.data.apps)
            }
        } catch (err) {
            console.error('Fetch app list error:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    const createApp = useCallback(
        async (data: AppCreateRequest) => {
            setLoading(true)
            try {
                const res = await appCreateRequest(data)
                if (res.success) {
                    await fetchAppList()
                }
                return res
            } catch (err) {
                console.error('Create app error:', err)
                return { success: false as const, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [fetchAppList]
    )

    const editApp = useCallback(
        async (appId: string, data: AppEditRequest) => {
            setLoading(true)
            try {
                const res = await appEditRequest(appId, data)
                if (res.success) {
                    await fetchAppList()
                }
                return res
            } catch (err) {
                console.error('Edit app error:', err)
                return { success: false as const, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [fetchAppList]
    )

    const transferApp = useCallback(
        async (appId: string, data: AppTransferRequest) => {
            setLoading(true)
            try {
                const res = await appTransferRequest(appId, data)
                if (res.success) {
                    await fetchAppList()
                }
                return res
            } catch (err) {
                console.error('Transfer app error:', err)
                return { success: false as const, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [fetchAppList]
    )

    const rotateSecret = useCallback(async (appId: string) => {
        setLoading(true)
        try {
            const res = await appRotateSecretRequest(appId)
            return res
        } catch (err) {
            console.error('Rotate secret error:', err)
            return { success: false as const, message: '请求发生错误' }
        } finally {
            setLoading(false)
        }
    }, [])

    const readAppDetail = useCallback(async (appId: string) => {
        setLoading(true)
        try {
            const res = await appReadAppDetailRequest(appId)
            return res
        } catch (err) {
            console.error('Read app detail error:', err)
            return { success: false as const, message: '请求发生错误' }
        } finally {
            setLoading(false)
        }
    }, [])

    const deleteApp = useCallback(
        async (appId: string, otp?: string) => {
            setLoading(true)
            try {
                const res = await appDeleteRequest(appId, otp)
                if (res.success) {
                    await fetchAppList()
                }
                return res
            } catch (err) {
                console.error('Delete app error:', err)
                return { success: false as const, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [fetchAppList]
    )

    return {
        apps,
        loading,
        isMember,
        isPrimary,
        fetchAppList,
        createApp,
        editApp,
        transferApp,
        rotateSecret,
        readAppDetail,
        deleteApp
    }
}
