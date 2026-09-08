import styled from '@emotion/styled'
import { profileTextMap } from '@maps/profile.text.map'
import type { ProfileItem } from '@schema/api/profile/response.schema'
import { Button } from '@ui/Button.ui'
import { DEFAULT_AVATAR_URL, getProfileAvatar } from '@utils/getProfileAvatar'
import TipsWidget from '@widgets/common/Tips.widget'
import { useEffect, useState } from 'react'

import { useProfileAPI } from './useProfileAPI'

interface ProfileProps {
    profiles?: Array<ProfileItem>
}

const ProfileFeature = ({ profiles: defaultProfiles = [] }: ProfileProps) => {
    const { profiles, loading, fetchProfileList, setPrimaryProfile } = useProfileAPI()
    const [cooldown, setCooldown] = useState(false)

    useEffect(() => {
        fetchProfileList()
    }, [fetchProfileList])

    const handleSetPrimary = async (uuid: string) => {
        if (cooldown || loading) return
        setCooldown(true)
        await setPrimaryProfile({ profile_id: uuid })
        setTimeout(() => {
            setCooldown(false)
        }, 5000)
    }

    const primaryProfile = profiles.find((profile) => profile.is_primary)
    const othersProfiles = profiles.filter((profile) => !profile.is_primary)
    const sortedProfiles = primaryProfile ? [primaryProfile, ...othersProfiles] : othersProfiles

    const displayProfiles = profiles.length > 0 ? sortedProfiles : defaultProfiles

    return (
        <Wrapper>
            <div>
                <TipsWidget
                    message="这是您的身份管理界面，您可以在这里查看和管理您的所有身份。每个身份都代表了一个独立的账户，您可以为不同的应用或服务创建不同的身份，以保护您的隐私和安全。"
                    float={false}
                    style={{ marginBottom: '32px' }}
                />
            </div>

            <Container>
                <div>
                    <Title>
                        <h2>身份管理</h2>
                        <p>
                            共 <b>{displayProfiles.length}</b> 个身份
                            {(loading || cooldown) && (
                                <span style={{ marginLeft: 16, color: 'var(--color-primary-500)', fontSize: '14px' }}>
                                    ↻ 正在同步数据{cooldown ? ' (冷却中...)' : '...'}
                                </span>
                            )}
                        </p>
                    </Title>
                </div>

                <ProfileContainer>
                    {displayProfiles.length === 0 ? (
                        <p>暂无身份</p>
                    ) : (
                        displayProfiles.map((item) => (
                            <div key={item.id} style={{ display: 'flex' }}>
                                <ProfileCardWidget
                                    profile={item}
                                    loading={loading || cooldown}
                                    isCooldown={cooldown}
                                    setPrimary={() => handleSetPrimary(item.id)}
                                />
                            </div>
                        ))
                    )}
                </ProfileContainer>
            </Container>
        </Wrapper>
    )
}

const ProfileCardWidget = ({
    profile,
    loading,
    isCooldown,
    setPrimary
}: {
    profile: ProfileItem
    loading: boolean
    isCooldown: boolean
    setPrimary: () => void
}) => {
    const roleKey = (profile.player?.role || 'MEMBER') as keyof typeof profileTextMap.role
    const statusKey =
        profile.status === 'normal' || profile.status === 'suspended' || profile.status === 'banned'
            ? profile.status
            : 'normal'
    return (
        <ProfileCard>
            <ProfileBasicInfo>
                <div className="basic-info">
                    <img
                        src={profile.player?.id ? getProfileAvatar(profile.player.player_name) : DEFAULT_AVATAR_URL}
                        alt="Avatar"
                    />
                    <div className="basic-info-text">
                        <h4>{profile.player?.player_name || '未绑定玩家'}</h4>
                        <p>{profile.id}</p>
                    </div>
                </div>
                <div>
                    <Label className={profile.is_primary ? 'primary' : ''}>
                        {profile.is_primary ? '主要身份' : '次要身份'}
                    </Label>
                </div>
            </ProfileBasicInfo>
            <ProfileLabelGroup>
                <Label
                    className={
                        profile.status === 'normal' ? 'success' : profile.status === 'suspended' ? 'warning' : 'error'
                    }
                >
                    {profileTextMap.status[statusKey]}
                </Label>
                <Label>{(profileTextMap.role[roleKey] ?? profile.player?.role) || '未知身份'}</Label>
            </ProfileLabelGroup>
            <Splitter />
            <ProfileCreateTime>
                <p>首次创建时间</p>
                <p>{new Date(profile.created_at).toLocaleString()}</p>
            </ProfileCreateTime>
            <ProfileBtnGroup>
                <StyledBtn
                    variant={profile.is_primary || loading ? 'disabled' : 'primary'}
                    disabled={profile.is_primary || loading}
                    onClick={() => !profile.is_primary && !loading && setPrimary()}
                >
                    {isCooldown && !profile.is_primary
                        ? '正在冷却'
                        : loading && !profile.is_primary
                          ? '设置中...'
                          : '设为主要'}
                </StyledBtn>
                <StyledBtn variant="disabled" disabled={true} title="如需删除身份，请联系客服">
                    删除身份
                </StyledBtn>
            </ProfileBtnGroup>
        </ProfileCard>
    )
}

