import styled from '@emotion/styled'
import type { AppItem } from '@schema/api/app/response.schema'
import type { AppCreateRequest, AppEditRequest, AppTransferRequest } from '@schema/app.schema'
import { Button } from '@ui/Button.ui'
import { useToast } from '@ui/Toast.ui'
import ModalWidget from '@widgets/common/Modal.widget'
import TipsWidget from '@widgets/common/Tips.widget'
import AppCardWidget, { ActionBtn } from '@widgets/dash/openplatform/AppCard.dash.widget'
import AppInfoFormWidget from '@widgets/dash/openplatform/AppInfoForm.dash.widget'
import SecretDisplayWidget from '@widgets/dash/openplatform/SecretDisplay.dash.widget'
import TransferFormWidget from '@widgets/dash/openplatform/TransferForm.dash.widget'
import { useEffect, useState } from 'react'
import { FaCopy, FaEye, FaPen, FaPlus, FaRotate, FaTrashCan } from 'react-icons/fa6'
import { HiSwitchHorizontal } from 'react-icons/hi'
import { useOpenPlatformAPI } from './useOpenPlatformAPI'

type ModalType = 'create' | 'created' | 'edit' | 'transfer' | 'rotateSecret' | 'rotated' | 'detail' | 'delete' | null
type TransferTargetType = 'email' | 'userId'

