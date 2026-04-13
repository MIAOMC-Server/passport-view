import RegisterToBindFeature from '@features/main/bind/register/RegisterToBind.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const RegisterToBindPage = () => {
    useDocumentTitle('注册并绑定 - 绑定身份')
    return <RegisterToBindFeature />
}

export default RegisterToBindPage
