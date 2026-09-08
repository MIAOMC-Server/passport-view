import { profileChangePrimaryRequest, profileListRequest } from '@apis/profile.api'
import { useUserSession } from '@context/UserSession.context'
import type { ProfileItem } from '@schema/api/profile/response.schema'
import type { ProfileChangePrimaryRequest } from '@schema/profile.schema'
import { useCallback, useState } from 'react'

export const useProfileAPI = () => {
    const [profiles, setProfiles] = useState<ProfileItem[]>([])
    const [loading, setLoading] = useState(false)
    const { isPrimary, refresh: refreshSession } = useUserSession()

    const fetchProfileList = useCallback(async () => {
        setLoading(true)
        try {
            const res = await profileListRequest()
            if (res.success && res.data) {
                setProfiles(res.data)
            }
        } catch (err) {
            console.error('Fetch profile list error:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    const setPrimaryProfile = useCallback(
        async (data: ProfileChangePrimaryRequest) => {
            setLoading(true)
            try {
                const res = await profileChangePrimaryRequest(data)
                if (res.success) {
                    await Promise.all([refreshSession(), fetchProfileList()])
                }
                return res
            } catch (err) {
                console.error('Set primary profile error:', err)
                return { success: false as const, message: '请求发生错误' }
            } finally {
                setLoading(false)
            }
        },
        [fetchProfileList, refreshSession]
    )

    return {
        profiles,
        loading,
        isPrimary,
        fetchProfileList,
        setPrimaryProfile
    }
}
