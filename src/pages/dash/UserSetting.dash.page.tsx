import UserSettingFeature from '@features/dash/usersetting/UserSetting.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const UserSettingPage = () => {
    useDocumentTitle('账户设置 - 控制台')
    return <UserSettingFeature />
}

export default UserSettingPage
