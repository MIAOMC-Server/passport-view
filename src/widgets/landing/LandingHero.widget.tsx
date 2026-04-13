import styled from '@emotion/styled'
import { LinkButton } from '@ui/Button.ui'
import { motion } from 'framer-motion'

const LandingHero = () => {
    return (
        <LandingHeroWrapper>
            <BackgroundGlow
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="glow left" />
                <div className="glow right" />
            </BackgroundGlow>
            <LandingHeroContent
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
                <LandingHeroSubtitle>一个账号即可访问</LandingHeroSubtitle>
                <LandingHeroTitle>所有 MIAOMC 服务</LandingHeroTitle>
                <LandingHeroDescription>
                    安全、可信的 MIAOMC 统一鉴权服务。
                    <br />
                    使用统一控制台来畅游生态，构建并管理您的身份。
                </LandingHeroDescription>
                <ButtonGroup>
                    <LinkButton variant="gradient" to="/login">
                        开始使用
                    </LinkButton>
                    <LinkButton variant="secondary" to="/about">
                        发现更多
                    </LinkButton>
                </ButtonGroup>
            </LandingHeroContent>
        </LandingHeroWrapper>
    )
}

export default LandingHero

const LandingHeroWrapper = styled.section`
    position: relative;
    user-select: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    flex: 1;
`

const BackgroundGlow = styled(motion.div)`
    position: absolute;
    top: 0;
    left: 50%;
    width: 100vw;
    height: 100%;
    transform: translateX(-50%);
    z-index: -1;
    pointer-events: none;

    .glow {
        position: absolute;
        width: 50vw;
        height: 50vw;
        max-width: 600px;
        max-height: 600px;
        border-radius: 50%;
        filter: blur(100px);
        opacity: 0.15;
    }

    .left {
        top: 10%;
        left: 10%;
        background: var(--color-primary-500);
    }

    .right {
        bottom: 10%;
        right: 10%;
        background: #8b5cf6;
    }
`

const LandingHeroContent = styled(motion.div)`
    align-items: center;
    text-align: center;
    width: 100%;
    max-width: 800px;
    z-index: 1;
    padding: 0 24px;
`

const LandingHeroSubtitle = styled.p`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0 0 8px 0;
`

const LandingHeroTitle = styled.h1`
    font-size: var(--font-size-2xlarge);
    font-weight: 800;
    margin-top: 0;
    margin-bottom: 24px;
    color: var(--color-font-black);
    line-height: 1.2;
    letter-spacing: -0.02em;

    background: var(--color-gradient-primary);
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;

    @media (min-width: 768px) {
        font-size: 3.5rem;
    }
`

const LandingHeroDescription = styled.p`
    margin-top: 0;
    font-size: var(--font-size-xmedium);
    color: var(--color-font-secondary);
    line-height: 1.6;
    max-width: 600px;
    margin: 0 auto;
`

const ButtonGroup = styled.div`
    margin-top: 40px;
    display: flex;
    gap: 20px;
    justify-content: center;
    flex-wrap: wrap;

    a {
        min-width: 140px;
        justify-content: center;
    }
`
