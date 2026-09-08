import { profileListRequest } from '@apis/profile.api'
import { useUserSession } from '@context/UserSession.context'
import type { OverviewFeatureProps } from '@features/dash/overview/Overview.dash.feature'
import { normalizeRole } from '@maps/profile.text.map'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import { useEffect, useMemo, useState } from 'react'

type OverviewStage = 'idle' | 'loading' | 'success' | 'error'

interface UseDashOverviewAPIResult {
    stage: OverviewStage
    data: OverviewFeatureProps
    error: string | null
}

const emptyOverviewData: OverviewFeatureProps = {
    profile: {
        healthStatus: 'normal',
        profiles: []
    },
    account: {
        passportUID: '-',
        email: '-',
        createdAt: '-',
        twoStepVerificationEnabled: false
    },
    session: {
        isPrimary: false,
        lastLogin: '-',
        globalRole: 'MEMBER'
    }
}

const normalizeCreatedAt = (value: unknown): number => {
    if (value instanceof Date) return value.getTime()
    if (typeof value === 'string' || typeof value === 'number') {
        const timestamp = new Date(value).getTime()
        return Number.isNaN(timestamp) ? Date.now() : timestamp
    }
    return Date.now()
}

export const useDashOverviewAPI = (): UseDashOverviewAPIResult => {
    const { user, isPrimary } = useUserSession()
    const [stage, setStage] = useState<OverviewStage>('idle')
    const [error, setError] = useState<string | null>(null)
    const [data, setData] = useState<OverviewFeatureProps>(emptyOverviewData)

    useEffect(() => {
        let mounted = true

        const fetchOverview = async () => {
            setStage('loading')
            setError(null)

            try {
                const profileRes = await profileListRequest()

                const profiles = profileRes.success && Array.isArray(profileRes.data) ? profileRes.data : []
                const mappedProfiles = profiles.map((profile) => {
                    const status: 'normal' | 'suspended' | 'banned' =
                        'status' in profile &&
                        (profile.status === 'normal' || profile.status === 'suspended' || profile.status === 'banned')
                            ? profile.status
                            : 'normal'

                    const avatar_url = getProfileAvatar(profile.player?.player_name ?? DEFAULT_AVATAR_URL)

                    return {
                        name: profile.player?.player_name ?? '未绑定玩家',
                        uuid: profile.id,
                        status,
                        role: normalizeRole(profile.player?.role),
                        is_primary: profile.is_primary,
                        avatar_url,
                        created_at: normalizeCreatedAt(profile.created_at)
                    }
                })

                const hasAbnormalProfile = mappedProfiles.some((profile) => profile.status !== 'normal')

                const nextData: OverviewFeatureProps = {
                    profile: {
                        healthStatus: hasAbnormalProfile ? 'critical' : 'normal',
                        profiles: mappedProfiles
                    },
                    account: {
                        passportUID: user?.username ?? '-',
                        email: user?.email ?? '-',
                        createdAt: user?.created_at ?? '-',
                        twoStepVerificationEnabled: false
                    },
                    session: {
                        isPrimary,
                        lastLogin: user?.last_login_at ?? '-',
                        globalRole: normalizeRole(user?.global_role)
                    }
                }

                if (!mounted) return
                setData(nextData)
                setStage('success')
            } catch (err) {
                console.error('Fetch dash overview error:', err)
                if (!mounted) return
                setError('获取概览数据失败，请稍后重试')
                setStage('error')
            }
        }

        fetchOverview()
        return () => {
            mounted = false
        }
    }, [isPrimary, user])

    return useMemo(() => ({ stage, data, error }), [stage, data, error])
}

export default useDashOverviewAPI
