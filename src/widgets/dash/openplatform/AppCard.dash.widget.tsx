import styled from '@emotion/styled'
import type { AppItem } from '@schema/api/app/response.schema'
import { Button } from '@ui/Button.ui'
import { useToast } from '@ui/Toast.ui'
import type { ReactNode } from 'react'
import { useCallback, useRef, useState } from 'react'
import { FaCode, FaRegCopy } from 'react-icons/fa6'
import { FaCheck, FaCode, FaRegCopy } from 'react-icons/fa6'

interface AppCardWidgetProps {
    app: AppItem
    actions: ReactNode
}

const normalizeStatus = (status: string): 'active' | 'inactive' | 'suspended' => {
    const lower = status.toLowerCase()
    if (lower === 'active' || lower === 'inactive' || lower === 'suspended') return lower
    return 'inactive'
}

const statusLabelMap: Record<'active' | 'inactive' | 'suspended', string> = {
    active: '正常',
    inactive: '停用',
    suspended: '已暂停'
}

const formatDate = (value: Date | string | null): string => {
    if (!value) return '-'
    const date = value instanceof Date ? value : new Date(value)
    if (Number.isNaN(date.getTime())) return '-'

    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    })
}

const AppCardWidget = ({ app, actions }: AppCardWidgetProps) => {
    const { showToast } = useToast()
    const [copied, setCopied] = useState(false)
    const timerRef = useRef<number | null>(null)

    const handleCopyId = useCallback(() => {
        navigator.clipboard.writeText(app.id)
        showToast('App ID 已复制', { type: 'info' })
        setCopied(true)
        if (timerRef.current !== null) window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setCopied(false), 1600)
    }, [app.id, showToast])

    return (
        <Card>
            <CardTop>
                <CardHeader>
                <HeaderLeft>
                    <IconWrapper>{app.app_icon ? <img src={app.app_icon} alt={app.name} /> : <FaCode />}</IconWrapper>
                    <NameGroup>
                        <AppName>{app.name}</AppName>
                        <StatusBadge className={normalizeStatus(app.status)}>
                            {statusLabelMap[normalizeStatus(app.status)]}
                        </StatusBadge>
                        <TitleRow>
                            <AppName title={app.name}>{app.name}</AppName>
                            <StatusBadge className={normalizeStatus(app.status)}>
                                {statusLabelMap[normalizeStatus(app.status)]}
                            </StatusBadge>
                        </TitleRow>
                        <AppIdChip
                            type="button"
                            onClick={handleCopyId}
                            title={`点击复制 App ID: ${app.id}`}
                            className={copied ? 'copied' : ''}
                        >
                            <span className="id-label">ID:</span>
                            <span className="id-val">{app.id}</span>
                            {copied ? <FaCheck className="copy-icon check" /> : <FaRegCopy className="copy-icon" />}
                        </AppIdChip>
                    </NameGroup>
                    <CopyButton onClick={handleCopyId} title="复制 App ID" copied={copied}>
                        <FaRegCopy />
                    </CopyButton>
                </CardHeader>
                </HeaderLeft>
            </CardTop>

            <AppDesc>{app.description || '暂无描述'}</AppDesc>

            <CardFooter>
                <CreateTime>创建于 {formatDate(app.created_at)}</CreateTime>
                <ActionGroup>{actions}</ActionGroup>
            </CardFooter>
        </Card>
    )
}

export default AppCardWidget

// ============================================================
// Styled Components
// ============================================================

const Card = styled.div`
    grid-column: span 1;

    width: 100%;
    min-width: 0;
    box-sizing: border-box;

    padding: 20px;

    display: flex;
    flex-direction: column;

    background-color: var(--color-card-secondary-bg);
    border-radius: 12px;
    border: 1px solid var(--color-card-border);
    transition: all 0.25s ease;

    &:hover {
        border-color: var(--color-primary-500);
        box-shadow: 0 4px 16px var(--color-shadow);
        transform: translateY(-2px);
    }
`

const CardTop = styled.div`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    width: 100%;
`

const CardHeader = styled.div`
const HeaderLeft = styled.div`
    display: flex;
    align-items: center;
    align-items: flex-start;
    gap: 14px;
    min-width: 0;
    width: 100%;
`

const IconWrapper = styled.div`
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--color-appicon-bg), var(--color-card-bg));
    border: 1px solid var(--color-appicon-border);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;

    svg {
        width: 24px;
        height: 24px;
        width: 22px;
        height: 22px;
        color: var(--color-font-secondary);
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`

const NameGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
    flex: 1;
`

const TitleRow = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
`

const AppName = styled.h4`
    margin: 0;
    font-size: var(--font-size-regular);
    font-weight: var(--font-weight-bold);
    font-size: 16px;
    font-weight: 600;
    color: var(--color-font-regular);

    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 220px;
`

const StatusBadge = styled.span`
    font-size: var(--font-size-2xsmall);
    font-weight: var(--font-weight-bold);
    padding: 3px 10px;
    border-radius: 20px;
    width: fit-content;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    line-height: 1.4;
    white-space: nowrap;

    &.active {
        color: var(--color-label-success);
        background-color: var(--color-label-success-bg);
    }

    &.inactive {
        color: var(--color-font-secondary);
        background-color: var(--color-label-bg);
        border: 1px solid var(--color-label-border);
    }

    &.suspended {
        color: var(--color-danger);
        background-color: var(--color-danger-bg);
    }
`

const CopyButton = styled.button<{ copied: boolean }>`
    background: none;
    border: 1px solid var(--color-card-border);
const AppIdChip = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 8px;
    border-radius: 6px;
    padding: 6px;
    background-color: rgba(0, 0, 0, 0.04);
    border: 1px solid transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: auto;
    flex-shrink: 0;
    color: ${({ copied }) => (copied ? 'var(--color-label-success)' : 'var(--color-font-secondary)')};
    transition: all 0.2s ease;
    width: fit-content;
    max-width: 100%;
    color: var(--color-font-secondary);
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
    font-size: 11.5px;
    transition: all 0.15s ease;
    text-align: left;

    .id-label {
        font-weight: 600;
        opacity: 0.75;
        flex-shrink: 0;
    }

    .id-val {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 180px;
    }

    .copy-icon {
        font-size: 11px;
        flex-shrink: 0;
        transition: transform 0.15s ease;

        &.check {
            color: #16a34a;
        }
    }

    &:hover {
        background-color: var(--color-card-bg);
        border-color: var(--color-primary-500);
        color: var(--color-primary-500);
        border-color: var(--color-label-border);
        color: var(--color-font-regular);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);

        .copy-icon:not(.check) {
            transform: scale(1.1);
            color: var(--color-primary-500);
        }
    }

    svg {
        width: 14px;
        height: 14px;
    &.copied {
        background-color: rgba(34, 197, 94, 0.1);
        border-color: rgba(34, 197, 94, 0.25);
        color: #16a34a;
    }
`

const AppDesc = styled.p`
    margin: 14px 0 0;
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
    line-height: 1.6;

    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
`

const CardFooter = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 14px;
    margin-top: 16px;
    border-top: 1px solid var(--color-divider);
`

const CreateTime = styled.span`
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
`

const ActionGroup = styled.div`
    display: flex;
    gap: 4px;
`

export const ActionBtn = styled(Button)`
    padding: 6px 10px;
    font-size: var(--font-size-xsmall);
    border-radius: 8px;

    svg {
        width: 14px;
        height: 14px;
    }
`
