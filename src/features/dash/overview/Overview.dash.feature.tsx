import styled from '@emotion/styled'
import { type ProfileRole, profileTextMap } from '@maps/profile.text.map'
import { useToast } from '@ui/Toast.ui'
import DashCard from '@widgets/dash/overview/DashCard.dash.widget'
import { useCallback, useRef, useState } from 'react'
import { FaQuestionCircle } from 'react-icons/fa'
import { FaCheck, FaEye, FaEyeSlash, FaRegCopy } from 'react-icons/fa6'
import { HiShieldCheck } from 'react-icons/hi2'
import { MdPeopleAlt } from 'react-icons/md'

interface ProfileType {
    name: string
    uuid: string
    status: 'normal' | 'suspended' | 'banned'
    role: ProfileRole
    is_primary: boolean
    avatar_url: string
    created_at: number
}

export interface OverviewFeatureProps {
    announcement?: string
    profile: {
        healthStatus: 'normal' | 'warning' | 'critical'
        profiles: Array<ProfileType>
    }
    account: {
        passportUID: string
        email: string
        createdAt: Date | string
        twoStepVerificationEnabled: boolean
    }
    session: {
        isPrimary: boolean
        lastLogin: Date | string
        globalRole: ProfileRole
    }
}

const classNameColorMap = {
    normal: 'green',
    warning: 'red',
    critical: 'red',
    suspended: 'red',
    banned: 'red'
}

const healthStatusTextMap = {
    normal: '正常',
    warning: '警告',
    critical: '异常'
}

const MASKED_DOTS = '••••••••'

