import { useUserSession } from '@context/UserSession.context'
import AccessDeniedWidget from '@widgets/dash/common/AccessDenied.dash.widget'
import type { ReactNode } from 'react'

interface PrimaryRequiredGuardProps {
    children: ReactNode
}

/**
 * 主要身份（完全模式）路由守卫。
 * 若当前会话为非主要会话（受限模式），直接阻断并展示 AccessDeniedWidget。
 */
export const PrimaryRequiredGuard = ({ children }: PrimaryRequiredGuardProps) => {
    const { isPrimary, loading } = useUserSession()

    if (loading) {
        return null
    }

    if (!isPrimary) {
        return <AccessDeniedWidget />
    }

    return <>{children}</>
}

export default PrimaryRequiredGuard

