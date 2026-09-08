import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { StopIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import TipsWidget from '@widgets/common/Tips.widget'

const AccessDeniedWidget = () => {
    const { logout } = useUserSession()

    return (
        <Wrapper>
            <TipsWidget
                float={true}
                message="当前会话为次要身份直接登录(非主要身份主动切换)，操作可能受限，如需操作或查看更多敏感信息，请退出登陆后使用主要身份登录后再试一次。"
                style={{ width: 'min(1440px,85%)', marginTop: '32px' }}
            />
            <StopIcon bg="gray" />
            <Title>操作受限</Title>
            <Description>当前会话为次要会话或受限会话，请使用密码登录或使用主要游戏身份访问鉴权链接</Description>
            <StyledButton variant="ghost">退出登录</StyledButton>
            <StyledButton variant="ghost" onClick={logout}>
                退出登录
            </StyledButton>
        </Wrapper>
    )
}

export default AccessDeniedWidget

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    flex: 1;
    width: 100%;
    height: 100%;
    user-select: none;
`

const Title = styled.h2`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin-top: 32px;
`

const Description = styled.p`
    font-size: var(--font-size-medium);
    font-weight: var(--font-weight-regular);
    color: var(--color-font-regular);
    margin-top: 0px;
    margin-bottom: 32px;
`

const StyledButton = styled(Button)`
    margin-top: 16px;
    padding: 8px 14px;
    font-size: var(--font-size-regular);
`
