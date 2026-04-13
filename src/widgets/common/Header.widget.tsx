import styled from '@emotion/styled'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'

const Header = () => {
    const navigate = useNavigate()
    const [isScrolled, setIsScrolled] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true)
            } else {
                setIsScrolled(false)
            }
        }

        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return (
        <HeaderWrapper className={isScrolled ? 'scrolled' : ''}>
            <HeaderContainer
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <HeaderLogo onClick={() => navigate('/')} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.95 }}>
                    <span className="logo">MIAOMC</span> Passport Service
                </HeaderLogo>
                <HeaderItemContainer>
                    <ItemWrapper
                        initial="hidden"
                        animate="visible"
                        variants={{
                            visible: {
                                transition: {
                                    staggerChildren: 0.1,
                                    delayChildren: 0.2
                                }
                            }
                        }}
                    >
                        <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } }}>
                            <HeaderItems to="./">主页</HeaderItems>
                        </motion.div>
                        <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } }}>
                            <HeaderItems to="./about">关于</HeaderItems>
                        </motion.div>
                        <motion.div variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } }}>
                            <HeaderItems to="./login">控制台</HeaderItems>
                        </motion.div>
                    </ItemWrapper>
                </HeaderItemContainer>
            </HeaderContainer>
        </HeaderWrapper>
    )
}

export default Header

const HeaderWrapper = styled.div`
    user-select: none;
    height: 64px;
    width: 100%;
    background-color: var(--color-header-bg);
    display: flex;
    align-items: center;
    box-shadow: 0 4px 8px var(--color-shadow);
    justify-content: center;
    position: sticky;
    top: 0;
    z-index: 1000;
    transition: all 0.3s ease;

    &.scrolled {
        background-color: rgba(255, 255, 255, 0.7);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
`

// To prevent content from jumping when header is fixed, you might want a placeholder or add padding to layout.
// In this case, just adding fixed to HeaderWrapper.
const HeaderContainer = styled(motion.div)`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1200px;
    margin: 0 18px;
`

const HeaderLogo = styled(motion.div)`
    font-size: var(--font-size-regular);
    color: var(--color-font-secondary);

    .logo {
        font-size: var(--font-size-xmedium);
        color: var(--color-font-black);
        font-weight: var(--font-weight-bold);
        margin-right: 6px;
    }
`

const ItemWrapper = styled(motion.div)`
    display: flex;
    gap: 24px;
`

const HeaderItems = styled(NavLink)`
    text-decoration: none;
    font-size: var(--font-size-regular);
    font-weight: var(--font-weight-regular);
    color: var(--color-font-regular);
    transition: all 0.6s ease;

    :hover {
        cursor: pointer;
        color: var(--color-font-emphasis);
    }

    &.active {
        color: var(--color-font-emphasis);
    }
`

const HeaderItemContainer = styled.div`
    font-size: var(--font-size-regular);

    margin-left: auto;
`
