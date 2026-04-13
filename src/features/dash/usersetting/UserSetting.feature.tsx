import styled from '@emotion/styled'
import { useUserSettingAPI } from '@features/dash/usersetting/useUserSettingAPI'
import { Button } from '@ui/Button.ui'
import { Input } from '@ui/Input.ui'
import ModalWidget from '@widgets/common/Modal.widget'
import { useMemo, useState } from 'react'
import { BiSolidLogIn, BiSolidLogOut } from 'react-icons/bi'
import { FaKey, FaTrashCan, FaUser } from 'react-icons/fa6'
import { MdEmail } from 'react-icons/md'
import { useNavigate } from 'react-router'

type ModalType = 'email' | 'display_name' | 'password' | 'logout' | null

const formatDateTime = (value: string | null) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    })
}

const UserSettingFeature = () => {
    const navigate = useNavigate()
    const {
        loading,
        submitting,
        uid,
        email,
        displayName,
        lastLoginAt,
        error,
        copyUIDCoolingDown,
        copyUID,
        updateEmail,
        updateDisplayName,
        updatePassword,
        logoutAll
    } = useUserSettingAPI()
    const [modalPhase, setModalPhase] = useState<'input' | 'verify'>('input')
    const [modalType, setModalType] = useState<ModalType>(null)
    const [modalValue, setModalValue] = useState('')
    const [credentialValue, setCredentialValue] = useState('')
    const [otpValue, setOtpValue] = useState('')

    const lastActiveText = useMemo(() => formatDateTime(lastLoginAt), [lastLoginAt])
    const modalOpen = modalType !== null

    const closeModal = () => {
        if (submitting) return
        setModalType(null)
        setModalPhase('input')
        setModalValue('')
        setCredentialValue('')
        setOtpValue('')
    }

    const handleCopyUID = async () => {
        await copyUID()
    }

    const handleOpenEmailModal = () => {
        setModalType('email')
        setModalPhase('input')
        setModalValue(email === '-' ? '' : email)
        setCredentialValue('')
        setOtpValue('')
    }

    const handleOpenDisplayNameModal = () => {
        setModalType('display_name')
        setModalValue(displayName === '-' ? '' : displayName)
        setCredentialValue('')
    }

    const handleOpenPasswordModal = () => {
        setModalType('password')
        setModalValue('')
        setCredentialValue('')
    }

    const handleOpenLogoutModal = () => {
        setModalType('logout')
        setModalValue('')
        setCredentialValue('')
    }

    const handleModalConfirm = async () => {
        if (!modalType) return

        if (modalType === 'email') {
            if (modalPhase === 'input') {
                const success = await updateEmail(modalValue, credentialValue)
                if (success) {
                    setModalPhase('verify')
                }
                return
            } else {
                const success = await updateEmail(modalValue, credentialValue, otpValue)
                if (success) closeModal()
                return
            }
        }

        if (modalType === 'display_name') {
            const success = await updateDisplayName(modalValue)
            if (success) closeModal()
            return
        }

        if (modalType === 'password') {
            const success = await updatePassword(modalValue, credentialValue)
            if (success) closeModal()
            return
        }

        const success = await logoutAll()
        if (success) {
            navigate('/login', { replace: true })
            return
        }

        closeModal()
    }

    const modalTitleMap: Record<NonNullable<ModalType>, string> = {
        email: modalPhase === 'verify' ? '验证新邮箱' : '修改邮箱',
        display_name: '修改昵称',
        password: '修改密码',
        logout: '登出全部会话'
    }

    const modalDescriptionMap: Record<NonNullable<ModalType>, string> = {
        email: modalPhase === 'verify' ? '验证码已发送至新邮箱，请输入验证码以完成修改。' : '请输入新的邮箱地址。',
        display_name: '请输入新的显示昵称。',
        password: '请输入新的密码。',
        logout: '确认后会立即使当前账户的所有会话失效。'
    }

    const modalPlaceholderMap: Record<NonNullable<ModalType>, string> = {
        email: '请输入邮箱',
        display_name: '请输入昵称',
        password: '请输入新密码',
        logout: ''
    }

    const modalConfirmTextMap: Record<NonNullable<ModalType>, string> = {
        email: modalPhase === 'verify' ? '确认修改' : '发送验证码',
        display_name: '保存并验证',
        password: '保存并验证',
        logout: submitting === 'logout' ? '处理中...' : '确认登出'
    }

    const modalTitle = modalType ? modalTitleMap[modalType] : ''
    const modalDescription = modalType ? modalDescriptionMap[modalType] : ''
    const modalPlaceholder = modalType ? modalPlaceholderMap[modalType] : ''

    // Fallback confirmation text
    const defaultConfirmText = '保存'
    const modalConfirmText = modalType ? modalConfirmTextMap[modalType] : defaultConfirmText

    const isLogout = modalType === 'logout'
    const isEmailVerify = modalType === 'email' && modalPhase === 'verify'
    const needsCredential = modalType === 'email' || modalType === 'password'

    const modalConfirmDisabled =
        !!submitting ||
        (isEmailVerify
            ? !otpValue.trim()
            : !isLogout && (!modalValue.trim() || (needsCredential && !credentialValue.trim())))

    return (
        <Wrapper>
            <Container>
                <Title>我的账户</Title>
                <SubTitle>管理你的身份信息与安全设置</SubTitle>
                {error ? <StatusText className="error">{error}</StatusText> : null}
                <SettingContainer>
                    <p>账户信息</p>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaUser />
                            </div>
                            <div className="setting-name">
                                <h2>Passport UID</h2>
                                <p>{loading ? '加载中...' : uid}</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost" onClick={handleCopyUID} disabled={loading || copyUIDCoolingDown}>
                            {copyUIDCoolingDown ? '已复制' : '复制UID'}
                        </StyledBtn>
                    </SettingItem>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <MdEmail />
                            </div>
                            <div className="setting-name">
                                <h2>账户绑定邮箱</h2>
                                <p>{loading ? '加载中...' : email}</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost" onClick={handleOpenEmailModal} disabled={loading || !!submitting}>
                            {submitting === 'email' ? '处理中...' : '修改邮箱'}
                        </StyledBtn>
                    </SettingItem>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaUser />
                            </div>
                            <div className="setting-name">
                                <h2>显示昵称</h2>
                                <p>{loading ? '加载中...' : displayName}</p>
                            </div>
                        </div>
                        <StyledBtn
                            variant="ghost"
                            onClick={handleOpenDisplayNameModal}
                            disabled={loading || !!submitting}
                        >
                            {submitting === 'display_name' ? '处理中...' : '修改昵称'}
                        </StyledBtn>
                    </SettingItem>

                    <p>安全设置</p>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaKey />
                            </div>
                            <div className="setting-name">
                                <h2>账户密码</h2>
                                <p className="success">当前密码已设置</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost" onClick={handleOpenPasswordModal} disabled={loading || !!submitting}>
                            {submitting === 'password' ? '处理中...' : '修改密码'}
                        </StyledBtn>
                    </SettingItem>
                    <SettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <BiSolidLogIn />
                            </div>
                            <div className="setting-name">
                                <h2>上次活跃</h2>
                                <p>{loading ? '加载中...' : lastActiveText}</p>
                            </div>
                        </div>
                        <StyledBtn variant="ghost" disabled>
                            查看更多
                        </StyledBtn>
                    </SettingItem>
                    <DangerDivider>
                        <div className="line" />
                        <div className="label">危险操作</div>
                        <div className="line" />
                    </DangerDivider>
                    <DangerSettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <BiSolidLogOut />
                            </div>
                            <div className="setting-name">
                                <h2>登出全部会话</h2>
                                <p>强制作废关于当前账户的所有会话（包括当前会话）</p>
                            </div>
                        </div>
                        <StyledBtn
                            variant="dangerGhost"
                            onClick={handleOpenLogoutModal}
                            disabled={loading || !!submitting}
                        >
                            {submitting === 'logout' ? '处理中...' : '登出会话'}
                        </StyledBtn>
                    </DangerSettingItem>
                    <DangerSettingItem>
                        <div className="setting-info">
                            <div className="setting-icon">
                                <FaTrashCan />
                            </div>
                            <div className="setting-name">
                                <h2>删除账户</h2>
                                <p>永久删除当前账户及其所有数据</p>
                            </div>
                        </div>
                        <StyledBtn variant="danger">联系管理员</StyledBtn>
                    </DangerSettingItem>
                </SettingContainer>
            </Container>
            <ModalWidget
                open={modalOpen}
                title={modalTitle}
                description={modalDescription}
                confirmText={modalConfirmText}
                cancelText="取消"
                danger={modalType === 'logout'}
                confirmDisabled={modalConfirmDisabled}
                closeOnOverlayClick={false}
                onConfirm={handleModalConfirm}
                onCancel={closeModal}
            >
                {modalType === 'logout' ? null : isEmailVerify ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <Input
                            type="text"
                            value={otpValue}
                            placeholder="请输入 6 位邮箱验证码"
                            onChange={(event) => setOtpValue(event.target.value)}
                            disabled={!!submitting}
                        />
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <Input
                            type={modalType === 'password' ? 'password' : 'text'}
                            value={modalValue}
                            placeholder={modalPlaceholder}
                            onChange={(event) => setModalValue(event.target.value)}
                            disabled={!!submitting}
                        />
                        {needsCredential ? (
                            <Input
                                type="password"
                                value={credentialValue}
                                placeholder="请输入当前密码以验证修改"
                                onChange={(event) => setCredentialValue(event.target.value)}
                                disabled={!!submitting}
                            />
                        ) : null}
                    </div>
                )}
            </ModalWidget>
        </Wrapper>
    )
}