const OverviewFeature = ({ props }: { props: OverviewFeatureProps }) => {
    const { showToast } = useToast()
    const primaryProfile = props.profile.profiles.find((profile) => profile.is_primary)
    const fallbackAvatar = 'https://i1.mcobj.com/imgb/u1/20260518_6a0ac80501a8f.png'
    const primaryAvatar = primaryProfile?.avatar_url?.trim() ? primaryProfile.avatar_url : fallbackAvatar

    const [showUid, setShowUid] = useState(false)
    const [showEmail, setShowEmail] = useState(false)
    const [copiedField, setCopiedField] = useState<string | null>(null)
    const [copiedUuid, setCopiedUuid] = useState<string | null>(null)
    const timerRef = useRef<number | null>(null)

    const handleCopyUUID = useCallback(
        (uuid: string) => {
            navigator.clipboard.writeText(uuid)
            showToast('玩家 UUID 已复制', { type: 'info' })
            setCopiedUuid(uuid)
            if (timerRef.current !== null) window.clearTimeout(timerRef.current)
            timerRef.current = window.setTimeout(() => setCopiedUuid(null), 1600)
        },
        [showToast]
    )

    const handleCopyAccountField = useCallback(
        (field: 'uid' | 'email', value: string, label: string) => {
            navigator.clipboard.writeText(value)
            showToast(`${label} 已复制`, { type: 'info' })
            setCopiedField(field)
            if (timerRef.current !== null) window.clearTimeout(timerRef.current)
            timerRef.current = window.setTimeout(() => setCopiedField(null), 1600)
        },
        [showToast]
    )

    const formatShortUUID = (uuid: string): string => {
        if (!uuid) return '-'
        return uuid.length > 12 ? '...' + uuid.slice(-12) : uuid
    }

    const formatDate = (val: Date | string | undefined) => {
        if (!val || val === '-') return '-'
        const d = val instanceof Date ? val : new Date(val)
        return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleString()
    }

    return (
        <Wrapper>
            <Container>
                {props.announcement && (
                    <div style={{ gridColumn: '1 / -1' }}>
                        <AnnounceCard title="站内公告">
                            <p>{props.announcement}</p>
                        </AnnounceCard>
                    </div>
                )}
                <div style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <HiShieldCheck />
                            <div className="description">
                                <h4>身份健康</h4>
                                <p className={classNameColorMap[props.profile.healthStatus]}>
                                    {healthStatusTextMap[props.profile.healthStatus]}
                                </p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </div>
                <div style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <MdPeopleAlt />
                            <div className="description">
                                <h4>拥有身份</h4>
                                <p>{props.profile.profiles.length} 个</p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </div>
                <div style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <FaQuestionCircle />
                            <div className="description">
                                <h4>待添加统计</h4>
                                <p></p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </div>
                <div style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <StatCard>
                        <StateCardContent>
                            <FaQuestionCircle />
                            <div className="description">
                                <h4>待添加统计</h4>
                                <p></p>
                            </div>
                        </StateCardContent>
                    </StatCard>
                </div>
                <div style={{ gridColumn: 'span 2', display: 'flex' }}>
                    <ProfilePreviewCard title="我的身份">
                        <ProfileList>
                            {props.profile.profiles.length === 0 ? (
                                <EmptyProfiles>暂无绑定身份</EmptyProfiles>
                            ) : (
                                <table>
                                    <thead>
                                        <tr>
                                            <th>身份</th>
                                            <th>UUID</th>
                                            <th>状态</th>
                                            <th>角色</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {props.profile.profiles.map((profile) => (
                                            <tr key={profile.uuid}>
                                                <td>
                                                    <ProfileIdentityCell>
                                                        <img src={profile.avatar_url} alt={profile.name} />
                                                        <span className="name">{profile.name}</span>
                                                        {profile.is_primary && (
                                                            <span className="primary-tag">主要身份</span>
                                                        )}
                                                    </ProfileIdentityCell>
                                                </td>
                                                <td>
                                                    <UUIDCopyChip
                                                        type="button"
                                                        onClick={() => handleCopyUUID(profile.uuid)}
                                                        title={`点击复制完整 UUID: ${profile.uuid}`}
                                                        className={copiedUuid === profile.uuid ? 'copied' : ''}
                                                    >
                                                        <span className="uuid-text">
                                                            {formatShortUUID(profile.uuid)}
                                                        </span>
                                                        {copiedUuid === profile.uuid ? (
                                                            <FaCheck className="copy-icon check" />
                                                        ) : (
                                                            <FaRegCopy className="copy-icon" />
                                                        )}
                                                    </UUIDCopyChip>
                                                </td>
                                                <td>
                                                    <StatusBadge className={profile.status}>
                                                        <span className="dot" />
                                                        <span>{profileTextMap.status[profile.status]}</span>
                                                    </StatusBadge>
                                                </td>
                                                <td>
                                                    <RoleCell>{profileTextMap.role[profile.role]}</RoleCell>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </ProfileList>
                    </ProfilePreviewCard>
                </div>
                <div style={{ gridColumn: 'span 1', display: 'flex' }}>
                    <RecentActivityCard title="最近活动">
                        <div>
                            <p>功能未完成</p>
                        </div>
                    </RecentActivityCard>
                </div>
                <div style={{ gridColumn: 'span 1', alignSelf: 'start' }}>
                    <AccountInfoCard title="账户信息">
                        <PrimaryProfileCard>
                            <div className="profile">
                                <img src={primaryAvatar} alt="Profile Image" />
                                {primaryProfile?.name || '未设置主要身份'}
                            </div>
                            <Label className="primary">主要身份</Label>
                        </PrimaryProfileCard>
                        <Splitter />
                        <AccountInfoContent>
                            <AccountInfoItems>
                                <h4>Passport UID</h4>
                                <MaskedRow>
                                    <span className={`value-text ${showUid ? 'monospace' : 'masked'}`}>
                                        {showUid ? props.account.passportUID : MASKED_DOTS}
                                    </span>
                                    <ActionBtnGroup>
                                        <IconButton
                                            type="button"
                                            onClick={() => setShowUid((prev) => !prev)}
                                            title={showUid ? '隐藏 Passport UID' : '显示 Passport UID'}
                                        >
                                            {showUid ? <FaEyeSlash /> : <FaEye />}
                                        </IconButton>
                                        <IconButton
                                            type="button"
                                            onClick={() =>
                                                handleCopyAccountField('uid', props.account.passportUID, 'Passport UID')
                                            }
                                            title="复制 Passport UID"
                                            className={copiedField === 'uid' ? 'copied' : ''}
                                        >
                                            {copiedField === 'uid' ? <FaCheck className="check" /> : <FaRegCopy />}
                                        </IconButton>
                                    </ActionBtnGroup>
                                </MaskedRow>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>绑定邮箱</h4>
                                <MaskedRow>
                                    <span className={`value-text ${showEmail ? '' : 'masked'}`}>
                                        {showEmail ? props.account.email : MASKED_DOTS}
                                    </span>
                                    <ActionBtnGroup>
                                        <IconButton
                                            type="button"
                                            onClick={() => setShowEmail((prev) => !prev)}
                                            title={showEmail ? '隐藏邮箱' : '显示邮箱'}
                                        >
                                            {showEmail ? <FaEyeSlash /> : <FaEye />}
                                        </IconButton>
                                        <IconButton
                                            type="button"
                                            onClick={() =>
                                                handleCopyAccountField('email', props.account.email, '绑定邮箱')
                                            }
                                            title="复制邮箱"
                                            className={copiedField === 'email' ? 'copied' : ''}
                                        >
                                            {copiedField === 'email' ? <FaCheck className="check" /> : <FaRegCopy />}
                                        </IconButton>
                                    </ActionBtnGroup>
                                </MaskedRow>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>注册日期</h4>
                                <p>{formatDate(props.account.createdAt)}</p>
                            </AccountInfoItems>
                            <AccountInfoItems>
                                <h4>全局角色</h4>
                                <p>{profileTextMap.role[props.session.globalRole]}</p>
                            </AccountInfoItems>
                            <Splitter />
                        </AccountInfoContent>
                        <TowStepInfo>
                            <p>二步验证</p>
                            <Label>功能未完成</Label>
                        </TowStepInfo>
                    </AccountInfoCard>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <ComingSoon>—— {__BUILD_VERSION__ ? `构建: ${__BUILD_VERSION__}` : '构建: 未知'} ——</ComingSoon>
                </div>
            </Container>
        </Wrapper>
    )
}

export default OverviewFeature

// ============================================================
// Styled Components
// ============================================================

const TowStepInfo = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;

    p {
        margin: 0;
        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
    }
`

const Label = styled.span`
    display: flex;
    font-size: var(--font-size-small);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 4px 12px;
    border-radius: 10px;

    &.primary {
        color: var(--color-font-emphasis);
    }
`

const PrimaryProfileCard = styled.div`
    margin: 8px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 12px;
    font-size: var(--font-size-regular);
    color: var(--color-font-regular);
    font-weight: var(--font-weight-regular);
    transition: all 0.2s ease;

    .profile {
        display: flex;
        align-items: center;

        font-size: var(--font-size-small);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-regular);
        transition: all 0.2s ease;

        img {
            width: 28px;
            height: 28px;
            border-radius: 16%;
            margin-right: 8px;
            object-fit: cover;
        }
    }

    background-color: var(--color-card-secondary-bg);
    padding: 16px 12px;
    border-radius: 8px;
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 8px 0;
`

const AccountInfoItems = styled.div`
    display: flex;
    flex-direction: column;

    h4 {
        margin: 0;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-secondary);
    }

    p {
        margin: 6px 0 16px 0;
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-black);
    }
`

const MaskedRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 6px 0 16px 0;
    gap: 8px;

    .value-text {
        font-size: var(--font-size-regular);
        font-weight: var(--font-weight-regular);
        color: var(--color-font-black);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;

        &.monospace {
            font-family: var(--font-family-monospace);
            font-size: var(--font-size-small);
        }

        &.masked {
            font-size: var(--font-size-small);
            letter-spacing: 2.5px;
            color: var(--color-font-secondary);
            line-height: 1.2;
        }
    }
`

const ActionBtnGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
`

const IconButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: 1px solid transparent;
    border-radius: 6px;
    padding: 4px 6px;
    cursor: pointer;
    color: var(--color-font-secondary);
    font-size: 13px;
    transition: all 0.15s ease;

    &:hover {
        background-color: var(--color-card-secondary-bg);
        border-color: var(--color-label-border);
        color: var(--color-font-regular);
    }

    &.copied {
        color: #16a34a;
    }

    .check {
        color: #16a34a;
    }
`

const AccountInfoCard = styled(DashCard)`
    grid-column: span 1;
    align-self: start;
    width: 100%;
`

const AccountInfoContent = styled.div`
    padding: 16px 0px;
`

const ComingSoon = styled.div`
    grid-column: 1 / -1;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    color: var(--color-font-secondary);
`

const RecentActivityCard = styled(DashCard)`
    grid-column: span 1;
    min-height: 400px;

    div {
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        p {
            color: var(--color-font-secondary);
        }
    }
`

const ProfilePreviewCard = styled(DashCard)`
    grid-column: span 2;
    min-height: 400px;
    display: flex;
`

const ProfileList = styled.div`
    margin-top: 18px;
    background-color: var(--color-card-secondary-bg);
    padding: 14px 16px;
    border-radius: 8px;
    height: 100%;
    box-sizing: border-box;
    border: 1px solid var(--color-card-border);

    table {
        width: 100%;
        border-collapse: collapse;

        thead tr {
            border-bottom: 1px solid var(--color-divider);
        }

        th {
            font-size: var(--font-size-small);
            color: var(--color-font-secondary);
            font-weight: var(--font-weight-bold);
            padding: 8px 10px;
            text-align: left;
            white-space: nowrap;

            &:first-of-type {
                padding-left: 6px;
            }
            &:last-of-type {
                padding-right: 6px;
                text-align: right;
            }
        }

        td {
            padding: 10px 10px;
            font-size: var(--font-size-small);
            color: var(--color-font-regular);
            white-space: nowrap;
            vertical-align: middle;

            &:first-of-type {
                padding-left: 6px;
            }
            &:last-of-type {
                padding-right: 6px;
                text-align: right;
            }
        }

        tbody tr {
            border-radius: 6px;
            transition: background-color 0.15s ease;
            color: var(--color-font-regular);
            border-bottom: 1px solid var(--color-divider);

            &:last-of-type {
                border-bottom: none;
            }

            &:hover {
                background-color: var(--color-card-bg);
            }
        }
    }
`

const EmptyProfiles = styled.div`
    padding: 40px 0;
    text-align: center;
    color: var(--color-font-secondary);
    font-size: var(--font-size-small);
`

const ProfileIdentityCell = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;

    img {
        width: 26px;
        height: 26px;
        border-radius: 6px;
        flex-shrink: 0;
        object-fit: cover;
    }

    .name {
        font-weight: 500;
        font-size: var(--font-size-small);
        color: var(--color-font-black);
    }

    .primary-tag {
        font-size: 11px;
        font-weight: 500;
        padding: 1px 6px;
        border-radius: 4px;
        background-color: rgba(235, 115, 66, 0.12);
        color: var(--color-font-emphasis, #eb7342);
        border: 1px solid rgba(235, 115, 66, 0.25);
        line-height: 1.3;
    }
`

const UUIDCopyChip = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 8px;
    border-radius: 4px;
    background-color: var(--color-card-bg);
    border: 1px solid var(--color-card-border);
    cursor: pointer;
    color: var(--color-font-secondary);
    font-family: var(--font-family-monospace);
    font-size: var(--font-size-xsmall);
    transition: all 0.15s ease;
    user-select: none;

    .uuid-text {
        letter-spacing: -0.2px;
        white-space: nowrap;
    }

    .copy-icon {
        font-size: 10px;
        flex-shrink: 0;
        transition: transform 0.15s ease;

        &.check {
            color: #16a34a;
        }
    }

    &:hover {
        border-color: var(--color-label-border);
        color: var(--color-font-regular);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

        .copy-icon:not(.check) {
            transform: scale(1.1);
            color: var(--color-primary-500);
        }
    }

    &.copied {
        background-color: rgba(34, 197, 94, 0.08);
        border-color: rgba(34, 197, 94, 0.3);
        color: #16a34a;
    }
`

const StatusBadge = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 7px;
    border-radius: 10px;
    font-size: var(--font-size-xsmall);
    font-weight: 500;
    white-space: nowrap;

    .dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        flex-shrink: 0;
    }

    &.normal {
        background-color: rgba(34, 197, 94, 0.12);
        color: #16a34a;
        .dot {
            background-color: #16a34a;
        }
    }

    &.suspended,
    &.banned,
    &.warning,
    &.critical {
        background-color: rgba(239, 68, 68, 0.12);
        color: #dc2626;
        .dot {
            background-color: #dc2626;
        }
    }
`

const RoleCell = styled.span`
    display: inline-block;
    white-space: nowrap;
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`

const StateCardContent = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;

    svg {
        color: var(--color-font-regular);
        font-size: 52px;
        min-width: 0;
    }

    .description {
        margin-left: 16px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;

        h4,
        p {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        h4 {
            margin: 0;
            font-size: var(--font-size-regular);
            font-weight: var(--font-weight-regular);
            color: var(--color-font-secondary);
        }

        p {
            margin: 0;
            color: var(--color-font-regular);
            font-size: var(--font-size-xmedium);
            font-weight: var(--font-weight-bold);

            &.red {
                color: var(--color-danger);
            }

            &.green {
                color: var(--color-success);
            }
        }
    }
`

const StatCard = styled(DashCard)`
    grid-column: span 1;

    min-width: 0;
    overflow: hidden;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    align-items: center;
`

const AnnounceCard = styled(DashCard)`
    width: 100%;
    grid-column: 1 / -1 !important;

    p {
        margin: 16px 0 0 0;
        font-size: var(--font-size-regular);
        color: var(--color-font-secondary);
    }
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    width: 100%;
`

const Container = styled.div`
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 32px;

    margin: 32px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`