const OpenPlatformFeature = () => {
    const {
        apps,
        loading,
        isMember,
        fetchAppList,
        createApp,
        editApp,
        transferApp,
        rotateSecret,
        readAppDetail,
        deleteApp
    } = useOpenPlatformAPI()
    const { showError, showToast } = useToast()

    const [modalType, setModalType] = useState<ModalType>(null)
    const [editingApp, setEditingApp] = useState<AppItem | null>(null)
    const [submitting, setSubmitting] = useState(false)

    // Create
    const [createName, setCreateName] = useState('')
    const [createDesc, setCreateDesc] = useState('')
    const [createUrl, setCreateUrl] = useState('')
    const [createIcon, setCreateIcon] = useState('')
    const [createScopes, setCreateScopes] = useState<string[]>([])
    const [createPairwise, setCreatePairwise] = useState(true)
    const [createCallbackUrls, setCreateCallbackUrls] = useState<string[]>([])
    const [createdAppId, setCreatedAppId] = useState('')
    const [createdSecret, setCreatedSecret] = useState('')

    // Edit
    const [editName, setEditName] = useState('')
    const [editDesc, setEditDesc] = useState('')
    const [editIcon, setEditIcon] = useState('')
    const [editAppUrl, setEditAppUrl] = useState('')
    const [editCallbackUrls, setEditCallbackUrls] = useState<string[]>([])

    // Transfer
    const [transferType, setTransferType] = useState<TransferTargetType>('email')
    const [transferValue, setTransferValue] = useState('')
    const [transferPassword, setTransferPassword] = useState('')

    // Rotate
    const [rotatedSecret, setRotatedSecret] = useState('')

    useEffect(() => {
        fetchAppList()
    }, [fetchAppList])

    const closeModal = () => {
        if (submitting) return
        setModalType(null)
        setEditingApp(null)
        setCreateName('')
        setCreateDesc('')
        setCreateUrl('')
        setCreateIcon('')
        setCreateScopes([])
        setCreatePairwise(true)
        setCreateCallbackUrls([])
        setCreatedAppId('')
        setCreatedSecret('')
        setEditName('')
        setEditDesc('')
        setEditIcon('')
        setEditAppUrl('')
        setEditCallbackUrls([])
        setTransferType('email')
        setTransferValue('')
        setTransferPassword('')
        setRotatedSecret('')
    }

    // ---- Create ----
    const handleCreateConfirm = async () => {
        if (!createName.trim() || !createDesc.trim() || !createUrl.trim()) {
            showError('请填写完整的应用信息')
            return
        }
        try {
            new URL(createUrl)
        } catch {
            showError('请输入有效的应用 URL')
            return
        }

        setSubmitting(true)
        const payload: AppCreateRequest = {
            name: createName.trim(),
            description: createDesc.trim(),
            url: new URL(createUrl).toString(),
            icon_url: createIcon.trim() || undefined,
            scopes: createScopes.length > 0 ? createScopes : ['passport:profile:basic'],
            pairwise: createPairwise,
            callback_urls: createCallbackUrls.length > 0 ? createCallbackUrls : undefined
        }
        const res = await createApp(payload)
        setSubmitting(false)

        if (res.success && res.data) {
            setCreatedAppId(res.data.app_id)
            setCreatedSecret(res.data.secret)
            setModalType('created')
        } else {
            showError(res.message || '创建失败，请稍后重试')
        }
    }

    // ---- Edit ----
    const handleOpenEdit = (app: AppItem) => {
        setEditingApp(app)
        setEditName(app.name)
        setEditDesc(app.description ?? '')
        setEditIcon(app.app_icon ?? '')
        setEditAppUrl(app.app_url ?? '')
        const existingCallbackUrls = Array.isArray(app.options?.callback_urls)
            ? (app.options.callback_urls as string[])
            : Array.isArray(app.options?.callbackUrls)
              ? (app.options.callbackUrls as string[])
              : []
        setEditCallbackUrls(existingCallbackUrls)
        setModalType('edit')
    }

    const handleEditConfirm = async () => {
        if (!editingApp) return

        const patch: Record<string, unknown> = {}
        if (editName.trim() && editName.trim() !== editingApp.name) patch.name = editName.trim()
        if (editDesc.trim() && editDesc.trim() !== (editingApp.description ?? '')) patch.description = editDesc.trim()
        if (editIcon.trim() && editIcon.trim() !== (editingApp.app_icon ?? '')) patch.icon_url = editIcon.trim()
        if (editAppUrl.trim() && editAppUrl.trim() !== (editingApp.app_url ?? '')) {
            try {
                new URL(editAppUrl)
                patch.app_url = editAppUrl.trim()
            } catch {
                showError('请输入有效的应用 URL')
                return
            }
        }
        const existingCallbackUrls = Array.isArray(editingApp.options?.callback_urls)
            ? (editingApp.options.callback_urls as string[])
            : Array.isArray(editingApp.options?.callbackUrls)
              ? (editingApp.options.callbackUrls as string[])
              : []
        const callbackUrlsChanged =
            JSON.stringify(existingCallbackUrls.slice().sort()) !== JSON.stringify(editCallbackUrls.slice().sort())
        if (callbackUrlsChanged) {
            patch.callback_urls = editCallbackUrls
        }

        if (Object.keys(patch).length === 0) {
            showError('没有检测到任何修改')
            return
        }

        setSubmitting(true)
        const res = await editApp(editingApp.id, { app_patch: patch } as AppEditRequest)
        setSubmitting(false)
        if (res.success) {
            showToast('应用信息已更新', { type: 'info' })
            closeModal()
        } else showError(res.message || '编辑失败，请稍后重试')
    }

    // ---- Transfer ----
    const handleOpenTransfer = (app: AppItem) => {
        setEditingApp(app)
        setTransferType('email')
        setTransferValue('')
        setModalType('transfer')
    }

    const handleTransferConfirm = async () => {
        if (!editingApp || !transferValue.trim()) {
            showError('请输入转移目标')
            return
        }
        if (!transferPassword.trim()) {
            showError('请输入密码以确认转移')
            return
        }
        setSubmitting(true)
        const payload: AppTransferRequest = {
            target: { type: transferType, value: transferValue.trim() },
            password: transferPassword.trim()
        }
        const res = await transferApp(editingApp.id, payload)
        setSubmitting(false)
        if (res.success) {
            showToast('应用已转移', { type: 'info' })
            closeModal()
        } else showError(res.message || '转移失败，请稍后重试')
    }

    // ---- Rotate Secret ----
    const handleOpenRotate = (app: AppItem) => {
        setEditingApp(app)
        setRotatedSecret('')
        setModalType('rotateSecret')
    }

    const handleRotateConfirm = async () => {
        if (!editingApp) return
        setSubmitting(true)
        const res = await rotateSecret(editingApp.id)
        setSubmitting(false)
        if (res.success && res.data) {
            setRotatedSecret(res.data.new_secret)
            setModalType('rotated')
        } else {
            showError(res.message || '轮换密钥失败，请稍后重试')
        }
    }

    // ---- Delete ----
    const handleOpenDelete = (app: AppItem) => {
        setEditingApp(app)
        setModalType('delete')
    }

    const handleDeleteConfirm = async () => {
        if (!editingApp) return
        setSubmitting(true)
        const res = await deleteApp(editingApp.id)
        setSubmitting(false)
        if (res.success) {
            showToast('应用已删除', { type: 'info' })
            closeModal()
        } else {
            showError(res.message || '删除失败，请稍后重试')
        }
    }

    // ---- Detail ----
    const handleOpenDetail = async (app: AppItem) => {
        setEditingApp(app)
        setModalType('detail')
        const res = await readAppDetail(app.id)
        if (res.success && res.data) {
            setEditingApp(res.data)
        }
    }

    return (
        <Wrapper>
            <TipsWidget
                message="开放能力允许您创建和管理 OAuth 2.0 应用，以便第三方服务接入 Passport 统一身份认证。"
                float={false}
                style={{ marginBottom: '32px' }}
            />

            <Container>
                <HeaderRow>
                    <div>
                        <Title>开放能力</Title>
                        <SubTitle>管理您的 OAuth 2.0 应用，共 {apps.length} 个应用</SubTitle>
                    </div>
                    {!isMember && (
                        <CreateBtn variant="primary" onClick={() => setModalType('create')} disabled={loading}>
                            <FaPlus />
                            创建应用
                        </CreateBtn>
                    )}
                </HeaderRow>

                {loading && apps.length === 0 ? (
                    <EmptyState>加载中...</EmptyState>
                ) : apps.length === 0 ? (
                    <EmptyState>暂无应用，点击上方按钮创建您的第一个应用</EmptyState>
                ) : (
                    <AppGrid>
                        {apps.map((app) => (
                            <AppCardWidget
                                key={app.id}
                                app={app}
                                actions={
                                    <>
                                        <ActionBtn
                                            variant="ghost"
                                            title="详细信息"
                                            onClick={() => handleOpenDetail(app)}
                                            disabled={loading || submitting}
                                        >
                                            <FaEye />
                                        </ActionBtn>
                                        <ActionBtn
                                            variant="ghost"
                                            title="编辑信息"
                                            onClick={() => handleOpenEdit(app)}
                                            disabled={loading || submitting}
                                        >
                                            <FaPen />
                                        </ActionBtn>
                                        <ActionBtn
                                            variant="ghost"
                                            title="轮换密钥"
                                            onClick={() => handleOpenRotate(app)}
                                            disabled={loading || submitting}
                                        >
                                            <FaRotate />
                                        </ActionBtn>
                                        <ActionBtn
                                            variant="ghost"
                                            title="转移所有权"
                                            onClick={() => handleOpenTransfer(app)}
                                            disabled={loading || submitting}
                                        >
                                            <HiSwitchHorizontal />
                                        </ActionBtn>
                                        <ActionBtn
                                            variant="dangerGhost"
                                            title="删除应用"
                                            onClick={() => handleOpenDelete(app)}
                                        >
                                            <FaTrashCan />
                                        </ActionBtn>
                                    </>
                                }
                            />
                        ))}
                    </AppGrid>
                )}
            </Container>

            {/* ---- Create Modal ---- */}
            <ModalWidget
                open={modalType === 'create'}
                title="创建应用"
                wide
                confirmText={submitting ? '创建中...' : '创建'}
                cancelText="取消"
                confirmDisabled={submitting || !(createName.trim() && createDesc.trim() && createUrl.trim())}
                closeOnOverlayClick={false}
                onConfirm={handleCreateConfirm}
                onCancel={closeModal}
            >
                <AppInfoFormWidget
                    mode="create"
                    name={createName}
                    onNameChange={setCreateName}
                    desc={createDesc}
                    onDescChange={setCreateDesc}
                    url={createUrl}
                    onUrlChange={setCreateUrl}
                    icon={createIcon}
                    onIconChange={setCreateIcon}
                    scopes={createScopes}
                    onScopesChange={setCreateScopes}
                    pairwise={createPairwise}
                    onPairwiseChange={setCreatePairwise}
                    callbackUrls={createCallbackUrls}
                    onCallbackUrlsChange={setCreateCallbackUrls}
                    disabled={submitting}
                />
            </ModalWidget>

            {/* ---- Created Secret Modal ---- */}
            <ModalWidget
                open={modalType === 'created'}
                title="应用创建成功"
                confirmText="我已保存"
                closeOnOverlayClick={false}
                onConfirm={closeModal}
                onCancel={closeModal}
            >
                <CreatedBody>
                    <AppIdRow>
                        <AppIdLabel>App ID</AppIdLabel>
                        <AppIdValue title={createdAppId}>{createdAppId}</AppIdValue>
                        <CopySmallBtn
                            onClick={() => {
                                navigator.clipboard.writeText(createdAppId)
                                showToast('App ID 已复制', { type: 'info' })
                            }}
                            title="复制 App ID"
                        >
                            <FaCopy />
                        </CopySmallBtn>
                    </AppIdRow>
                    <SecretDisplayWidget label="请立即保存以下密钥，关闭后将无法再次查看" secret={createdSecret} />
                </CreatedBody>
            </ModalWidget>

            {/* ---- Edit Modal ---- */}
            <ModalWidget
                open={modalType === 'edit'}
                title="编辑应用"
                wide
                confirmText={submitting ? '保存中...' : '保存'}
                cancelText="取消"
                confirmDisabled={submitting}
                closeOnOverlayClick={false}
                onConfirm={handleEditConfirm}
                onCancel={closeModal}
            >
                <AppInfoFormWidget
                    mode="edit"
                    name={editName}
                    onNameChange={setEditName}
                    desc={editDesc}
                    onDescChange={setEditDesc}
                    url={editAppUrl}
                    onUrlChange={setEditAppUrl}
                    icon={editIcon}
                    onIconChange={setEditIcon}
                    callbackUrls={editCallbackUrls}
                    onCallbackUrlsChange={setEditCallbackUrls}
                    disabled={submitting}
                />
            </ModalWidget>

            {/* ---- Transfer Modal ---- */}
            <ModalWidget
                open={modalType === 'transfer'}
                title="转移应用"
                description={`将应用「${editingApp?.name ?? ''}」转移给其他用户。转移后您将失去对该应用的管理权限。`}
                confirmText={submitting ? '转移中...' : '确认转移'}
                cancelText="取消"
                danger
                confirmDisabled={submitting || !transferValue.trim()}
                closeOnOverlayClick={false}
                onConfirm={handleTransferConfirm}
                onCancel={closeModal}
            >
                <TransferFormWidget
                    type={transferType}
                    onTypeChange={setTransferType}
                    value={transferValue}
                    onValueChange={setTransferValue}
                    password={transferPassword}
                    onPasswordChange={setTransferPassword}
                    disabled={submitting}
                />
            </ModalWidget>

            {/* ---- Rotate Secret Confirm Modal ---- */}
            <ModalWidget
                open={modalType === 'rotateSecret'}
                title="轮换密钥"
                description={`确认轮换应用「${editingApp?.name ?? ''}」的密钥？轮换后旧密钥将立即失效。`}
                confirmText={submitting ? '轮换中...' : '确认轮换'}
                cancelText="取消"
                danger
                confirmDisabled={submitting}
                closeOnOverlayClick={false}
                onConfirm={handleRotateConfirm}
                onCancel={closeModal}
            />

            {/* ---- Rotated Secret Modal ---- */}
            <ModalWidget
                open={modalType === 'rotated'}
                title="密钥轮换成功"
                confirmText="我已保存"
                closeOnOverlayClick={false}
                onConfirm={closeModal}
                onCancel={closeModal}
            >
                <SecretDisplayWidget label="新密钥（请立即保存，关闭后将无法再次查看）" secret={rotatedSecret} />
            </ModalWidget>

            {/* ---- Delete Confirm Modal ---- */}
            <ModalWidget
                open={modalType === 'delete'}
                title="删除应用"
                description={`确认删除应用「${editingApp?.name ?? ''}」？此操作不可撤销，应用的所有授权关系和数据将被永久删除。`}
                confirmText={submitting ? '删除中...' : '确认删除'}
                cancelText="取消"
                danger
                confirmDisabled={submitting}
                closeOnOverlayClick={false}
                onConfirm={handleDeleteConfirm}
                onCancel={closeModal}
            />

            {/* ---- Detail Modal ---- */}
            <ModalWidget
                open={modalType === 'detail'}
                title="应用详细信息"
                wide
                hideActions
                closeOnOverlayClick={true}
                onConfirm={closeModal}
                onCancel={closeModal}
            >
                {editingApp && (
                    <DetailBody>
                        <DetailRow>
                            <DetailLabel>App ID</DetailLabel>
                            <DetailValueRow>
                                <DetailValue code>{editingApp.id}</DetailValue>
                                <CopySmallBtn
                                    onClick={() => {
                                        navigator.clipboard.writeText(editingApp.id)
                                        showToast('App ID 已复制', { type: 'info' })
                                    }}
                                    title="复制 App ID"
                                >
                                    <FaCopy />
                                </CopySmallBtn>
                            </DetailValueRow>
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>应用名称</DetailLabel>
                            <DetailValue>{editingApp.name}</DetailValue>
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>回调地址 (App URL)</DetailLabel>
                            <DetailValue>{editingApp.app_url || '-'}</DetailValue>
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>回调白名单 (Callback URLs)</DetailLabel>
                            {(() => {
                                const cbUrls = Array.isArray(editingApp.options?.callback_urls)
                                    ? (editingApp.options.callback_urls as string[])
                                    : Array.isArray(editingApp.options?.callbackUrls)
                                      ? (editingApp.options.callbackUrls as string[])
                                      : []
                                return cbUrls.length > 0 ? (
                                    <ScopeGroup>
                                        {cbUrls.map((u) => (
                                            <ScopeTag key={u}>{u}</ScopeTag>
                                        ))}
                                    </ScopeGroup>
                                ) : (
                                    <DetailValue>-</DetailValue>
                                )
                            })()}
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>Pairwise 标识</DetailLabel>
                            <DetailValue>
                                {editingApp.options?.pairwise === true
                                    ? '已启用（每个应用获得独立的匿名用户标识）'
                                    : '未启用'}
                            </DetailValue>
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>授权范围 (Scopes)</DetailLabel>
                            {editingApp.scopes.length > 0 ? (
                                <ScopeGroup>
                                    {editingApp.scopes.map((scope) => (
                                        <ScopeTag key={scope}>{scope}</ScopeTag>
                                    ))}
                                </ScopeGroup>
                            ) : (
                                <DetailValue>-</DetailValue>
                            )}
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>创建时间</DetailLabel>
                            <DetailValue>
                                {editingApp.created_at ? new Date(editingApp.created_at).toLocaleString() : '-'}
                            </DetailValue>
                        </DetailRow>
                        <DetailRow>
                            <DetailLabel>最后更新时间</DetailLabel>
                            <DetailValue>
                                {editingApp.updated_at ? new Date(editingApp.updated_at).toLocaleString() : '-'}
                            </DetailValue>
                        </DetailRow>
                    </DetailBody>
                )}
            </ModalWidget>
        </Wrapper>
    )
}

