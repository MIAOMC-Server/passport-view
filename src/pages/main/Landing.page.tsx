import { useDocumentTitle } from '@hooks/useDocumentTitle'
import LandingHero from '@widgets/landing/LandingHero.widget'

const LandingPage = () => {
    useDocumentTitle('首页')
    return <LandingHero />
}

export default LandingPage
