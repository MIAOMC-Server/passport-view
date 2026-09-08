export type ProfileRole = 'MEMBER' | 'MODERATOR' | 'STAFF' | 'OWNER'

export const normalizeRole = (role: string | undefined): ProfileRole => {
    if (!role) return 'MEMBER'
    const upper = role.toUpperCase()
    if (upper === 'MEMBER' || upper === 'MODERATOR' || upper === 'STAFF' || upper === 'OWNER') {
        return upper as ProfileRole
    }
    return 'MEMBER'
}

export const profileTextMap = {
    status: {
        normal: '正常',
        suspended: '暂挂',
        banned: '封禁'
    },
    role: {
        MEMBER: '成员',
        MODERATOR: '版主',
        STAFF: '工作人员',
        OWNER: 'OWNER'
    }
}