export default OpenPlatformFeature

// ============================================================
// Styled Components
// ============================================================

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
    background-color: var(--color-card-bg);
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 10px var(--color-shadow);
`

const HeaderRow = styled.div`
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    width: 100%;
`

const Title = styled.h2`
    font-size: var(--font-size-xmedium);
    font-weight: var(--font-weight-bold);
    color: var(--color-font-regular);
    margin: 0;
`

const SubTitle = styled.p`
    margin: 8px 0 0;
    font-size: var(--font-size-small);
    color: var(--color-font-secondary);
`

const CreateBtn = styled(Button)`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 20px;
    font-size: var(--font-size-small);
    flex-shrink: 0;
`

const EmptyState = styled.p`
    text-align: center;
    color: var(--color-font-secondary);
    font-size: var(--font-size-regular);
    padding: 48px 0;
    margin: 0;
`

const AppGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 8px;

    @media (max-width: 1200px) {
        grid-template-columns: repeat(2, 1fr);
    }
    @media (max-width: 560px) {
        grid-template-columns: 1fr;
    }
`

const CreatedBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`

const AppIdRow = styled.div`
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 8px 10px;
    background-color: var(--color-card-secondary-bg);
    border-radius: 6px;
    border: 1px solid var(--color-label-border);
`

const AppIdLabel = styled.span`
    font-size: var(--font-size-2xsmall);
    color: var(--color-font-secondary);
    flex-shrink: 0;
