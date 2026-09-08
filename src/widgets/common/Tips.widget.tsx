import styled from '@emotion/styled'
import type React from 'react'

interface TipsWidgetProps {
    message: string
    float: boolean
    style?: React.CSSProperties
}

const TipsWidget = (props: TipsWidgetProps) => {
    if (props.float) {
        return (
            <FloatingWrapper style={props.style}>
                <Container>
                    <span>TIPS</span>
                    <p>{props.message}</p>
                </Container>
            </FloatingWrapper>
        )
    }

    return (
        <Wrapper style={props.style}>
            <Container>
                <span>TIPS</span>
                <p>{props.message}</p>
            </Container>
        </Wrapper>
    )
}

export default TipsWidget

const FloatingWrapper = styled.div`
    position: fixed;
    top: 72px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 90;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
`

const Wrapper = styled.div`
    box-sizing: border-box;
    width: 100%;
`

const Container = styled.div`
    box-sizing: border-box;
    width: 100%;
    min-height: 20px;

    display: flex;
    flex-direction: row;
    justify-content: left;
    align-items: center;

    padding: 16px;

    box-shadow: 0 4px 8px var(--color-shadow);
    background-color: var(--color-tips-bg);
    border-radius: 8px;

    span {
        font-size: var(--font-size-medium);
        font-weight: var(--font-weight-bold);
        background: var(--color-gradient-primary);

        background-clip: text;
        -webkit-text-fill-color: transparent;
        color: transparent;
        margin-right: 16px;
    }

    p {
        margin: 0;
        color: var(--color-font-secondary);
    }
`
