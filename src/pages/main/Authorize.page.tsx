import AuthorizeFeature from '@features/main/authorize/Authorize.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const AuthorizePage = () => {
    useDocumentTitle('授权登录')
    return <AuthorizeFeature />
}

export default AuthorizePage
