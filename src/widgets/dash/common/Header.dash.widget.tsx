import styled from '@emotion/styled'
import { profileTextMap } from '@maps/profile.text.map'
import { getCurrentSession, logout } from '@utils/api/authAPI'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { FaGear, FaUser } from 'react-icons/fa6'
import { MdDashboard } from 'react-icons/md'
import { RiDashboardHorizontalFill } from 'react-icons/ri'
import { NavLink, useNavigate } from 'react-router'

type ProfileRole = 'member' | 'moderator' | 'admin' | 'super_admin'

const fallbackAvatar = 'https://i1.mcobj.com/imgb/u1/20260410_69d8d4594c442.png'

const normalizeRole = (role: string | undefined): ProfileRole => {
    if (!role) return 'member'
    const lower = role.toLowerCase()
    if (lower === 'member' || lower === 'moderator' || lower === 'admin' || lower === 'super_admin') {
        return lower
    }
    return 'member'
}

const DashHeader = () => {
    const [open, setOpen] = useState(false)
    const [userName, setUserName] = useState('未登录')
    const [userAvatar, setUserAvatar] = useState(fallbackAvatar)
    const [userRole, setUserRole] = useState<ProfileRole>('member')
    const [isScrolled, setIsScrolled] = useState(false)
    const wrapperRef = useRef<HTMLDivElement>(null)
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            const res = await logout()
            if (!res.success) {
                console.error('Logout failed:', res.message)
            }
        } catch (error) {
            console.error('Logout error:', error)
        } finally {
            setOpen(false)
            navigate('/login', { replace: true })
        }
    }

    useEffect(() => {
        function handleOutsideClick(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleOutsideClick)
        return () => document.removeEventListener('mousedown', handleOutsideClick)
    }, [])

    useEffect(() => {
        let mounted = true

        const fetchCurrentUser = async (forceUpdate = false) => {
            try {
                const res = await getCurrentSession({ force: forceUpdate })
                if (!mounted || !res.success || !res.data) return

                const authData = res.data
                const sessionProfile = authData.session?.profile
                const primaryProfile = authData.primary_profile
                const usePrimaryProfile = authData.session?.is_primary === true

                const displayProfile = usePrimaryProfile ? primaryProfile : sessionProfile

                setUserName(displayProfile?.player_name || authData.display_name || authData.username)
                setUserRole(normalizeRole(displayProfile?.role || authData.global_role))

                const avatar = usePrimaryProfile
                    ? (primaryProfile?.avatar ?? sessionProfile?.avatar)
                    : sessionProfile?.avatar

                setUserAvatar(avatar || fallbackAvatar)
            } catch (error) {
                console.error('Fetch header user info error:', error)
            }
        }

        fetchCurrentUser()

        // 监听自定义事件，如果别的模块（例如身份管理）修改了 primary，我们重新获取刷新一次顶栏并跳过缓存
        const handleSessionUpdate = () => {
            fetchCurrentUser(true)
        }
        window.addEventListener('primary-profile-changed', handleSessionUpdate)

        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true)
            } else {
                setIsScrolled(false)
            }
        }
        window.addEventListener('scroll', handleScroll)

        return () => {
            mounted = false
            window.removeEventListener('primary-profile-changed', handleSessionUpdate)
            window.removeEventListener('scroll', handleScroll)
        }
    }, [])

    return (
        <HeaderWrapper className={isScrolled ? 'scrolled' : ''}>
            <HeaderContainer
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <DashLeft>
                    <HeaderLogo
                        onClick={() => navigate('/dashboard')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.95 }}
                        style={{ cursor: 'pointer' }}
                    >
                        <img src="https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png" alt="Passport Logo" />
                        <span className="logo">Passport 控制台</span>
                    </HeaderLogo>
                    <DashItemWrapper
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
                        <motion.div variants={{ hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 } }}>
                            <DashItem to="./overview">
                                <RiDashboardHorizontalFill />
                                <span data-text="概览">概览</span>
                            </DashItem>
                        </motion.div>
                        <motion.div variants={{ hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 } }}>
                            <DashItem to="./profile">
                                <FaUser />
                                <span data-text="身份管理">身份管理</span>
                            </DashItem>
                        </motion.div>
                    </DashItemWrapper>
                </DashLeft>

                <DashRight>
                    <ItemWrapper>
                        {/* <DashRightItem>
                            <TiSpanner /> 管理员面板
                        </DashRightItem> */}

                        <AvatarWrapper ref={wrapperRef}>
                            <DashRightItem onClick={() => setOpen((prev) => !prev)} style={{ cursor: 'pointer' }}>
                                <img src={userAvatar} />
                                {userName}
                            </DashRightItem>

                            <DropdownMenu className={open ? 'show' : ''}>
                                <MenuUser>
                                    <img src={userAvatar} />
                                    <div>
                                        <div className="name">{userName}</div>
                                        <div className="label">
                                            <Label>{profileTextMap.role[userRole]}</Label>
                                        </div>
                                    </div>
                                </MenuUser>
                                <MenuDivider />
                                <MenuItem
                                    onClick={() => {
                                        setOpen(false)
                                        navigate('/dashboard/overview')
                                    }}
                                >
                                    <MdDashboard /> 控制台
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        setOpen(false)
                                        navigate('/dashboard/profile')
                                    }}
                                >
                                    <FaUser /> 个人资料
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        setOpen(false)
                                        navigate('/dashboard/usrSettings')
                                    }}
                                >
                                    <FaGear /> 账号设置
                                </MenuItem>
                                {/* <MenuItem
                                    onClick={() => {
                                        setOpen(false)
                                        navigate('/admin/overview')
                                    }}
                                >
                                    <TiSpanner /> 管理员面板
                                </MenuItem> */}
                                <MenuDivider />
                                <MenuItem className="danger" onClick={handleLogout}>
                                    退出登录
                                </MenuItem>
                            </DropdownMenu>
                        </AvatarWrapper>
                    </ItemWrapper>
                </DashRight>
            </HeaderContainer>
        </HeaderWrapper>
    )
}

