import { getConfig } from '@utils/getConfig'
import axios from 'axios'

type Methods = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'

export interface ApiResponse<T> {
    status: boolean
    code: number
    message: string
    data: T
}

export interface RequestResult<T> {
    success: boolean
    status: number
    data?: T
    message?: string
}

export interface RequestOptions {
    method?: Methods
    headers?: Record<string, string>
    params?: Record<string, string>
    data?: Record<string, unknown>
}

const endpoint = getConfig('API_ENDPOINT', 'https://passport.miaomc.cn/api/v1')

export const requestUtil = async <T>(path: string, options?: RequestOptions): Promise<RequestResult<T>> => {
    try {
        if (!path.startsWith('/')) {
            path = `/${path}`
        }

        const res = await axios<ApiResponse<T>>({
            baseURL: endpoint,
            url: path,
            method: options?.method || 'GET',
            headers: options?.headers,
            params: options?.params,
            data: options?.data,
            withCredentials: true,
            timeout: 12000
        })

        if (res.status < 200 || res.status >= 300) {
            return {
                success: false,
                status: res.status,
                message: 'HTTP 请求失败'
            }
        }

        if (!res.data.status) {
            return {
                success: false,
                status: res.status,
                message: res.data.message
            }
        }

        return {
            success: true,
            status: res.status,
            data: res.data.data
        }
    } catch (err) {
        console.error('请求发生错误:', err)

        if (axios.isAxiosError<ApiResponse<unknown>>(err)) {
            const responseStatus = err.response?.status
            const responseMessage = err.response?.data?.message

            return {
                success: false,
                status: responseStatus ?? 500,
                message: responseMessage || err.message || '请求失败，请稍后重试'
            }
        }

        return {
            success: false,
            status: 500,
            message: '请求失败，请稍后重试'
        }
    }
}
