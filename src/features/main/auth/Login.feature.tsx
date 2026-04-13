import styled from '@emotion/styled'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import React, { useState } from 'react'
import { FaKey, FaUser } from 'react-icons/fa6'
import { Link, useNavigate } from 'react-router'

import { useUserLoginAPI } from './useUserLoginAPI'

const LoginFormFeature = () => {
    const [identifier, setIdentifier] = useState('')
    const [password, setPassword] = useState('')
    const { login, stage } = useUserLoginAPI()
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const success = await login(identifier, password)
        if (success) {
            navigate('/dashboard', { replace: true })
        }
    }

    return (
        <Wrapper>
            <Container>
                <Title>账户登录</Title>
                <LoginToContinue style={{ display: 'none' }}>若要继续访问，请先登录</LoginToContinue>
                <StyledForm onSubmit={handleSubmit}>
                    <InputGroup>
                        <StyledInput
                            placeholder={'请输入账号'}
                            id="identifier"
                            name="identifier"
                            icon={<FaUser />}
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                        ></StyledInput>
                        <StyledInput
                            placeholder={'请输入密码'}
                            id="password"
                            name="password"
                            type="password"
                            icon={<FaKey />}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        ></StyledInput>
                    </InputGroup>
                    <LoginButton variant="primary" type="submit" disabled={stage === 'loading'}>
                        {stage === 'loading' ? '登录中...' : '登录'}
                    </LoginButton>
                    <TipsGroup>
                        <Link to="mailto:support@miaomc.cn">获取帮助</Link>
                        <Link to="/register">注册账户</Link>
                        <Link to="/forget">忘记密码</Link>
                    </TipsGroup>
                </StyledForm>
            </Container>
        </Wrapper>
    )
}

export default LoginFormFeature

const LoginToContinue = styled.p`
    margin: 8px 0 0 0;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    span {
        font-weight: var(--font-weight-bold);
    }
`

const TipsGroup = styled.div`
    display: flex;
    width: min(100%, 230px);
    margin-top: 32px;
    justify-content: space-between;
    a {
        display: inline-block;
        text-decoration: none;
        color: var(--color-font-secondary);
        font-size: var(--font-size-small);
        gap: 16px;
    }
`

const LoginButton = styled(Button)`
    width: min(100%, 300px);
    font-size: var(--font-size-small);
    padding: 8px 32px;
    margin-top: 32px;
`

const InputGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
`

const StyledInput = styled(Input)`
    width: min(100%, 300px);
    margin: 0 auto;

    transition: all 0.2s;
`

const StyledForm = styled.form`
    width: 100%;
    max-width: 400px;
    padding: 24px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    flex: 1;
    justify-content: center;
    align-items: center;
`

const Container = styled.div`
    width: min(100%, 512px);
    padding: 24px;
    background-color: var(--color-card-bg);
    border-radius: 8px;
    box-shadow: 0 0px 12px var(--color-shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    user-select: none;
`

const Title = styled.h2`
    position: relative;
    margin-top: 18px;
    font-size: var(--font-size-large);
    font-weight: var(--font-weight-bold);
    color: var(--color-primary);
    display: inline-block;
    transition: all 0.2s ease;

    &:hover {
        transform: scale(1.03);
    }

    &::after {
        content: 'LOGIN';
        position: absolute;

        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);

        font-size: var(--font-size-2xlarge);
        font-weight: var(--font-weight-bold);

        background: var(--color-gradient-primary);
        background-clip: text;
        -webkit-text-fill-color: transparent;

        opacity: 0.1;
        pointer-events: none;
    }
`
