import LoginToBindFeature from '@features/main/bind/login/LoginToBind.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const LoginToBindPage = () => {
    useDocumentTitle('登陆并绑定 - 绑定身份')
    return <LoginToBindFeature />
}

export default LoginToBindPage
