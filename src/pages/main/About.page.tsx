import styled from '@emotion/styled'
import { useDocumentTitle } from '@hooks/useDocumentTitle'
import { motion } from 'framer-motion'
import { MdDeviceHub, MdRocketLaunch, MdSecurity } from 'react-icons/md'

const AboutPage = () => {
    useDocumentTitle('关于我们')
    return (
        <AboutWrapper>
            <HeaderSection>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                >
                    <Badge>关于我们</Badge>
                    <Title>
                        连接您的 <span>MIAOMC 身份</span>
                    </Title>
                    <Subtitle>专为现代 Web 打造的统一通行证系统</Subtitle>
                </motion.div>
            </HeaderSection>

            <FeatureGrid>
                <FeatureCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
                >
                    <IconWrapper className="blue">
                        <MdRocketLaunch />
                    </IconWrapper>
                    <h3>一次登录，处处通行</h3>
                    <p>
                        使用单一账号即可轻松极速访问 MIAOMC 生态内的各种服务，包括主站、游戏控制台等，彻底告别重复登录。
                    </p>
                </FeatureCard>

                <FeatureCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
                >
                    <IconWrapper className="green">
                        <MdSecurity />
                    </IconWrapper>
                    <h3>安全可靠的数据保护</h3>
                    <p>
                        采用高标准加密验证与无痛的二次鉴权机制（2FA），确保您的账号安全和隐私在任何环境下都不可被滥用。
                    </p>
                </FeatureCard>

                <FeatureCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
                >
                    <IconWrapper className="purple">
                        <MdDeviceHub />
                    </IconWrapper>
                    <h3>无缝流畅的现代体验</h3>
                    <p>控制台遵循极简且高效的设计语言，无论在桌面端还是移动平台均自适应展现，给您原生级流畅体验。</p>
                </FeatureCard>
            </FeatureGrid>
        </AboutWrapper>
    )
}

export default AboutPage

const AboutWrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 64px 24px 120px;
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    user-select: none;
`

const HeaderSection = styled.div`
    text-align: center;
    margin-bottom: 80px;
    margin-top: 40px;
`

const Badge = styled.div`
    display: inline-block;
    padding: 6px 16px;
    border-radius: 20px;
    background-color: var(--color-label-bg);
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
    margin-bottom: 24px;
    letter-spacing: 0.1em;
`

const Title = styled.h1`
    font-size: 3rem;
    color: var(--color-font-black);
    font-weight: 800;
    margin-bottom: 20px;
    line-height: 1.2;
    letter-spacing: -0.02em;

    span {
        background: var(--color-gradient-primary);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }
`

const Subtitle = styled.p`
    font-size: var(--font-size-large);
    color: var(--color-font-secondary);
    margin: 0;
    max-width: 600px;
    line-height: 1.6;
`

const FeatureGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 32px;
    width: 100%;
`

const FeatureCard = styled(motion.div)`
    background-color: var(--color-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 24px;
    padding: 40px 32px;
    box-shadow: 0 4px 20px var(--color-shadow);
    transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    display: flex;
    flex-direction: column;

    &:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 32px var(--color-shadow);
        border-color: transparent;
    }

    h3 {
        font-size: var(--font-size-large);
        color: var(--color-font-black);
        font-weight: var(--font-weight-bold);
        margin: 0 0 16px 0;
    }

    p {
        font-size: var(--font-size-regular);
        color: var(--color-font-secondary);
        line-height: 1.7;
        margin: 0;
        flex: 1;
    }
`

const IconWrapper = styled.div`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 16px;
    font-size: 28px;
    margin-bottom: 32px;

    &.blue {
        background-color: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
    }

    &.green {
        background-color: rgba(16, 185, 129, 0.1);
        color: #10b981;
    }

    &.purple {
        background-color: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
    }
`
