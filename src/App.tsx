import { appRoute } from '@routes/index.route'
import { ToastProvider } from '@ui/Toast.ui'
import { RouterProvider } from 'react-router'

const App = () => {
    return (
        <ToastProvider>
            <RouterProvider router={appRoute} />
        </ToastProvider>
    )
}

export default App
