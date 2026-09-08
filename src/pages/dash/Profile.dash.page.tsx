import ProfileFeature from '@features/dash/profile/Profile.dash.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import PrimaryRequiredGuard from '@routes/guards/PrimaryRequiredGuard'

const ProfilePage = () => {
    useDocumentTitle('身份管理 - 控制台')
    return (
        <PrimaryRequiredGuard>
            <ProfileFeature />
        </PrimaryRequiredGuard>
    )
}

export default ProfilePage
