import type {
    AppCreateResponse,
    AppDeleteResponse,
    AppListResponse,
    AppReadResponse,
    AppReadTicketResponse,
    AppRotateSecretResponse
} from '@schema/api/app/response.schema'
import type { AppCreateRequest, AppEditRequest, AppReadTicketQuery, AppTransferRequest } from '@schema/app.schema'
import { requestUtil } from '@utils/request'

export const appCreateRequest = async (data: AppCreateRequest) => {
    const fetchResult = await requestUtil<AppCreateResponse>('/app/create', {
        method: 'POST',
        body: data
    })
    return fetchResult
}

export const appListRequest = async () => {
    const fetchResult = await requestUtil<AppListResponse>('/app/list', {
        method: 'GET'
    })
    return fetchResult
}

export const appReadTicketRequest = async (query: AppReadTicketQuery) => {
    const fetchResult = await requestUtil<AppReadTicketResponse>('/app/read-ticket', {
        method: 'GET',
        query
    })
    return fetchResult
}

export const appEditRequest = async (appId: string, data: AppEditRequest) => {
    const fetchResult = await requestUtil(`/app/${appId}/edit`, {
        method: 'PATCH',
        body: data
    })
    return fetchResult
}

export const appTransferRequest = async (appId: string, data: AppTransferRequest) => {
    const fetchResult = await requestUtil(`/app/${appId}/transfer`, {
        method: 'POST',
        body: data
    })
    return fetchResult
}

export const appRotateSecretRequest = async (appId: string) => {
    const fetchResult = await requestUtil<AppRotateSecretResponse>(`/app/${appId}/rotate-secret`, {
        method: 'POST'
    })
    return fetchResult
}

export const appReadAppDetailRequest = async (appId: string) => {
    const fetchResult = await requestUtil<AppReadResponse>(`/app/${appId}`, {
        method: 'GET'
    })
    return fetchResult
}

export const appDeleteRequest = async (appId: string, otp?: string) => {
    const fetchResult = await requestUtil<AppDeleteResponse>(`/app/${appId}/delete`, {
        method: 'POST',
        body: otp ? { otp } : undefined
    })
    return fetchResult
}
