import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import { LinkButton } from '@ui/Button.ui'

const NotfoundPage = () => {
    useDocumentTitle('404 Not Found')
    return (
        <Wrapper>
            <PageTitle>404 Not Found</PageTitle>
            <PageDescription>抱歉，您访问的页面不存在。</PageDescription>
            <PageBtnGroup>
                <LinkButton variant="secondary" to="/">
                    返回首页
                </LinkButton>
            </PageBtnGroup>
        </Wrapper>
    )
}

export default NotfoundPage

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    flex: 1;
    align-items: center;
    justify-content: center;
    user-select: none;
`

const PageTitle = styled.h1`
    font-size: var(--font-size-2xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
`

const PageDescription = styled.p`
    margin-top: 8px;
    font-size: var(--font-size-large);
    color: var(--color-font-secondary);
`

const PageBtnGroup = styled.div`
    margin-top: 24px;
    display: flex;
    gap: 16px;
`
