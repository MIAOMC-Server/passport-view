import { authCheckRequest } from '@apis/auth.api'
import { UserSessionProvider } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { DashContainer } from '@ui/Container.ui'
import Footer from '@widgets/common/Footer.widget'
import DashHeader from '@widgets/dash/common/Header.dash.widget'
import { Suspense, useEffect, useState } from 'react'
import { Navigate, useLocation, useOutlet } from 'react-router'

type AuthStage = 'checking' | 'authenticated' | 'unauthenticated'

const DashLayout = () => {
    const [authStage, setAuthStage] = useState<AuthStage>('checking')
    const location = useLocation()
    const outlet = useOutlet()

    useEffect(() => {
        let mounted = true

        const checkAuth = async () => {
            try {
                const res = await authCheckRequest()
                if (!mounted) return
                setAuthStage(res.success ? 'authenticated' : 'unauthenticated')
            } catch (error) {
                console.error('Auth check failed:', error)
                if (!mounted) return
                setAuthStage('unauthenticated')
            }
        }

        checkAuth()
        return () => {
            mounted = false
        }
    }, [])

    if (authStage === 'checking') {
        return null
    }

    if (authStage === 'unauthenticated') {
        return <Navigate to="/login" replace />
    }

    return (
        <UserSessionProvider>
            <MainLayoutWrapper>
                <DashHeader />
                <LayoutContainer>
                    <OutletWrapper key={location.pathname}>
                        <Suspense fallback={null}>{outlet}</Suspense>
                    </OutletWrapper>
                </LayoutContainer>
                <FooterWrapper>
                    <Footer />
                </FooterWrapper>
            </MainLayoutWrapper>
        </UserSessionProvider>
    )
}

export default DashLayout

const MainLayoutWrapper = styled.main`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    background-color: var(--dash-bg);
`

const FooterWrapper = styled.div`
    margin-top: auto;
`

const LayoutContainer = styled(DashContainer)`
    flex: 1;
    display: flex;
    flex-direction: column;

    & > * {
        width: 100%;
    }
`

const OutletWrapper = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`
