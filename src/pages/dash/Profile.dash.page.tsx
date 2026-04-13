import ProfileFeature from '@features/dash/profile/Profile.dash.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const ProfilePage = () => {
    useDocumentTitle('身份管理 - 控制台')
    return <ProfileFeature />
}

export default ProfilePage