export default DashHeader

const AvatarWrapper = styled.div`
    position: relative;
`

const DropdownMenu = styled.div`
    position: absolute;
    top: calc(100% + 18px);
    right: 0;
    width: 200px;
    background-color: var(--color-header-bg);
    border: 1px solid var(--color-label-border);
    border-radius: 12px;
    padding: 6px;
    box-shadow: 0 8px 24px var(--color-shadow);
    z-index: 100;

    opacity: 0;
    transform: translateY(-6px) scale(1);
    transform-origin: top right;
    pointer-events: none;
    transition:
        opacity 0.15s ease,
        transform 0.15s ease;

    &.show {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
    }
`

const MenuUser = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px 12px;

    img {
        width: 36px;
        height: 36px;
        border-radius: 16%;
        flex-shrink: 0;
    }

    .name {
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-black);
    }

    .label {
        font-size: var(--font-size-small);
        color: var(--color-label);
        margin-top: 2px;
    }
`

const MenuDivider = styled.div`
    height: 1px;
    background-color: var(--color-label-border);
    margin: 4px 0;
`

const MenuItem = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    cursor: pointer;
    transition: background-color 0.15s ease;

    svg {
        width: 16px;
        height: 16px;
        opacity: 0.6;
    }

    &:hover {
        background-color: var(--color-label-bg);
        color: var(--color-font-emphasis);
    }

    &.danger {
        color: #e05252;
        &:hover {
            background-color: rgba(224, 82, 82, 0.08);
        }
    }
`

const Label = styled.span`
    display: flex;
    font-size: var(--font-size-xsmall);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 4px 12px;
    border-radius: 8px;
    width: fit-content;

    &.primary {
        color: var(--color-font-emphasis);
    }
`

const DashRightItem = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    font-weight: var(--font-weight-regular);
    transition: all 0.2s ease;

    img {
        width: 32px;
        height: 32px;
        border-radius: 16%;
    }

    svg {
        width: 24px;
        height: 24px;
    }
`

const DashItem = styled(NavLink)`
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--font-size-regular);
    text-decoration: none;
    color: var(--color-font-secondary);
    font-weight: var(--font-weight-regular);
    transition: all 0.5s ease;

    svg {
        width: 20px;
        height: 20px;
        margin-right: 6px;
    }

    span {
        position: relative;

        &::after {
            content: attr(data-text);
            position: absolute;
            left: 0;
            top: 0;
            background: var(--color-gradient-primary);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            opacity: 0;
            transition: opacity 0.3s ease;
            white-space: nowrap;
        }
    }

    &.active {
        color: var(--color-primary-500);
        span::after {
            opacity: 1;
        }
    }
`

const DashItemWrapper = styled(motion.div)`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 28px;
`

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

// Just in case styles or padding need adjusted because it's fixed now

const HeaderContainer = styled(motion.div)`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1600px;
    margin: 0 18px;
`

const HeaderLogo = styled(motion.div)`
    display: flex;
    align-items: center;
    color: var(--color-font-secondary);
    margin-right: 28px;

    .logo {
        font-size: var(--font-size-xmedium);
        color: var(--color-font-black);
        font-weight: var(--font-weight-bold);
        margin-right: 6px;
    }

    img {
        width: 38px;
        height: 38px;
        margin-right: 6px;
    }
`

const ItemWrapper = styled.div`
    display: flex;
    gap: 48px;
    align-items: center;

    a {
        text-decoration: none;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-regular);
        transition: all 0.2s;
        :hover {
            cursor: pointer;
            color: var(--color-font-emphasis);
        }
    }
`

const DashRight = styled.div`
    font-size: var(--font-size-regular);
    margin-left: auto;
`

const DashLeft = styled.div`
    display: flex;
    flex-direction: row;
`