export default UserSettingFeature

const DangerDivider = styled.div`
    display: flex;
    align-items: center;
    margin-top: 20px;
    margin-bottom: 8px;

    .line {
        height: 1px;
        flex: 1;
        background: linear-gradient(90deg, transparent, var(--color-danger-border), transparent);
    }

    .label {
        font-size: var(--font-size-small);
        font-weight: 600;
        letter-spacing: 1px;
        text-transform: uppercase;
        color: hsla(0, 84%, 60%, 0.45);
    }
`

const StyledBtn = styled(Button)`
    padding: 4px 18px;
    font-size: var(--font-size-small);
    width: 120px;

    border-width: 0.1px;

    :hover {
        transform: scale(1.01);
    }
`

const SettingItem = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    padding: 16px 18px;
    background-color: var(--color-card-bg);
    border-radius: 8px;

    box-shadow: 0 0px 8px var(--color-shadow);

    .setting-info {
        display: flex;
        flex-direction: row;
        gap: 12px;

        .setting-icon {
            width: 34px;
            height: 34px;
            border-radius: 8px;
            background-color: var(--color-card-secondary-bg);
            border: 1px solid var(--color-card-secondary-border);
            display: flex;
            justify-content: center;
            align-items: center;

            svg {
                width: 18px;
                height: 18px;
                color: var(--color-font-secondary);
            }
        }

        .setting-name {
            h2 {
                color: var(--color-font-secondary);
                font-size: var(--font-size-xsmall);
                font-weight: var(--font-weight-regular);
                margin: 0;
            }
            p {
                color: var(--color-font-regular);
                font-size: var(--font-size-small);
                font-weight: var(--font-weight-bold);
                margin: 0;

                &.success {
                    color: var(--color-success);
                }

                &.danger {
                    color: var(--color-danger);
                }
            }
        }
    }
