export type InvitationErrorCode =
    | 'invalid' | 'expired' | 'used' | 'weak_password' | 'network' | 'unknown'

const DEFAULT_MESSAGES: Record<InvitationErrorCode, string> = {
    invalid: 'This invitation link is not valid.',
    expired: 'This invitation link has expired.',
    used: 'This invitation has already been accepted.',
    weak_password: 'That password was not accepted. Try a different one.',
    network: 'Could not reach the server. Check your connection and try again.',
    unknown: 'Something went wrong on our side. Please try again.',
}

export class InvitationError extends Error {
    constructor(public code: InvitationErrorCode, message?: string) {
        super(message || DEFAULT_MESSAGES[code])
    }
}

export interface InvitationInfo {
    email: string
    orgName: string
    invitedBy?: string
}

const USE_MOCK = true
const API_BASE = '/api' // adjust to your gateway / API client
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const fromStatus = (status: number, message?: string): InvitationError => {
    switch (status) {
        case 400:
        case 422: return new InvitationError('weak_password', message)
        case 404: return new InvitationError('invalid', message)
        case 409: return new InvitationError('used', message)
        case 410: return new InvitationError('expired', message)
        default: return new InvitationError('unknown', message)
    }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response
    try {
        res = await fetch(`${API_BASE}${path}`, {
            ...init,
            headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
        })
    } catch {
        throw new InvitationError('network')
    }
    if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw fromStatus(res.status, body?.message)
    }
    return res.status === 204 ? (undefined as T) : await res.json()
}

/** Checks the token and returns who is being invited, where, and by whom. */
export async function getInvitation(token: string): Promise<InvitationInfo> {
    if (!USE_MOCK) return request<InvitationInfo>(`/invitations/${encodeURIComponent(token)}`)

    // Mock: try ?token=expired, ?token=used, ?token=invalid, ?token=offline
    await delay(500)
    if (token === 'invalid') throw new InvitationError('invalid')
    if (token === 'expired') throw new InvitationError('expired')
    if (token === 'used') throw new InvitationError('used')
    if (token === 'offline') throw new InvitationError('network')
    return { email: 'mike@nextgengames.com', orgName: 'NextGen Gaming', invitedBy: 'John' }
}

/** Sets the password and activates the account. */
export async function acceptInvitation(token: string, password: string): Promise<void> {
    if (!USE_MOCK) {
        return request<void>(`/invitations/${encodeURIComponent(token)}/accept`, {
            method: 'POST',
            body: JSON.stringify({ password }),
        })
    }

    // Mock: a password containing "password" is rejected, to test the error state
    await delay(700)
    if (token === 'expired') throw new InvitationError('expired')
    if (password.toLowerCase().includes('password'))
        throw new InvitationError('weak_password', 'That password is too common. Choose something harder to guess.')
}