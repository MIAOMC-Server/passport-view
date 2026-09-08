import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { StopIcon } from '@ui/BigIcons.ui'
import { Button } from '@ui/Button.ui'
import TipsWidget from '@widgets/common/Tips.widget'
import ElevateModal from '@widgets/dash/common/ElevateModal.widget'
import { useState } from 'react'

const AccessDeniedWidget = () => {
    const { logout } = useUserSession()
    const [elevateOpen, setElevateOpen] = useState(false)

    return (
        <Wrapper>
            <TipsContainer>
                <TipsWidget
                    float={false}
                    message="当前会话为次要身份直接登录(非主要身份主动切换)，操作可能受限，如需操作或查看更多敏感信息，请进行提权登录或使用主要身份登录。"
                    style={{ width: '100%' }}
                />
            </TipsContainer>
            <ContentCenter>
                <StopIcon bg="gray" />
                <Title>操作受限</Title>
                <Description>当前会话为次要会话或受限会话，请使用密码登录或使用主要游戏身份访问鉴权链接</Description>
                <ButtonGroup>
                    <Button variant="primary" onClick={() => setElevateOpen(true)}>
                        提权登录
                    </Button>
                    <Button variant="ghost" onClick={logout}>
                        退出登录
                    </Button>
                </ButtonGroup>
            </ContentCenter>
            <ElevateModal open={elevateOpen} onClose={() => setElevateOpen(false)} />
        </Wrapper>
    )
}

export default AccessDeniedWidget

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1;
    width: 100%;
    min-height: 100%;
    user-select: none;
`

const TipsContainer = styled.div`
    width: 100%;
    margin-bottom: 24px;
`

const ContentCenter = styled.div`
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding-bottom: 48px;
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
    margin-bottom: 24px;
`

const ButtonGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 8px;

    button {
        padding: 9px 24px;
        font-size: var(--font-size-regular);
        border-radius: 8px;
    }
`
