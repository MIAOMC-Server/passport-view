import {
    type AuthLoginResponse,
    authLoginSchema,
    type AuthLogoutResponse,
    authLogoutResponseSchema,
    type AuthMeResponse,
    authMeResponseSchema,
    type AuthSettingsResponse,
    authSettingsResponseSchema
} from '@schema/api/auth/route.schema'
import {
    type UserLogin,
    userLoginSchema,
    type UserLogout,
    userLogoutSchema,
    type UserSettings,
    userSettingsSchema
} from '@schema/auth.schema'
import { type RequestResult, requestUtil } from '@utils/request'

const CURRENT_SESSION_CACHE_TTL = 30 * 1000

let currentSessionCache: AuthMeResponse | null = null
let currentSessionCacheAt = 0
let currentSessionInFlight: Promise<RequestResult<AuthMeResponse>> | null = null

export interface UserSettingsData {
    uid: string
    email: string
    display_name: string
    last_login_at: string | null
}

const isCurrentSessionCacheValid = () => {
    if (!currentSessionCache) return false
    return Date.now() - currentSessionCacheAt < CURRENT_SESSION_CACHE_TTL
}

export const clearCurrentSessionCache = () => {
    currentSessionCache = null
    currentSessionCacheAt = 0
}

// 登录
export const login = async (data: UserLogin): Promise<RequestResult<AuthLoginResponse>> => {
    try {
        const validatedInput = userLoginSchema.parse(data)
        const result = await requestUtil<unknown>('/auth/login', {
            method: 'POST',
            data: validatedInput
        })

        if (!result.success) {
            return result as RequestResult<AuthLoginResponse>
        }

        const parsed = authLoginSchema.safeParse(result.data)
        if (!parsed.success) {
            return { success: false, status: result.status, message: '登录响应格式错误' }
        }

        return { ...result, data: parsed.data }
    } catch (error) {
        console.error('登录失败:', error)
        throw error
    }
}

// 登出
export const logout = async (payload?: UserLogout): Promise<RequestResult<AuthLogoutResponse>> => {
    try {
        const shouldUsePost = typeof payload !== 'undefined'
        const validatedPayload = shouldUsePost ? userLogoutSchema.parse(payload) : undefined

        const result = await requestUtil<unknown>('/auth/logout', {
            method: shouldUsePost ? 'POST' : 'GET',
            data: shouldUsePost ? validatedPayload : undefined
        })

        if (!result.success) {
            return result as RequestResult<AuthLogoutResponse>
        }

        const parsed = authLogoutResponseSchema.safeParse(result.data)
        if (!parsed.success) {
            return { success: false, status: result.status, message: '登出响应格式错误' }
        }

        clearCurrentSessionCache()
        return { ...result, data: parsed.data }
    } catch (error) {
        console.error('登出失败:', error)
        throw error
    }
}

// 获取当前用户信息
export const getCurrentSession = async (options?: { force?: boolean }): Promise<RequestResult<AuthMeResponse>> => {
    const force = options?.force ?? false

    if (!force && isCurrentSessionCacheValid()) {
        return {
            success: true,
            status: 200,
            data: currentSessionCache!
        } satisfies RequestResult<AuthMeResponse>
    }

    if (!force && currentSessionInFlight) {
        return currentSessionInFlight
    }

    try {
        const requestPromise = requestUtil<unknown>('/auth/me', {
            method: 'GET'
        }).then((result): RequestResult<AuthMeResponse> => {
            if (!result.success) {
                return result as RequestResult<AuthMeResponse>
            }

            const parsed = authMeResponseSchema.safeParse(result.data)
            if (!parsed.success) {
                return { success: false, status: result.status, message: '当前会话响应格式错误' }
            }

            return { ...result, data: parsed.data }
        })

        currentSessionInFlight = requestPromise
        const result = await requestPromise

        if (result.success && result.data) {
            currentSessionCache = result.data
            currentSessionCacheAt = Date.now()
        }

        return result
    } catch (error) {
        console.error('获取当前用户信息失败:', error)
        throw error
    } finally {
        currentSessionInFlight = null
    }
}

// 获取用户设置展示数据
export const getUserSettings = async (options?: { force?: boolean }): Promise<RequestResult<UserSettingsData>> => {
    try {
        const sessionResult = await getCurrentSession(options)
        if (!sessionResult.success) {
            return {
                success: false,
                status: sessionResult.status,
                message: sessionResult.message
            }
        }

        if (!sessionResult.data) {
            return {
                success: false,
                status: sessionResult.status,
                message: '获取用户设置数据失败'
            }
        }

        const data: UserSettingsData = {
            uid: sessionResult.data.username,
            email: sessionResult.data.email,
            display_name: sessionResult.data.display_name,
            last_login_at: sessionResult.data.last_login_at
        }

        return {
            success: true,
            status: sessionResult.status,
            data
        }
    } catch (error) {
        console.error('获取用户设置数据失败:', error)
        throw error
    }
}

// 更新用户设置（一次仅允许更新一个字段）
export const updateUserSettings = async (data: UserSettings): Promise<RequestResult<AuthSettingsResponse | null>> => {
    try {
        const validatedInput = userSettingsSchema.parse(data)
        const result = await requestUtil<unknown>('/auth/settings', {
            method: 'PATCH',
            data: validatedInput
        })

        if (!result.success) {
            return result as RequestResult<AuthSettingsResponse | null>
        }

        clearCurrentSessionCache()

        // 尝试解析特定返回字段（如 OTP）
        const parsed = authSettingsResponseSchema.safeParse(result.data)
        return { ...result, data: parsed.success ? parsed.data : null }
    } catch (error) {
        console.error('更新用户设置失败:', error)
        throw error
    }
}