`

const AppIdValue = styled.code`
    flex: 1;
    font-size: var(--font-size-2xsmall);
    font-family: var(--font-family-monospace);
    color: var(--color-font-regular);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`

const CopySmallBtn = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    background: transparent;
    border: none;
    color: var(--color-font-secondary);
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s ease;

    &:hover {
        color: var(--color-primary-500);
        background-color: var(--color-primary-selected);
    }
`

const DetailBody = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 8px 0;
`

const DetailRow = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
`

const DetailLabel = styled.span`
    font-size: var(--font-size-xsmall);
    color: var(--color-font-secondary);
    font-weight: var(--font-weight-bold);
`

const DetailValueRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    background-color: var(--color-card-secondary-bg);
    border-radius: 6px;
    border: 1px solid var(--color-card-border);
`

const DetailValue = styled.span<{ code?: boolean }>`
    font-size: var(--font-size-small);
    color: var(--color-font-regular);
    ${({ code }) =>
        code &&
        `
        font-family: var(--font-family-monospace);
        word-break: break-all;
    `}
`

const ScopeGroup = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
`

const ScopeTag = styled.span`
    font-size: var(--font-size-xsmall);
    color: var(--color-primary-700);
    background-color: var(--color-primary-selected);
    border: 1px solid transparent;
    padding: 4px 12px;
    border-radius: 6px;
    font-family: var(--font-family-monospace);
`
