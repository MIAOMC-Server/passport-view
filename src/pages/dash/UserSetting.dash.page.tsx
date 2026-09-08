import UserSettingFeature from '@features/dash/usersetting/UserSetting.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import PrimaryRequiredGuard from '@routes/guards/PrimaryRequiredGuard'

const UserSettingPage = () => {
    useDocumentTitle('账户设置 - 控制台')
    return (
        <PrimaryRequiredGuard>
            <UserSettingFeature />
        </PrimaryRequiredGuard>
    )
}

export default UserSettingPage
