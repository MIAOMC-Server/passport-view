import { useUserSession } from '@context/UserSession.context'
import styled from '@emotion/styled'
import { useScrollThreshold } from '@hooks/useScrollThreshold'
import { profileTextMap } from '@maps/profile.text.map'
import { useEffect, useRef, useState } from 'react'
import { FaGear, FaUser } from 'react-icons/fa6'
import { HiShieldCheck } from 'react-icons/hi2'
import { MdDashboard } from 'react-icons/md'
import { RiAppsFill, RiDashboardHorizontalFill } from 'react-icons/ri'
import { NavLink, useNavigate } from 'react-router'
import ElevateModal from './ElevateModal.widget'

const DashHeader = () => {
    const [open, setOpen] = useState(false)
    const [elevateOpen, setElevateOpen] = useState(false)
    const { activeAvatar, activeDisplayName, activeRole, isPrimary, logout } = useUserSession()
    const isScrolled = useScrollThreshold(10)
    const wrapperRef = useRef<HTMLDivElement>(null)
    const navigate = useNavigate()

    const handleLogout = async () => {
        setOpen(false)
        await logout()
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

    return (
        <HeaderWrapper className={isScrolled ? 'scrolled' : ''}>
            <HeaderContainer>
                <DashLeft>
                    <HeaderLogo onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
                        <img src="https://i1.mcobj.com/imgb/u1/20250807_68939c68977b5.png" alt="Passport Logo" />
                        <span className="logo">Passport 控制台</span>
                    </HeaderLogo>
                    <DashItemWrapper>
                        <div>
                            <DashItem to="./overview">
                                <RiDashboardHorizontalFill />
                                <span data-text="概览">概览</span>
                            </DashItem>
                        </div>
                        <div>
                            <DashItem to="./profile">
                                <FaUser />
                                <span data-text="身份管理">身份管理</span>
                            </DashItem>
                        </div>
                        <div>
                            <DashItem to="./open-platform">
                                <RiAppsFill />
                                <span data-text="开放能力">开放能力</span>
                            </DashItem>
                        </div>
                    </DashItemWrapper>
                </DashLeft>

                <DashRight>
                    <ItemWrapper>
                        <AvatarWrapper ref={wrapperRef}>
                            <DashRightItem onClick={() => setOpen((prev) => !prev)} style={{ cursor: 'pointer' }}>
                                <img src={activeAvatar} alt={activeDisplayName} />
                                <span className="user-name">{activeDisplayName}</span>
                                {!isPrimary && <ModeBadge variant="restricted">受限模式</ModeBadge>}
                            </DashRightItem>

                            <DropdownMenu className={open ? 'show' : ''}>
                                <MenuUser>
                                    <img src={activeAvatar} alt={activeDisplayName} />
                                    <div>
                                        <div className="name">{activeDisplayName}</div>
                                        <div className="labels">
                                            <Label>{profileTextMap.role[activeRole]}</Label>
                                            {!isPrimary && (
                                                <ModeBadge
                                                    variant="restricted"
                                                    onClick={() => {
                                                        setOpen(false)
                                                        setElevateOpen(true)
                                                    }}
                                                    style={{ cursor: 'pointer' }}
                                                    title="点击进行提权登录"
                                                >
                                                    受限模式
                                                </ModeBadge>
                                            )}
                                        </div>
                                    </div>
                                </MenuUser>
                                <MenuDivider />
                                {!isPrimary && (
                                    <>
                                        <MenuItem
                                            className="elevate"
                                            onClick={() => {
                                                setOpen(false)
                                                setElevateOpen(true)
                                            }}
                                        >
                                            <HiShieldCheck /> 提权登录
                                        </MenuItem>
                                        <MenuDivider />
                                    </>
                                )}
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
                                    <FaUser /> 身份管理
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        setOpen(false)
                                        navigate('/dashboard/open-platform')
                                    }}
                                >
                                    <RiAppsFill /> 开放能力
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        setOpen(false)
                                        navigate('/dashboard/usrSettings')
                                    }}
                                >
                                    <FaGear /> 账号设置
                                </MenuItem>

                                <MenuDivider />
                                <MenuItem className="danger" onClick={handleLogout}>
                                    退出登录
                                </MenuItem>
                            </DropdownMenu>
                        </AvatarWrapper>
                    </ItemWrapper>
                </DashRight>
            </HeaderContainer>
            <ElevateModal open={elevateOpen} onClose={() => setElevateOpen(false)} />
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
    width: 220px;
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
        width: 38px;
        height: 38px;
        border-radius: 16%;
        flex-shrink: 0;
    }

    .name {
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-black);
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .labels {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 4px;
        flex-wrap: wrap;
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
        width: 18px;
        height: 18px;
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

    &.elevate {
        color: var(--color-primary-700);
        font-weight: 500;
        background-color: var(--color-primary-light);

        svg {
            opacity: 1;
            color: var(--color-primary-500);
        }

        &:hover {
            background-color: var(--color-primary-selected);
            color: var(--color-primary-700);
        }
    }
`

const Label = styled.span`
    display: flex;
    font-size: var(--font-size-xsmall);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 2px 8px;
    border-radius: 6px;
    width: fit-content;

    &.primary {
        color: var(--color-font-emphasis);
    }
`

const ModeBadge = styled.span<{ variant: 'full' | 'restricted' }>`
    display: inline-flex;
    align-items: center;
    font-size: var(--font-size-2xsmall);
    font-weight: var(--font-weight-bold);
    padding: 2px 7px;
    border-radius: 6px;
    line-height: 1.3;
    user-select: none;
    white-space: nowrap;

    ${({ variant }) =>
        variant === 'full'
            ? `
        background-color: rgba(34, 197, 94, 0.12);
        color: #16a34a;
        border: 1px solid rgba(34, 197, 94, 0.3);
    `
            : `
        background-color: rgba(245, 158, 11, 0.12);
        color: #d97706;
        border: 1px solid rgba(245, 158, 11, 0.3);
    `}
`

const DashRightItem = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    font-weight: var(--font-weight-regular);
    transition: all 0.2s ease;

    img {
        width: 32px;
        height: 32px;
        border-radius: 16%;
    }

    .user-name {
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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

const DashItemWrapper = styled.div`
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

const HeaderContainer = styled.div`
    display: flex;
    align-items: center;
    flex: 1;
    max-width: 1600px;
    margin: 0 18px;
`

const HeaderLogo = styled.div`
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