`

const DangerSettingItem = styled(SettingItem)`
    background-color: var(--color-danger-card);
    border: 1px solid var(--color-danger-border);
    box-shadow: none;

    .setting-info {
        .setting-icon {
            background-color: var(--color-danger-bg);
            border: 1px solid var(--color-danger-border);

            svg {
                color: var(--color-danger);
            }
        }

        .setting-name {
            h2 {
                font-size: var(--font-size-regular);
                font-weight: var(--font-weight-bold);
                color: var(--color-danger);
            }
            p {
                font-size: var(--font-size-xsmall);
                font-weight: var(--font-weight-regular);
                color: var(--color-danger-hover);
            }
        }
    }
`

const SettingContainer = styled.div`
    margin-top: 8px;
    display: flex;
    flex-direction: column;

    gap: 8px;

    p {
        font-size: var(--font-size-small);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-secondary);
        margin: 0;
        margin-top: 20px;
        margin-bottom: 4px;
    }
`

const StatusText = styled.p`
    margin-top: 12px;
    margin-bottom: 0;
    font-size: var(--font-size-small);

    &.error {
        color: var(--color-danger);
    }
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 648px;
    margin: 32px auto;
    user-select: none;
`

const Container = styled.div`
    width: auto;
    padding: 24px;
`

const Title = styled.h2`
    font-size: var(--font-size-xlarge);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0;
`

const SubTitle = styled.h3`
    font-size: var(--font-size-medium);
    font-weight: var(--font-weight-regular);
    color: var(--color-font-secondary);
    margin-top: 12px;
`
