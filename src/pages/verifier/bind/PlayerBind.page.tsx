import PlayerBindFeature from '@features/main/bind/PlayerBind.feature'
import { useDocumentTitle } from '@hooks/useDocumentTitle'

const PlayerBindPage = () => {
    useDocumentTitle('绑定身份')
    return <PlayerBindFeature />
}

export default PlayerBindPage
