import styled from '@emotion/styled'
import { Container } from '@ui/Container.ui'
import { getCurrentSession } from '@utils/api/authAPI'
import Footer from '@widgets/common/Footer.widget'
import Header from '@widgets/common/Header.widget'
import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, useEffect, useState } from 'react'
import { Navigate, useLocation, useOutlet } from 'react-router'

const MainLayout = () => {
    const location = useLocation()
    const outlet = useOutlet()
    const [authStage, setAuthStage] = useState<'checking' | 'authenticated' | 'unauthenticated'>('checking')

    useEffect(() => {
        let mounted = true
        const checkAuth = async () => {
            try {
                const res = await getCurrentSession()
                if (!mounted) return
                setAuthStage(res.success ? 'authenticated' : 'unauthenticated')
            } catch (error) {
                if (!mounted) return
                setAuthStage('unauthenticated')
                console.error('Auth check failed:', error)
            }
        }
        checkAuth()
        return () => {
            mounted = false
        }
    }, [location.pathname]) // Re-check on routing

    // Handle authenticated users visiting auth pages
    if (authStage === 'authenticated' && (location.pathname === '/login' || location.pathname === '/register')) {
        return <Navigate to="/dashboard" replace />
    }

    return (
        <MainLayoutWrapper>
            <Header />
            <LayoutContainer>
                <AnimatePresence mode="wait">
                    <AnimatedOutlet
                        key={location.pathname}
                        initial={{ opacity: 0, y: 15, scale: 0.98, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -15, scale: 0.98, filter: 'blur(4px)' }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} // smooth deceleration
                    >
                        <Suspense fallback={null}>{outlet}</Suspense>
                    </AnimatedOutlet>
                </AnimatePresence>
            </LayoutContainer>
            <FooterWrapper>
                <Footer />
            </FooterWrapper>
        </MainLayoutWrapper>
    )
}

export default MainLayout

const MainLayoutWrapper = styled.main`
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
`

const FooterWrapper = styled.div`
    margin-top: auto;
`

const LayoutContainer = styled(Container)`
    flex: 1;
    display: flex;
    flex-direction: column;

    & > * {
        width: 100%;
    }
`

const AnimatedOutlet = styled(motion.div)`
    flex: 1;
    display: flex;
    flex-direction: column;
    width: 100%;
`
