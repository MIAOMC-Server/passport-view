import { authLogoutRequest } from '@apis/auth.api'
import { userGetMeRequest } from '@apis/user.api'
import { normalizeRole, type ProfileRole } from '@maps/profile.text.map'
import type { UserMeResponse } from '@schema/api/user/response.schema'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import type { ReactNode } from 'react'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

export type SessionMode = 'full' | 'restricted'

export type UserSessionData = UserMeResponse['user']
export type UserSessionProfile = UserMeResponse['profiles'][number]

export interface UserSessionContextValue {
    /** 原始响应数据 */
    raw: UserMeResponse | null
    /** 用户基本信息 */
    user: UserSessionData | null
    /** 当前会话可感知的 Profile 列表 */
    profiles: UserSessionProfile[]
    /** 当前绑定的会话上下文 */
    session: UserMeResponse['session']
    /** 是否为主要会话（完全模式） */
    isPrimary: boolean
    /** 会话模式：full（完全模式） | restricted（受限模式） */
    mode: SessionMode
    /** 是否正在加载会话状态 */
    loading: boolean
    /** 错误信息 */
    error: string | null

    /** 当前绑定的 Profile（若有） */
    currentProfile: UserSessionProfile | null
    /** 主 Profile（若有） */
    primaryProfile: UserSessionProfile | null
    /** 次要 Profile（若有） */
    secondaryProfile: UserSessionProfile | null

    /** 计算后当前应展示的头像 URL */
    activeAvatar: string
    /** 计算后当前应展示的名称 */
    activeDisplayName: string
    /** 计算后当前玩家或用户的角色 */
    activeRole: ProfileRole

    /** 刷新用户与会话状态 */
    refresh: () => Promise<void>
    /** 退出当前登录 */
    logout: () => Promise<void>
}

const UserSessionContext = createContext<UserSessionContextValue | null>(null)

export const UserSessionProvider = ({ children }: { children: ReactNode }) => {
    const [data, setData] = useState<UserMeResponse | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate()

    const fetchSession = useCallback(async () => {
        try {
            const res = await userGetMeRequest()
            if (res.success && res.data) {
                setData(res.data)
                setError(null)
            } else {
                setError(res.message || '获取用户状态失败')
            }
        } catch (err) {
            console.error('Fetch user session error:', err)
            setError('获取用户会话发生网络错误')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchSession()
    }, [fetchSession])

    const logout = useCallback(async () => {
        try {
            await authLogoutRequest()
        } catch (err) {
            console.error('Logout error:', err)
        } finally {
            setData(null)
            navigate('/login', { replace: true })
        }
    }, [navigate])

    const isPrimary = data?.is_primary ?? false
    const mode: SessionMode = isPrimary ? 'full' : 'restricted'
    const user = data?.user ?? null
    const profiles = useMemo(() => data?.profiles ?? [], [data?.profiles])
    const session = data?.session ?? null

    // 1. currentProfile: 匹配 session.profile_id 的 profile，或根据 associated_player 构造
    const currentProfile = useMemo<UserSessionProfile | null>(() => {
        if (!session?.profile_id) return null
        const found = profiles.find((p) => p.id === session.profile_id)
        if (found) return found
        if (session.associated_player) {
            return {
                id: session.profile_id,
                status: 'normal',
                status_reason: null,
                user_id: user?.id ?? '',
                player_id: session.associated_player.player_id,
                is_primary: !!session.is_primary,
                created_at: new Date(),
                player: {
                    id: session.associated_player.player_id,
                    uuid: session.associated_player.player_id,
                    player_name: session.associated_player.player_name,
                    role: session.associated_player.player_role,
                    created_at: new Date(),
                    updated_at: new Date()
                }
            }
        }
        return null
    }, [session, profiles, user])

    // 2. primaryProfile
    const primaryProfile = useMemo(() => {
        return profiles.find((p) => p.is_primary) ?? null
    }, [profiles])

    // 3. secondaryProfile
    const secondaryProfile = useMemo(() => {
        return profiles.find((p) => !p.is_primary) ?? profiles[0] ?? null
    }, [profiles])

    // 4. 头像与展示名称逻辑：
    // 规则：
    // - 如果有 currentProfile 就展示 currentProfile 的头像，不管是主还是次。
    // - 若无 currentProfile：如果是 主要 Profile 就展示 Primary Profile 的玩家头像；如果是 次要 Profile 就展示 次要 玩家的头像。
    const { activeAvatar, activeDisplayName, activeRole } = useMemo(() => {
        let avatar = DEFAULT_AVATAR_URL
        let displayName = user?.display_name || user?.username || '未登录'
        let roleStr: string | undefined = user?.global_role

        if (currentProfile) {
            if (currentProfile.player?.player_name) {
                avatar = getProfileAvatar(currentProfile.player.player_name)
                displayName = currentProfile.player.player_name
            }
            roleStr = currentProfile.player?.role || user?.global_role
        } else if (isPrimary) {
            if (primaryProfile?.player?.player_name) {
                avatar = getProfileAvatar(primaryProfile.player.player_name)
                displayName = primaryProfile.player.player_name
            }
            roleStr = primaryProfile?.player?.role || user?.global_role
        } else {
            if (secondaryProfile?.player?.player_name) {
                avatar = getProfileAvatar(secondaryProfile.player.player_name)
                displayName = secondaryProfile.player.player_name
            }
            roleStr = secondaryProfile?.player?.role || user?.global_role
        }

        // 特殊处理：如果 displayName 和用户名相同，提示设置昵称（针对无游戏名的纯用户）
        if (user && !currentProfile?.player?.player_name && user.display_name === user.username) {
            displayName = '请设置昵称'
        }

        return {
            activeAvatar: avatar || DEFAULT_AVATAR_URL,
            activeDisplayName: displayName,
            activeRole: normalizeRole(roleStr)
        }
    }, [currentProfile, isPrimary, primaryProfile, secondaryProfile, user])

    const value = useMemo<UserSessionContextValue>(
        () => ({
            raw: data,
            user,
            profiles,
            session,
            isPrimary,
            mode,
            loading,
            error,
            currentProfile,
            primaryProfile,
            secondaryProfile,
            activeAvatar,
            activeDisplayName,
            activeRole,
            refresh: fetchSession,
            logout
        }),
        [
            data,
            user,
            profiles,
            session,
            isPrimary,
            mode,
            loading,
            error,
            currentProfile,
            primaryProfile,
            secondaryProfile,
            activeAvatar,
            activeDisplayName,
            activeRole,
            fetchSession,
            logout
        ]
    )

    return <UserSessionContext.Provider value={value}>{children}</UserSessionContext.Provider>
}

export const useUserSession = () => {
    const context = useContext(UserSessionContext)
    if (!context) {
        throw new Error('useUserSession must be used within a UserSessionProvider')
    }
    return context
}
