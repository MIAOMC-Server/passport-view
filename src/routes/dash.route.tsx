import DashLayout from '@layouts/Dash.layouts'
import OpenPlatformPage from '@pages/dash/OpenPlatform.dash.page'
import OverviewPage from '@pages/dash/Overview.dash.page'
import ProfilePage from '@pages/dash/Profile.dash.page'
import UserSettingPage from '@pages/dash/UserSetting.dash.page'
import NotfoundPage from '@pages/main/Notfound.page'
import PrimaryRequiredGuard from '@routes/guards/PrimaryRequiredGuard'
import { Navigate } from 'react-router'

export const UserDashRoutes = [
    {
        path: '/dashboard',
        Component: DashLayout,
        children: [
            { index: true, element: <Navigate to="overview" replace /> },
            { path: 'overview', Component: OverviewPage },
            { path: 'profile', Component: ProfilePage },
            { path: 'open-platform', Component: OpenPlatformPage },
            { path: 'usrSettings', Component: UserSettingPage },
            {
                path: 'profile',
                element: (
                    <PrimaryRequiredGuard>
                        <ProfilePage />
                    </PrimaryRequiredGuard>
                )
            },
            {
                path: 'open-platform',
                element: (
                    <PrimaryRequiredGuard>
                        <OpenPlatformPage />
                    </PrimaryRequiredGuard>
                )
            },
            {
                path: 'usrSettings',
                element: (
                    <PrimaryRequiredGuard>
                        <UserSettingPage />
                    </PrimaryRequiredGuard>
                )
            },
            { path: '*', Component: NotfoundPage }
        ]
    }
]
