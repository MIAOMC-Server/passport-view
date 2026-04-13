import VerifierFeatures from '@features/main/verifier/Verifier.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const VerifierPage = () => {
    useDocumentTitle('Verifier')
    return <VerifierFeatures />
}

export default VerifierPage