export default ProfileFeature

const ProfileCreateTime = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;

    p {
        margin: 0;
        font-size: var(--font-size-small);
        color: var(--color-font-secondary);
    }
`

const StyledBtn = styled(Button)`
    padding: 6px 16px;
    width: 100%;
`

const Splitter = styled.hr`
    width: 100%;
    border: none;
    border-top: 1px solid var(--color-divider);
    margin: 16px 0;
`

const ProfileBtnGroup = styled.div`
    display: flex;
    gap: 12px;
    margin-top: 16px;

    justify-content: space-between;
`

const ProfileLabelGroup = styled.div`
    margin-top: 16px;
    display: flex;
    gap: 12px;

    span {
        font-size: var(--font-size-xsmall);
        border-radius: 6px;
    }
`

const ProfileBasicInfo = styled.div`
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;

    gap: 12px;

    > .basic-info {
        flex: 1 1 auto;
        min-width: 0;
    }

    > div:last-of-type {
        flex-shrink: 0;
    }

    .basic-info {
        display: flex;
        align-items: center;
        gap: 12px;

        font-size: var(--font-size-regular);
        color: var(--color-font-regular);
        font-weight: var(--font-weight-bold);

        img {
            width: 32px;
            height: 32px;
            border-radius: 16%;
        }

        .basic-info-text {
            display: flex;
            flex-direction: column;

            h4 {
                margin: 0;
                font-size: var(--font-size-regular);
                color: var(--color-font-regular);
                font-weight: var(--font-weight-bold);
            }

            p {
                margin: 0;
                font-size: var(--font-size-xsmall);
                color: var(--color-font-secondary);
                font-weight: var(--font-weight-regular);

                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
            }
        }
    }
`

const ProfileCard = styled.div`
    grid-column: span 1;

    width: 100%;
    min-width: 0;
    box-sizing: border-box;

    padding: 16px;

    display: flex;
    flex-direction: column;

    background-color: var(--color-card-secondary-bg);
    border-radius: 8px;
    border: 1px solid var(--color-card-border);
    transition: all 0.2s ease;

    :hover {
        box-shadow: 0 0px 4px var(--color-shadow);
    }
`

const ProfileContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 32px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`

const Label = styled.span`
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    font-size: var(--font-size-small);
    color: var(--color-label);
    background-color: var(--color-label-bg);
    border: 1px solid var(--color-label-border);
    padding: 4px 10px;
    border-radius: 10px;

    &.primary {
        color: var(--color-font-emphasis);
        background-color: transparent;
    }

    &.success {
        color: var(--color-label-success);
        background-color: var(--color-label-success-bg);
        border: 0px;
    }
`

const Title = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    position: relative;

    h2 {
        display: inline;
        font-size: var(--font-size-xmedium);
        font-weight: var(--font-weight-bold);
        color: var(--color-font-regular);
        margin: 0;
        margin-right: 16px;
    }

    p {
        margin: 0;
        font-size: var(--font-size-small);
        color: var(--color-font-regular);

        b {
            color: var(--color-font-regular);
            font-weight: var(--font-weight-bold);
        }
    }
`

const Wrapper = styled.div`
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    flex: 1;
    width: 100%;
    height: 100%;

    margin: 32px;
    max-width: calc(100% - 64px);

    box-sizing: border-box;
`

const Container = styled.div`
    height: 100%;
    gap: 32px;

    display: flex;
    flex-direction: column;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }

    @media (max-width: 560px) {
        grid-template-columns: 1fr;
        margin: 16px;
        padding: 16px;
    }

    background-color: var(--color-card-bg);
    border-radius: 8px;
    padding: 24px;

    box-shadow: 0 2px 10px var(--color-shadow);
`
